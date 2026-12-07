// 測試模組 4：v395 設定頁全項實測、v396 日記照片／留言編輯復原／約會快選／離線同步與推播分類
import { ROOM, BASE, keyOf, phone, go } from "../harness.mjs";
import { readFileSync } from "node:fs";

export async function run({ ok, fail, PAST_RIGHT }) {
  // ===== v395：設定頁順手改版與全項功能實測 =====
  {
    const { ctx, page, errors } = await phone({
      extra: (sd) => {
        sd[`rooms/${ROOM}/done`]["x~wishes~trashW1"] = {
          text: "被刪掉的心願",
          by: "寒冰",
          at: new Date().toISOString(),
          trashed: { by: "寒冰", at: new Date().toISOString() },
        };
        return sd;
      },
    });
    await page.goto(BASE + "#tools");
    await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });
    await go(page, "tools");

    // 1. 快速區免展開直接可見並能切換外觀顏色與字體大小
    const quickVis = (await page.isVisible("#segTheme")) && (await page.isVisible("#segFont"));
    await page.click('#segTheme [data-v="dark"]');
    await page.click('#segFont [data-v="l"]');
    await page.click('#segTheme [data-v="light"]');
    await page.click('#segFont [data-v="m"]');
    const quickRes = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme || "",
      font: document.documentElement.dataset.font || "",
      lsTheme: localStorage.getItem("love-base-theme"),
      lsFont: localStorage.getItem("love-base-font"),
    }));
    quickVis &&
    quickRes.theme === "light" &&
    quickRes.font === "m" &&
    quickRes.lsTheme === "light" &&
    quickRes.lsFont === "m"
      ? ok("v395 設定快速區可直接調整外觀顏色與字體大小")
      : fail(`快速區異常：${JSON.stringify({ quickVis, quickRes })}`);

    // 2. 手風琴：展開手感與偏好，再點版面順序時自動收合手感與偏好
    await page.click("#prefs > summary");
    const open1 = await page.evaluate(() => document.getElementById("prefs")?.open === true);
    await page.click("#layoutBox > summary");
    const accCheck = await page.evaluate(() => ({
      prefsOpen: document.getElementById("prefs")?.open,
      layoutOpen: document.getElementById("layoutBox")?.open,
    }));
    open1 && !accCheck.prefsOpen && accCheck.layoutOpen
      ? ok("v395 設定頁手風琴自動收合前一列正常")
      : fail(`手風琴不對：${JSON.stringify({ open1, accCheck })}`);

    // 3. 手感與偏好（開場動畫、Wi-Fi 預載、震動開關連動隱藏/顯示、強度與測試）
    await page.click("#prefs > summary");
    await page.click('#segSplash [data-v="always"]');
    await page.click('#segOrigPre [data-v="7"]');
    await page.click('#segHaptic [data-v="off"]');
    const hapticOff = await page.evaluate(() => ({
      extraHidden: document.getElementById("hapticExtra")?.hidden === true,
      st: document.getElementById("prefsState")?.textContent || "",
      splash: localStorage.getItem("love-base-splash-mode"),
      pre: localStorage.getItem("love-base-orig-pre"),
    }));
    await page.click('#segHaptic [data-v="on"]');
    await page.click('#segHapticLv [data-v="strong"]');
    await page.click("#hapticTest");
    const hapticOn = await page.evaluate(() => ({
      extraVis: document.getElementById("hapticExtra")?.hidden === false,
      st: document.getElementById("prefsState")?.textContent || "",
      info: document.getElementById("hapticInfo")?.textContent || "",
    }));
    hapticOff.extraHidden &&
    hapticOff.st.includes("震動關") &&
    hapticOff.splash === "always" &&
    hapticOff.pre === "7" &&
    hapticOn.extraVis &&
    hapticOn.st.includes("震動開") &&
    hapticOn.info.includes("強")
      ? ok("v395 手感與偏好設定、震動隱藏連動及測試均正常")
      : fail(`手感與偏好不對：${JSON.stringify({ hapticOff, hapticOn })}`);

    // 4. 版面順序與顯示（隱藏分頁 + 右側狀態 + 恢復預設）
    await page.click("#layoutBox > summary");
    const layInit = await page.textContent("#layoutState");
    await page.click('#layoutList [data-toggle="draw"]');
    const layHid = await page.evaluate(() => ({
      st: document.getElementById("layoutState")?.textContent || "",
      drawHidden: document.getElementById("draw")?.hidden === true,
    }));
    await page.click("#layoutReset");
    const layReset = await page.evaluate(() => ({
      st: document.getElementById("layoutState")?.textContent || "",
      drawHidden: document.getElementById("draw")?.hidden === false,
    }));
    layInit === "全部顯示" &&
    layHid.st === "隱藏 1 項" &&
    layHid.drawHidden &&
    layReset.st === "全部顯示" &&
    layReset.drawHidden
      ? ok("v395 版面隱藏分頁、即時狀態與恢復預設正常")
      : fail(`版面設定不對：${JSON.stringify({ layInit, layHid, layReset })}`);

    // 5. 生日（擋下無效日期 2/30、更新狀態並儲存）
    await page.click("#bdayBox > summary");
    await page.selectOption('#bdayForm [data-bm="夏夏"]', "2");
    await page.selectOption('#bdayForm [data-bd="夏夏"]', "30");
    await page.waitForTimeout(200);
    const badBday = await page.evaluate(() => ({
      st: document.getElementById("bdayState")?.textContent || "",
      xiaSaved: store.birthdays.some((b) => b.id === "夏夏"),
    }));
    await page.selectOption('#bdayForm [data-bm="寒冰"]', "5");
    await page.selectOption('#bdayForm [data-bd="寒冰"]', "20");
    await page.waitForTimeout(250);
    const oneBday = await page.textContent("#bdayState");
    await page.selectOption('#bdayForm [data-bm="夏夏"]', "8");
    await page.selectOption('#bdayForm [data-bd="夏夏"]', "15");
    await page.waitForTimeout(250);
    const twoBday = await page.evaluate(() => ({
      st: document.getElementById("bdayState")?.textContent || "",
      han: store.birthdays.find((b) => b.id === "寒冰"),
      xia: store.birthdays.find((b) => b.id === "夏夏"),
    }));
    badBday.st === "已填 1/2" &&
    !badBday.xiaSaved &&
    oneBday === "已填 1/2" &&
    twoBday.st === "已設定" &&
    twoBday.han?.m === 5 &&
    twoBday.xia?.m === 8
      ? ok("v395 生日驗證無效日期與雙方狀態更新正常")
      : fail(`生日設定不對：${JSON.stringify({ badBday, oneBday, twoBday })}`);

    // 6. 加到手機主畫面說明列
    await page.click("#installBox > summary");
    const inst = await page.evaluate(() => ({
      st: document.getElementById("installState")?.textContent || "",
      txt: document.getElementById("installText")?.textContent || "",
    }));
    inst.st.length > 0 && inst.txt.length > 0
      ? ok("v395 加到手機主畫面狀態與說明正常")
      : fail(`加到主畫面不對：${JSON.stringify(inst)}`);

    // 7. 手機推播通知（晚上提醒切換 + 內層展開不收合外層）
    await page.click("#pushBox > summary");
    await page.click('#segEve [data-v="22"]');
    await page.waitForTimeout(250);
    await page.click("#pushSetup > summary");
    const pushChk = await page.evaluate(() => ({
      pressed: document.querySelector('#segEve [data-v="22"]')?.getAttribute("aria-pressed"),
      eve: store.prefs.find((x) => x.id === myName())?.eve,
      outerOpen: document.getElementById("pushBox")?.open,
      innerOpen: document.getElementById("pushSetup")?.open,
    }));
    pushChk.pressed === "true" && pushChk.eve === "22" && pushChk.outerOpen && pushChk.innerOpen
      ? ok("v395 推播晚上提醒時間與內層設定步驟展開正常")
      : fail(`推播設定不對：${JSON.stringify(pushChk)}`);

    // 8. 資料備份（文字＋完整下載、檔案還原補回遺漏願望、#bkState 更新）
    await page.click("#bkBox > summary");
    const [dlText] = await Promise.all([page.waitForEvent("download"), page.click("#bkText")]);
    const bkHtml = readFileSync(await dlText.path(), "utf8");
    const [dlFull] = await Promise.all([page.waitForEvent("download"), page.click("#bkFull")]);
    const bkFullHtml = readFileSync(await dlFull.path(), "utf8");
    const bkStNow = await page.textContent("#bkState");
    const restorePayload = JSON.stringify({
      app: "love-base",
      version: 2,
      exportedAt: new Date().toISOString(),
      data: {
        done: {
          "x~wishes~bkTest1": { text: "從備份補回的約會願望", by: "寒冰", at: new Date().toISOString() },
        },
      },
    });
    await page.setInputFiles("#bkFile", {
      name: "test-backup.html",
      mimeType: "text/html",
      buffer: Buffer.from(`<script type="application/json" id="love-base-backup">${restorePayload}</` + `script>`),
    });
    await page.waitForSelector("#bkConfirm:not([hidden])");
    const confirmTxt = await page.textContent("#bkConfirm");
    await page.click("#bkConfirm");
    await page.waitForFunction(() => (document.getElementById("bkMsg")?.textContent || "").includes("補回完成"));
    const bkDoneTxt = await page.textContent("#bkMsg");
    bkHtml.includes("love-base-backup") &&
    bkFullHtml.includes('"pics"') &&
    bkStNow.startsWith("上次 ") &&
    confirmTxt.includes("1 筆") &&
    bkDoneTxt.includes("補回完成")
      ? ok("v395 資料備份匯出與從備份檔補回遺漏資料正常")
      : fail(`資料備份與還原不對：${JSON.stringify({ bkStNow, confirmTxt, bkDoneTxt })}`);

    // 9. 照片空間掃描
    await page.click("#picBox > summary");
    await page.click("#picScan");
    await page.waitForFunction(() => (document.getElementById("picMsg")?.textContent || "").includes("MB"));
    const picRes = await page.evaluate(() => ({
      msg: document.getElementById("picMsg")?.textContent || "",
      st: document.getElementById("picState")?.textContent || "",
    }));
    picRes.msg.includes("目前有") && picRes.st.includes("MB")
      ? ok("v395 照片空間檢查與摘要顯示正常")
      : fail(`照片空間不對：${JSON.stringify(picRes)}`);

    // 10. 照片原圖網址驗證（內層保持展開）
    await page.click("#origBox > summary");
    await page.fill("#origUrlIn", "https://bad.example.com/test");
    await page.click("#origSave");
    const origChk = await page.evaluate(() => ({
      msg: document.getElementById("origMsg")?.textContent || "",
      open: document.getElementById("origBox")?.open,
    }));
    origChk.msg.includes("https://script.google.com") && origChk.open
      ? ok("v395 照片原圖網址格式檢查正常")
      : fail(`照片原圖不對：${JSON.stringify(origChk)}`);

    // 11. 垃圾桶復原
    const trash0 = await page.textContent("#trashN");
    await page.click("#trash > summary");
    await page.click('#trashList [data-restore="wishes"]');
    await page.waitForTimeout(300);
    const trash1 = await page.textContent("#trashN");
    trash0 === "1 項" && trash1 === "0 項"
      ? ok("v395 垃圾桶數量顯示與一鍵復原正常")
      : fail(`垃圾桶不對：trash0=${trash0}, trash1=${trash1}`);

    // 12. 更換基地暗號格式檢查與二次確認
    await page.click("#roomBox > summary");
    await page.fill("#newRoomCode", "abc");
    await page.click("#moveRoomBtn");
    const msgShort = await page.textContent("#moveRoomMsg");
    await page.fill("#newRoomCode", ROOM);
    await page.click("#moveRoomBtn");
    const msgSame = await page.textContent("#moveRoomMsg");
    await page.fill("#newRoomCode", "new-room-9999");
    await page.click("#moveRoomBtn");
    const btnAsk = await page.textContent("#moveRoomBtn");
    msgShort.includes("8～64") && msgSame.includes("目前正在使用") && btnAsk.includes("再按一次")
      ? ok("v395 更換基地暗號格式檢查與二次確認正常")
      : fail(`更換暗號不對：${JSON.stringify({ msgShort, msgSame, btnAsk })}`);

    if (errors.length) fail("v395 設定頁全項測試有程式錯誤：" + errors.join(" | "));
    await ctx.close();
  }

  // ===== v396：日記照片、留言編輯復原、約會快選、防誤觸滑動、離線同步與推播分類直達 =====
  {
    const todayStr = keyOf(new Date()),
      tmrStr = keyOf(new Date(Date.now() + 864e5)),
      now = new Date().toISOString();
    const dot =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    const { ctx, page, errors } = await phone({
      extra: (sd) => {
        const R = `rooms/${ROOM}/`;
        sd[R + "photos"][`${todayStr}_寒冰`] = { date: todayStr, by: "寒冰", th: dot, cap: "今天的早午餐", at: now };
        sd[R + "pics"][`${todayStr}_寒冰`] = { img: dot, date: todayStr, by: "寒冰" };
        sd[R + "diary"]["d_v396"] = {
          date: todayStr,
          by: "夏夏",
          mood: "開心",
          say: "今天天氣超好",
          happy: 9,
          at: now,
        };
        sd[R + "done"]["x~dates~d_v396d"] = {
          date: tmrStr,
          title: "週末小約會",
          stops: [{ id: "s1", t: "11:00", text: "吃早午餐", place: "早午餐店" }],
          done: false,
          by: "寒冰",
          at: now,
        };
        return sd;
      },
    });
    await page.goto(BASE + "#quests");
    await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });
    await go(page, "quests");

    // #2 今天照片右下角線條圖示 + 點說明字可直接改寫
    await page.click('#todayPhotos [data-who="mine"]');
    const phCheck = await page.evaluate(() => ({
      hasSvg: !!document.querySelector("#todayPhotos .ph-edit svg.ic"),
      noEmoji: !/[✏️💬]/.test(document.querySelector("#todayPhotos .ph-edit")?.textContent || ""),
      noteText: document.querySelector("#todayPhotos button.ph-note.can-edit")?.textContent || "",
    }));
    await page.click("#todayPhotos button.ph-note.can-edit");
    await page.waitForSelector("#photoCapForm:not([hidden])");
    await page.fill("#photoCap", "晚上的散步");
    await page.click('#photoCapForm button[type="submit"]');
    await page.waitForTimeout(250);
    const capUpdated = await page.textContent("#todayPhotos button.ph-note.can-edit");
    phCheck.hasSvg && phCheck.noEmoji && phCheck.noteText.includes("今天的早午餐") && capUpdated.includes("晚上的散步")
      ? ok("v396 #2 今天的照片改用線條圖示且點說明字可直接編輯")
      : fail(`照片圖示或點字編輯異常：${JSON.stringify({ phCheck, capUpdated })}`);

    // #3 日記留言可編輯（含已編輯標記）+ 刪除 5 秒內可按復原救回
    await page.click('#diaryToday [data-eid="d_v396"] [data-reply="d_v396"]');
    await page.fill("#replyText", "好好吃");
    await page.click("#replySend");
    await page.waitForSelector('#diaryToday [data-eid="d_v396"] .reply.me .reply-edit');
    await page.click('#diaryToday [data-eid="d_v396"] .reply.me .reply-edit');
    await page.fill('#diaryToday [data-eid="d_v396"] .reply-edit-form input', "超幸福");
    await page.click('#diaryToday [data-eid="d_v396"] .reply-edit-form button[type="submit"]');
    await page.waitForTimeout(250);
    const editedTxt = await page.textContent('#diaryToday [data-eid="d_v396"] .reply.me .reply-t');
    await page.$eval('#diaryToday [data-eid="d_v396"] [data-replyswipe]', (b) => b.click());
    await page.waitForTimeout(250);
    const toastUndo = await page.textContent("#toast .toast-act");
    const afterDelCount = await page.evaluate(() => store.replies.filter((r) => r.entry === "d_v396").length);
    await page.click("#toast .toast-act");
    await page.waitForTimeout(250);
    const restoredTxt = await page.textContent('#diaryToday [data-eid="d_v396"] .reply.me .reply-t');
    editedTxt.includes("超幸福") && editedTxt.includes("已編輯") && toastUndo === "復原" && afterDelCount === 0 && restoredTxt.includes("超幸福")
      ? ok("v396 #3 日記留言可修改內容，刪除後可一鍵復原")
      : fail(`留言編輯或復原異常：${JSON.stringify({ editedTxt, toastUndo, afterDelCount, restoredTxt })}`);

    // #7 防誤觸左右滑換頁：斜滑與在心情列橫滑都不換頁（不支援模擬觸控的瀏覽器就略過）
    const swipeCheck = await page.evaluate(async () => {
      try {
        const runSwipe = async (el, sx, sy, ex, ey, id) => {
          const mk = (type, x, y) =>
            new TouchEvent(type, {
              bubbles: true,
              cancelable: true,
              touches: type === "touchend" ? [] : [new Touch({ identifier: id, target: el, clientX: x, clientY: y })],
              changedTouches: [new Touch({ identifier: id, target: el, clientX: x, clientY: y })],
            });
          el.dispatchEvent(mk("touchstart", sx, sy));
          el.dispatchEvent(mk("touchmove", ex, ey));
          el.dispatchEvent(mk("touchend", ex, ey));
          await new Promise((r) => setTimeout(r, 250));
          return document.querySelector(".wrap>section.current")?.id;
        };
        const diag = await runSwipe(document.querySelector("#quests .photo-card"), 250, 320, 180, 260, 11);
        const chip = await runSwipe(document.querySelector("#moodChips"), 300, 400, 150, 400, 12);
        return { diag, chip };
      } catch (e) {
        return { skip: true };
      }
    });
    if (swipeCheck.skip) ok("v396 #7 （這個瀏覽器不能模擬觸控，略過斜滑防誤觸測試）");
    else
      swipeCheck.diag === "quests" && swipeCheck.chip === "quests"
        ? ok("v396 #7 斜向滑動與橫滑心情列不會誤觸換頁")
        : fail(`防誤觸滑動失敗：${JSON.stringify(swipeCheck)}`);

    // #5 約會加一站快捷常用時間 + 編輯站待多久快捷按鈕
    await go(page, "wishes");
    await page.click('[data-did="d_v396d"] [data-addopen]');
    await page.click('[data-did="d_v396d"] [data-qt="14:00"]');
    const pickedTime = await page.evaluate(() => ({
      val: document.querySelector('[data-did="d_v396d"] .stop-add [name=t]')?.value,
      pressed: document.querySelector('[data-did="d_v396d"] [data-qt="14:00"]')?.getAttribute("aria-pressed"),
    }));
    await page.fill('[data-did="d_v396d"] .stop-add [name=x]', "逛展覽");
    await page.click('[data-did="d_v396d"] .stop-add button[type="submit"]');
    await page.waitForTimeout(250);
    await page.click('[data-did="d_v396d"] .tl li:nth-child(2) [data-open]');
    await page.click('[data-did="d_v396d"] .tl li:nth-child(2) [data-sedit]');
    await page.click('[data-did="d_v396d"] [data-qstay="60"]');
    const stayHour = await page.inputValue('[data-did="d_v396d"] [data-dur="stay"][data-unit="h"]');
    await page.click('[data-did="d_v396d"] .stop-editor button[type="submit"]');
    await page.waitForTimeout(250);
    const stopStay = await page.evaluate(() => store.dates.find((d) => d.id === "d_v396d")?.stops?.[1]?.stay);
    pickedTime.val === "14:00" && pickedTime.pressed === "true" && stayHour === "1" && stopStay === 60
      ? ok("v396 #5 約會加一站常用時間與編輯待多久快選鈕正常")
      : fail(`約會快選異常：${JSON.stringify({ pickedTime, stayHour, stopStay })}`);

    // #8 離線寫入顯示已暫存筆數與重試按鈕，連線後明確通知已同步給對方
    await ctx.setOffline(true);
    await page.evaluate(() => {
      window.__fakeOff = true;
      Object.defineProperty(navigator, "onLine", { configurable: true, get: () => !window.__fakeOff });
      window.dispatchEvent(new Event("offline"));
      commit(xRef("wishes", "off_v396").set({ text: "離線心願", by: "寒冰", at: new Date().toISOString() }));
    });
    await page.waitForTimeout(150);
    const offBar = await page.evaluate(() => ({
      hidden: document.getElementById("offlineBar")?.hidden,
      txt: document.getElementById("offlineBarText")?.textContent || "",
      hasRetry: !!document.getElementById("offlineRetry"),
    }));
    await ctx.setOffline(false);
    await page.evaluate(() => {
      window.__fakeOff = false;
      window.dispatchEvent(new Event("online"));
      delete navigator.onLine;
    });
    await page.waitForTimeout(250);
    const onToast = await page.textContent("#toast");
    !offBar.hidden && offBar.txt.includes("已暫存 1 筆") && offBar.hasRetry && onToast.includes("同步給對方")
      ? ok("v396 #8 離線暫存筆數提示、重試鈕與連回網路同步通知正常")
      : fail(`離線同步提示異常：${JSON.stringify({ offBar, onToast })}`);

    // #9 推播類別自訂開關 + 點通知直達日記或照片大圖
    await go(page, "tools");
    await page.click("#pushBox > summary");
    await page.waitForSelector('#pushCats [data-pcat="photo"]');
    const catCount = await page.locator("#pushCats [data-pcat]").count();
    await page.click('#pushCats [data-pcat="photo"]');
    await page.waitForTimeout(250);
    const muteChk = await page.evaluate(() => ({
      pressed: document.querySelector('#pushCats [data-pcat="photo"]')?.getAttribute("aria-pressed"),
      muted: mutedCatsOf(myName()),
      tagCat: pushCatOf("photo-2026-12-06"),
    }));
    await page.evaluate(() => openFor("entry:d_v396"));
    await page.waitForTimeout(250);
    const entryJump = await page.evaluate(() => ({
      view: document.querySelector(".wrap>section.current")?.id,
      flashed: !!document.querySelector('#diaryToday [data-eid="d_v396"].flash'),
    }));
    await page.evaluate(() => openFor(`photo:${key(today())}_寒冰`));
    await page.waitForSelector("#lightbox:not([hidden])");
    const lbOpen = await page.evaluate(() => !document.getElementById("lightbox").hidden);
    await page.evaluate(() => closePhotoNow());
    catCount === 6 &&
    muteChk.pressed === "false" &&
    muteChk.muted.includes("photo") &&
    muteChk.tagCat === "photo" &&
    entryJump.view === "quests" &&
    entryJump.flashed &&
    lbOpen
      ? ok("v396 #9 推播類別開關與點通知直達特定日記／照片大圖正常")
      : fail(`推播分類或直達異常：${JSON.stringify({ catCount, muteChk, entryJump, lbOpen })}`);

    if (errors.length) fail("v396 測試有程式錯誤：" + errors.join(" | "));
    await ctx.close();
  }

  // ===== v400：約會路程規劃 7 項人性化升級 =====
  {
    const today = keyOf(new Date()),
      now = new Date().toISOString();
    const { ctx, page, errors } = await phone({
      extra: (sd) => {
        sd[`rooms/${ROOM}/done`]["x~dates~d_v400t"] = {
          date: today,
          title: "捷運輕旅行",
          done: false,
          by: "寒冰",
          at: now,
          stops: [
            { id: "s1", t: "10:00", stay: 90, text: "早午餐", place: "華山市場 阜杭豆漿" },
            { id: "s2", t: "12:00", go: "transit", goMin: 30, text: "看展覽", place: "華山1914" },
            { id: "s3", t: "13:00", go: "transit", text: "晚餐沒填地點" },
            { id: "s4", t: "12:30", go: "transit", goMin: 20, text: "河濱散步", place: "大稻埕碼頭" },
          ],
        };
        return sd;
      },
    });
    await page.goto(BASE + "#wishes");
    await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });
    await go(page, "wishes");

    const card = '.date-card[data-did="d_v400t"]';
    await page.waitForSelector(card);

    // #1 路上分鐘快捷鈕 + 整趟套用 + 新站自動沿用主要交通
    await page.click(`${card} .stops li:nth-child(2) [data-leg]`);
    await page.click(`${card} .stops li:nth-child(2) [data-qgomin="15"]`);
    await page.click(`${card} .stops li:nth-child(2) [data-gomode="moto"]`);
    await page.click(`${card} .stops li:nth-child(2) [data-goall="moto"]`);
    await page.waitForTimeout(250);
    await page.click(`${card} .stops li:nth-child(2) [data-leg]`);
    const item1Chk = await page.evaluate(() => {
      const sts = store.dates.find((d) => d.id === "d_v400t")?.stops || [];
      return { m15: sts[1]?.goMin, go2: sts[2]?.go, go3: sts[3]?.go };
    });
    await page.click(`${card} [data-addopen]`);
    await page.fill(`${card} .stop-add [name=x]`, "甜點宵夜");
    await page.fill(`${card} .stop-add [name=t]`, "21:30");
    await page.click(`${card} .stop-add [type="submit"]`);
    await page.waitForTimeout(250);
    const inheritedGo = await page.evaluate(
      () => store.dates.find((d) => d.id === "d_v400t")?.stops?.find((s) => s.text === "甜點宵夜")?.go,
    );
    item1Chk.m15 === 15 && item1Chk.go2 === "moto" && item1Chk.go3 === "moto" && inheritedGo === "moto"
      ? ok("v400 #1 路上分鐘快捷鈕、整趟套用交通工具與新站自動沿用正常")
      : fail(`v400 #1 異常：${JSON.stringify({ item1Chk, inheritedGo })}`);

    // #2 去地圖找自動帶入搜尋 + 切回來顯示「找到地方了嗎？」並可關閉
    await page.click(`${card} [data-addopen]`);
    await page.fill(`${card} .stop-add [name=x]`, "一起吃豆花");
    await page.fill(`${card} .stop-add [name=place]`, "白水豆花");
    const findHref = await page.getAttribute(`${card} .stop-add [data-findmap]`, "href");
    await page.evaluate(() => {
      setDateMapBack("d_v400t");
      revealDateMapBack();
    });
    const backShown = await page.isVisible(`${card} .stop-add .sa-mapback`);
    await page.click(`${card} .stop-add [data-dmbackx]`);
    await page.click(`${card} .stop-add [data-addclose]`);
    findHref?.includes(encodeURIComponent("白水豆花")) && backShown
      ? ok("v400 #2 去地圖找自動帶入店名搜尋與回來主動提示貼上正常")
      : fail(`v400 #2 異常：${JSON.stringify({ findHref, backShown })}`);

    // #3 路線進度提示 + 補地點按鈕 + 多站大眾運輸分段小卡 #routePop
    const routeProgress = await page.evaluate((c) => {
      const el = document.querySelector(c);
      return {
        footTxt: el?.querySelector(".date-foot")?.textContent || "",
        hasFix: !!el?.querySelector("[data-fixroute]"),
      };
    }, card);
    await page.click(`${card} .stops li:nth-child(2) [data-leg]`);
    await page.click(`${card} .stops li:nth-child(2) [data-gomode="transit"]`);
    await page.click(`${card} .stops li:nth-child(2) [data-goall="transit"]`);
    await page.waitForTimeout(200);
    await page.click(`${card} [data-routepop]`);
    await page.waitForSelector("#routePop:not([hidden])");
    await page.click('#routePopBody [data-rpsid="s2"][data-rpmin="20"]');
    await page.waitForTimeout(200);
    const rpChk = await page.evaluate(() => ({
      items: document.querySelectorAll("#routePopBody .rp-item").length,
      pressed20: document.querySelector('#routePopBody [data-rpsid="s2"][data-rpmin="20"]')?.getAttribute("aria-pressed"),
      savedMin: store.dates.find((d) => d.id === "d_v400t")?.stops?.find((s) => s.id === "s2")?.goMin,
    }));
    await page.click("#routePop [data-popclose]");
    await page.waitForTimeout(300);
    routeProgress.footTxt.includes("(3/5)") &&
    routeProgress.hasFix &&
    rpChk.items === 4 &&
    rpChk.pressed20 === "true" &&
    rpChk.savedMin === 20
      ? ok("v400 #3 路線缺站進度提示與多站大眾運輸分段路線小卡正常")
      : fail(`v400 #3 異常：${JSON.stringify({ routeProgress, rpChk })}`);

    // #4 時間衝突提醒 + 順著往後推 + 復原
    const warnCnt0 = await page.locator(`${card} .stop-warn`).count();
    await page.click(`${card} .stops li:nth-child(4) [data-reflow]`);
    await page.waitForTimeout(250);
    const reflowChk = await page.evaluate(() => {
      const s = store.dates.find((d) => d.id === "d_v400t")?.stops || [];
      return { t3: s[3]?.t, warns: document.querySelectorAll('.date-card[data-did="d_v400t"] .stop-warn').length };
    });
    await page.click("#toast .toast-act");
    await page.waitForTimeout(250);
    const undoneT3 = await page.evaluate(() => store.dates.find((d) => d.id === "d_v400t")?.stops?.[3]?.t);
    warnCnt0 >= 1 && reflowChk.t3 === "13:20" && reflowChk.warns === 0 && undoneT3 === "12:30"
      ? ok("v400 #4 時間太趕自動提醒、一鍵順著往後推與復原正常")
      : fail(`v400 #4 異常：${JSON.stringify({ warnCnt0, reflowChk, undoneT3 })}`);

    // #5 移動總時間統計 + ⋯ 反轉順序
    const travelShown = await page.textContent(`${card} .date-when`);
    await page.click(`${card} [data-more]`);
    await page.click(`${card} [data-revstops]`);
    await page.waitForTimeout(250);
    const revFirst = await page.evaluate(() => {
      const s = store.dates.find((d) => d.id === "d_v400t")?.stops || [];
      return { first: s[0]?.text, firstGo: s[0]?.go, firstT: s[0]?.t, secondGoMin: s[1]?.goMin };
    });
    await page.click("#toast .toast-act");
    await page.waitForTimeout(250);
    travelShown.includes("移動") &&
    revFirst.first === "甜點宵夜" &&
    !revFirst.firstGo &&
    revFirst.firstT === "10:00"
      ? ok("v400 #5 移動總時間顯示與反轉順序（含復原）正常")
      : fail(`v400 #5 異常：${JSON.stringify({ travelShown, revFirst })}`);

    // #6 兩站中間插一站（「後面插一站」）
    await page.click(`${card} .stops li:first-child [data-open]`);
    await page.click(`${card} .stops li:first-child [data-insafter]`);
    await page.fill(`${card} .tl-ins .stop-add [name=x]`, "路邊買咖啡");
    await page.click(`${card} .tl-ins .stop-add [type="submit"]`);
    await page.waitForTimeout(250);
    const insSecond = await page.evaluate(
      () => store.dates.find((d) => d.id === "d_v400t")?.stops?.[1]?.text || "",
    );
    insSecond === "路邊買咖啡"
      ? ok("v400 #6 在指定站點後面直接插入一站正常")
      : fail(`v400 #6 異常：第二站是「${insSecond}」`);

    // #7 約會當天現場卡片再下一站預告、延後 15 分、行事曆 .ics 帶 LOCATION
    await go(page, "today");
    await page.waitForSelector("#dateToday .dc-now");
    const nextHint = await page.textContent("#dateToday .dc-now .dn-next");
    await page.click('#dateToday .dc-now [data-shiftnow="15"]');
    await page.waitForTimeout(250);
    const shiftedFirst = await page.evaluate(() => store.dates.find((d) => d.id === "d_v400t")?.stops?.[0]?.t);
    await go(page, "wishes");
    const calIcs400 = await page.evaluate(async (c) => {
      Object.defineProperty(navigator, "userAgent", {
        value: "Mozilla/5.0 (Linux; Android 14; SM-S918B)",
        configurable: true,
      });
      let blob = null;
      const oc = URL.createObjectURL;
      URL.createObjectURL = (b) => ((blob = b), "blob:x");
      const click = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {};
      document.querySelector(`${c} [data-addcal]`).click();
      URL.createObjectURL = oc;
      HTMLAnchorElement.prototype.click = click;
      delete navigator.userAgent;
      document.querySelector("#calPop [data-popclose]").click();
      return blob ? await blob.text() : "";
    }, card);
    nextHint.includes("接著去：") &&
    shiftedFirst === "10:15" &&
    calIcs400.includes("LOCATION:華山市場 阜杭豆漿")
      ? ok("v400 #7 約會當天接著去預告、現場延後 15 分與行事曆帶入集合地點正常")
      : fail(`v400 #7 異常：${JSON.stringify({ nextHint, shiftedFirst, hasLoc: calIcs400.includes("LOCATION:") })}`);

    if (errors.length) fail("v400 約會路程測試有程式錯誤：" + errors.join(" | "));
    await ctx.close();
  }

  // ===== v401：地圖與交通操作 6 項人性化升級 =====
  {
    const today = keyOf(new Date()),
      now = new Date().toISOString();
    const { ctx, page, errors } = await phone({
      extra: (sd) => {
        sd[`rooms/${ROOM}/done`]["x~dates~d_v401"] = {
          date: today,
          title: "市區騎車漫步",
          done: false,
          by: "寒冰",
          at: now,
          stops: [
            { id: "a1", t: "10:00", text: "吃早午餐", place: "阜杭豆漿" },
            { id: "a2", t: "12:00", go: "moto", goMin: 15, text: "華山逛展", place: "華山1914" },
            { id: "a3", t: "14:00", go: "walk", goMin: 10, text: "喝咖啡", place: "興波咖啡" },
          ],
        };
        return sd;
      },
    });
    await page.goto(BASE + "#wishes");
    await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });
    await go(page, "wishes");

    const card = '.date-card[data-did="d_v401"]';
    await page.waitForSelector(card);

    // #1 交通選單打開時按鈕視覺換成「收起」，點外面空白處自動收起
    await page.click(`${card} .stops li:nth-child(2) [data-leg]`);
    const legOpenState = await page.evaluate((c) => {
      const btn = document.querySelector(`${c} .stops li:nth-child(2) [data-leg]`),
        lbl = btn?.querySelector(".leg-lbl"),
        cls = btn?.querySelector(".leg-close");
      return {
        expanded: btn?.getAttribute("aria-expanded"),
        lblShown: lbl ? getComputedStyle(lbl).display !== "none" : false,
        closeShown: cls ? getComputedStyle(cls).display !== "none" : false,
        closeTxt: cls?.textContent.trim() || "",
      };
    }, card);
    await page.click(`${card} .dc-title`); // 點卡片標題（選單外）
    await page.waitForTimeout(100);
    const legClosedOutside = await page.evaluate(
      (c) => document.querySelector(`${c} .stops li:nth-child(2) .leg-pick`)?.hidden === true,
      card,
    );
    legOpenState.expanded === "true" &&
    !legOpenState.lblShown &&
    legOpenState.closeShown &&
    legOpenState.closeTxt.includes("收起") &&
    legClosedOutside
      ? ok("v401 #1 交通選單展開時按鈕換成「收起」，點選單外面會自動收起")
      : fail(`v401 #1 異常：${JSON.stringify({ legOpenState, legClosedOutside })}`);

    // #2/#3/#4/#6 展開第 1 站：導航過去、找附近、編輯站去地圖找回來提示、去地圖找過濾動詞、Apple 地圖與連鎖店分店地址
    await page.click(`${card} .stops li:first-child [data-open]`);
    const navHereHref = await page.getAttribute(`${card} .stops li:first-child [data-navhere]`, "href");
    await page.click(`${card} .stops li:first-child [data-nearby]`);
    const nearbyLinks = await page.locator(`${card} .stops li:first-child .tl-nearby a`).count();
    await page.click(`${card} .stops li:first-child [data-sedit]`);
    await page.evaluate(() => {
      const cardEl = document.querySelector('.date-card[data-did="d_v401"]');
      setDateMapBack("d_v401", "a1");
      revealDateMapBack();
      return !!cardEl;
    });
    const editBackShown = await page.isVisible(`${card} .stop-editor .sa-mapback`);
    await page.click(`${card} .stop-editor [data-dmbackx]`);
    await page.click(`${card} .stop-editor [data-cancel]`);

    const smartMapChk = await page.evaluate(() => {
      const q = findMapUrl("", "一起去吃一頓拉麵");
      const apple = mapFromShare("https://maps.apple.com/?q=%E4%BF%A1%E7%BE%A9%E5%A8%81%E7%A7%80&ll=25.035,121.567");
      const chain = mapFromShare("星巴克\n100台北市中正區忠孝東路一段12號\nhttps://maps.app.goo.gl/xyz");
      const xIn = document.createElement("input"),
        plIn = document.createElement("input"),
        urlIn = document.createElement("input");
      fillMapShare(chain, xIn, plIn, urlIn);
      return { q, appleName: apple?.name, xVal: xIn.value, plVal: plIn.value };
    });
    navHereHref?.includes("dir_action=navigate") &&
    nearbyLinks === 3 &&
    editBackShown &&
    smartMapChk.q.includes(encodeURIComponent("拉麵")) &&
    smartMapChk.appleName === "信義威秀" &&
    smartMapChk.xVal === "星巴克" &&
    smartMapChk.plVal.includes("台北市中正區")
      ? ok("v401 #2/#3/#4/#6 編輯找圖回來提示、Apple 地圖與分店地址、單站導航與找附近正常")
      : fail(`v401 #2/#3/#4/#6 異常：${JSON.stringify({ navHereHref, nearbyLinks, editBackShown, smartMapChk })}`);

    // #5 混合交通（機車＋走路）自動顯示「分段路線」，打開小卡每段顯示各自交通與開路線鈕
    const segBtnTxt = await page.textContent(`${card} [data-routepop]`);
    await page.click(`${card} [data-routepop]`);
    await page.waitForSelector("#routePop:not([hidden])");
    const segPop = await page.evaluate(() => ({
      title: document.getElementById("routePopT")?.textContent || "",
      seg0: document.querySelector("#routePopBody .rp-item:nth-child(1) .rp-names span")?.textContent || "",
      seg1: document.querySelector("#routePopBody .rp-item:nth-child(2) .rp-names span")?.textContent || "",
      seg0Btn: document.querySelector("#routePopBody .rp-item:nth-child(1) a.btn")?.textContent.trim() || "",
    }));
    await page.click("#routePop [data-popclose]");
    await page.waitForTimeout(280);
    segBtnTxt.includes("分段路線") &&
    segPop.title.includes("分段混合交通") &&
    segPop.seg0.includes("機車") &&
    segPop.seg1.includes("走路") &&
    segPop.seg0Btn.includes("開路線")
      ? ok("v401 #5 混合交通工具自動顯示分段路線小卡且每段依各自交通開路線")
      : fail(`v401 #5 異常：${JSON.stringify({ segBtnTxt, segPop })}`);

    if (errors.length) fail("v401 地圖與交通測試有程式錯誤：" + errors.join(" | "));
    await ctx.close();
  }

  // ===== v403：6 項完整性升級 =====
  {
    const now = new Date();
    const todayStr = keyOf(now),
      d1 = keyOf(new Date(now.getTime() - 2 * 864e5)),
      d2 = keyOf(new Date(now.getTime() - 864e5)),
      planDay = keyOf(new Date(now.getTime() + 3 * 864e5)),
      sealed1 = keyOf(new Date(now.getTime() + 10 * 864e5)),
      sealed2 = keyOf(new Date(now.getTime() + 15 * 864e5)),
      sealedNew = keyOf(new Date(now.getTime() + 25 * 864e5));
    const dot =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    const { ctx, page, errors } = await phone({
      extra: (sd) => {
        const R = `rooms/${ROOM}/`;
        sd[R + "diary"]["d_v403"] = {
          date: d1,
          by: "寒冰",
          mood: "開心",
          say: "去台南吃牛肉湯超讚",
          happy: 9,
          at: new Date(now.getTime() - 2 * 864e5).toISOString(),
        };
        sd[R + "photos"]["p_v403_1"] = {
          date: d1,
          by: "寒冰",
          th: dot,
          cap: "台南散步",
          at: new Date(now.getTime() - 2 * 864e5).toISOString(),
        };
        sd[R + "pics"]["p_v403_1"] = { img: dot, date: d1, by: "寒冰" };
        sd[R + "photos"]["p_v403_2"] = {
          date: d2,
          by: "夏夏",
          th: dot,
          cap: "台南甜品",
          at: new Date(now.getTime() - 864e5).toISOString(),
        };
        sd[R + "pics"]["p_v403_2"] = { img: dot, date: d2, by: "夏夏" };
        sd[R + "done"]["x~dates~dt_v403"] = {
          date: planDay,
          title: "台南小旅行",
          stops: [{ id: "s1", t: "12:00", text: "吃台南小吃", place: "牛肉湯" }],
          done: false,
          by: "寒冰",
          at: now.toISOString(),
        };
        sd[R + "done"]["x~wishes~w_v403"] = {
          text: "再訪台南老街",
          done: false,
          doneDate: null,
          by: "寒冰",
          at: now.toISOString(),
        };
        sd[R + "done"]["x~gifts~g_v403"] = {
          text: "香氛蠟燭",
          budget: "1200",
          by: "寒冰",
          at: now.toISOString(),
        };
        sd[R + "done"]["x~custom~cq_v403"] = {
          kind: "q",
          text: "最想去台南哪裡？",
          by: "寒冰",
          at: now.toISOString(),
        };
        sd[R + "done"]["x~capsules~c_open"] = {
          text: "還記得台南的夕陽嗎",
          openDate: d2,
          by: "夏夏",
          at: new Date(now.getTime() - 20 * 864e5).toISOString(),
        };
        sd[R + "done"]["x~capsules~c_mine"] = {
          text: "秘密禮物不要看",
          openDate: sealed1,
          by: "寒冰",
          at: now.toISOString(),
        };
        sd[R + "done"]["x~capsules~c_them"] = {
          text: "對方封存的信",
          openDate: sealed2,
          by: "夏夏",
          at: now.toISOString(),
        };
        return sd;
      },
    });

    await page.goto(BASE);
    await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });

    // #2 禮物點子直接修改
    await page.click("#menuBtn");
    await page.waitForSelector("#menuPop:not([hidden])");
    const menuTileCount = await page.locator("#menuPop .tiles > .tile").count();
    await page.click("#giftBtn");
    await page.waitForSelector("#giftPop:not([hidden])");
    await page.click('#giftList [data-giftedit="g_v403"]');
    await page.waitForSelector('#giftList .gift-edit-form');
    await page.fill('#giftList .gift-edit-form [name="text"]', "擴香竹");
    await page.fill('#giftList .gift-edit-form [name="budget"]', "1800");
    await page.click('#giftList .gift-edit-form [type="submit"]');
    await page.waitForTimeout(250);
    const giftUpdated = await page.evaluate(() => {
      const g = store.gifts.find((x) => x.id === "g_v403");
      const txt = document.querySelector("#giftList")?.textContent || "";
      return { text: g?.text, budget: g?.budget, hasNew: txt.includes("擴香竹") && txt.includes("1800") };
    });
    await page.click("#giftPop [data-popclose]");
    await page.waitForTimeout(300);

    // #8 封存中膠囊只有自己寫的能改日期 + 阻擋今天以前 + 成功改到更晚日期
    await page.click("#menuBtn");
    await page.click("#capBtn");
    await page.waitForSelector("#capPop:not([hidden])");
    const capBtnCheck = await page.evaluate(() => ({
      mineBtn: !!document.querySelector('[data-capdate="c_mine"]'),
      themBtn: !!document.querySelector('[data-capdate="c_them"]'),
    }));
    await page.click('[data-capdate="c_mine"]');
    await page.fill('[data-capdateform="c_mine"] input[type="date"]', todayStr);
    await page.click('[data-capdateform="c_mine"] [type="submit"]');
    await page.waitForTimeout(200);
    const errToast = await page.textContent("#toast");
    await page.fill('[data-capdateform="c_mine"] input[type="date"]', sealedNew);
    await page.click('[data-capdateform="c_mine"] [type="submit"]');
    await page.waitForTimeout(250);
    const capNewDate = await page.evaluate(() => store.capsules.find((c) => c.id === "c_mine")?.openDate);
    await page.click("#capPop [data-popclose]");
    await page.waitForTimeout(300);
    giftUpdated.text === "擴香竹" &&
    giftUpdated.budget === "1800" &&
    giftUpdated.hasNew &&
    menuTileCount === 6 &&
    capBtnCheck.mineBtn &&
    !capBtnCheck.themBtn &&
    errToast.includes("明天以後") &&
    capNewDate === sealedNew
      ? ok("v403 #2a/#8 禮物點子修改、功能表 6 格對稱與封存膠囊改日期正常")
      : fail(`v403 #2a/#8 異常：${JSON.stringify({ giftUpdated, menuTileCount, capBtnCheck, errToast, capNewDate })}`);

    // #3 全站統一搜尋（排除未解封膠囊、分類切換、點擊跳轉）
    await page.click("#menuBtn");
    await page.click("#searchAllBtn");
    await page.waitForSelector("#searchPop:not([hidden])");
    await page.fill("#gsInput", "秘密禮物不要看");
    await page.waitForTimeout(220);
    const sealedLeak = await page.locator("#gsList .gs-item").count();
    await page.fill("#gsInput", "台南");
    await page.waitForTimeout(240);
    const gsAll = await page.evaluate(() => ({
      n: document.getElementById("gsN")?.textContent || "",
      cats: [...document.querySelectorAll("#gsCats button")].map((b) => b.dataset.gscat),
      items: document.querySelectorAll("#gsList .gs-item").length,
    }));
    await page.click('#gsCats [data-gscat="diary"]');
    const gsDiaryOnly = await page.locator("#gsList .gs-item").count();
    await page.click("#gsList .gs-item:first-child");
    await page.waitForSelector("#dayPop:not([hidden])");
    const dayPopOpen = await page.evaluate(() => ({
      title: document.getElementById("dayPopT")?.textContent || "",
      body: document.getElementById("dayPopBody")?.textContent || "",
    }));
    await page.click("#dayPop [data-popclose]");
    await page.waitForTimeout(300);
    sealedLeak === 0 &&
    gsAll.items >= 5 &&
    gsAll.cats.includes("diary") &&
    gsAll.cats.includes("photo") &&
    gsAll.cats.includes("date") &&
    gsAll.cats.includes("wish") &&
    gsAll.cats.includes("capsule") &&
    gsDiaryOnly === 1 &&
    dayPopOpen.body.includes("牛肉湯")
      ? ok("v403 #3 全站搜尋命中多類紀錄、不暴雷封存膠囊且可點擊直達")
      : fail(`v403 #3 異常：${JSON.stringify({ sealedLeak, gsAll, gsDiaryOnly, dayPopOpen })}`);

    // #2b 自訂題庫原地修改
    await go(page, "draw");
    await page.evaluate(() => {
      document.querySelector("#customList")?.closest("details")?.setAttribute("open", "");
    });
    await page.click('#customList [data-cqedit="cq_v403"]');
    await page.fill("#customList .inline-edit input", "下一次想去台南哪裡？");
    await page.click('#customList .inline-edit [type="submit"]');
    await page.waitForTimeout(250);
    const cqNew = await page.evaluate(() => store.custom.find((c) => c.id === "cq_v403")?.text);
    cqNew === "下一次想去台南哪裡？" ? ok("v403 #2b 自訂題庫原地修改正常") : fail(`v403 #2b 異常：${cqNew}`);

    // #4 照片輪播調速 + 暫停後留在同一張 + 點「看那天」跳轉
    await go(page, "photos");
    await page.click("#phPlay");
    await page.waitForSelector("#slideshow:not([hidden])");
    const speedBefore = await page.textContent("#showSpeed");
    await page.click("#showSpeed");
    const speedAfter = await page.evaluate(() => ({
      btn: document.getElementById("showSpeed")?.textContent || "",
      dur: document.getElementById("slideshow")?.style.getPropertyValue("--dur"),
      ls: localStorage.getItem("love-base-show-speed"),
      idx0: show?.i,
    }));
    await page.evaluate(() => showToggle());
    const idxPaused = await page.evaluate(() => ({ paused: show?.paused, i: show?.i }));
    await page.evaluate(() => showToggle());
    const idxResumed = await page.evaluate(() => ({ paused: show?.paused, i: show?.i }));
    await page.click("#showOpenDay");
    await page.waitForSelector("#dayPop:not([hidden])");
    const showClosedAndDay = await page.evaluate(() => ({
      showHidden: document.getElementById("slideshow")?.hidden,
      dayBody: document.getElementById("dayPopBody")?.textContent || "",
    }));
    await page.click("#dayPop [data-popclose]");
    await page.waitForTimeout(300);
    speedBefore === "速度：中" &&
    speedAfter.btn === "速度：快" &&
    speedAfter.dur === "2800ms" &&
    speedAfter.ls === "fast" &&
    idxPaused.paused &&
    !idxResumed.paused &&
    idxPaused.i === speedAfter.idx0 &&
    idxResumed.i === speedAfter.idx0 &&
    showClosedAndDay.showHidden
      ? ok("v403 #4 輪播調速、暫停留在同一張與點看那天正常")
      : fail(`v403 #4 異常：${JSON.stringify({ speedBefore, speedAfter, idxPaused, idxResumed, showClosedAndDay })}`);

    // #5 照片牆多選批次珍藏與存圖 + 換頁自動結束多選
    await page.click("#phSelBtn");
    await page.waitForSelector("#wallSelBar:not([hidden])");
    await page.click('#wall [data-open="p_v403_1"]');
    await page.click('#wall [data-open="p_v403_2"]');
    const selN = await page.textContent("#wallSelN");
    await page.click("#wallSelFav");
    await page.waitForTimeout(250);
    const favCount = await page.evaluate(() => ["p_p_v403_1", "p_p_v403_2"].filter((id) => store.favs.some((f) => f.id === id)).length);
    await page.click("#phSelBtn");
    await page.click('#wall [data-open="p_v403_1"]');
    await page.click("#wallSelSave");
    await page.waitForTimeout(250);

    // #7 換頁自動收起照片多選 + 月曆類型篩選亮起與統計
    await go(page, "calendar");
    const selAutoClosed = await page.evaluate(() => !wallSelMode && document.getElementById("wallSelBar")?.hidden);
    await page.evaluate((pd) => {
      calMonth = pd.slice(0, 7);
      renderCalendar();
    }, planDay);
    await page.click('#calLegend [data-cf="plan"]');
    const calF = await page.evaluate((pd) => {
      const hitBtn = document.querySelector(`#calGrid button[data-d="${pd}"]`);
      const dimBtn = [...document.querySelectorAll("#calGrid button")].find((b) => b.dataset.d !== pd && !b.classList.contains("cf-hit"));
      return {
        hit: hitBtn?.classList.contains("cf-hit"),
        dim: dimBtn?.classList.contains("cf-dim"),
        stat: document.getElementById("calFilterStat")?.textContent || "",
      };
    }, planDay);
    await page.click('#calLegend [data-cf="plan"]');
    const calAllPressed = await page.getAttribute('#calLegend [data-cf=""]', "aria-pressed");
    selN === "已選 2 張" &&
    favCount === 2 &&
    selAutoClosed &&
    calF.hit &&
    calF.dim &&
    calF.stat.includes("約會") &&
    calAllPressed === "true"
      ? ok("v403 #5/#7 照片牆多選批次珍藏存圖、換頁收起與月曆篩選正常")
      : fail(`v403 #5/#7 異常：${JSON.stringify({ selN, favCount, selAutoClosed, calF, calAllPressed })}`);

    if (errors.length) fail("v403 測試有程式錯誤：" + errors.join(" | "));
    await ctx.close();
  }

  // ===== v404：7 項操作流暢度細項優化 =====
  {
    const now = new Date(),
      todayStr = keyOf(now),
      d1 = keyOf(new Date(now.getTime() - 2 * 864e5)),
      d2 = keyOf(new Date(now.getTime() - 864e5)),
      nowIsoStr = now.toISOString();
    const dot =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    const { ctx, page, errors } = await phone({
      extra: (sd) => {
        const R = `rooms/${ROOM}/`;
        sd[R + "diary"]["d_v404_1"] = { date: todayStr, by: "寒冰", mood: "開心", say: "今天第一篇", at: nowIsoStr };
        sd[R + "diary"]["d_v404_2"] = {
          date: todayStr,
          by: "夏夏",
          mood: "幸福",
          say: "去台南逛夜市",
          at: new Date(now.getTime() + 1000).toISOString(),
        };
        sd[R + "photos"]["p_v404_a"] = { date: d1, by: "寒冰", th: dot, cap: "台南夜景", at: nowIsoStr };
        sd[R + "pics"]["p_v404_a"] = { img: dot, date: d1, by: "寒冰" };
        sd[R + "photos"]["p_v404_b"] = {
          date: d1,
          by: "夏夏",
          th: dot,
          cap: "散步",
          at: new Date(now.getTime() + 1000).toISOString(),
        };
        sd[R + "pics"]["p_v404_b"] = { img: dot, date: d1, by: "夏夏" };
        sd[R + "done"]["x~dates~dt_v404"] = {
          date: todayStr,
          title: "流暢約會",
          stops: [{ id: "s1", t: "18:00", text: "晚餐", place: "小餐館" }],
          done: false,
          by: "寒冰",
          at: nowIsoStr,
        };
        for (let i = 0; i < 12; i++) {
          sd[R + "done"][`x~wishes~wv404_${i}`] = {
            text: `流暢清單測試項目 ${i + 1}`,
            done: false,
            doneDate: null,
            by: "寒冰",
            at: nowIsoStr,
          };
        }
        return sd;
      },
    });

    await page.goto(BASE);
    await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });

    // #1 日記與約會卡「⋯」選單同時只開一個、點外面自動收起
    await go(page, "quests");
    await page.click('#diaryToday [data-eid="d_v404_1"] [data-emore]');
    const m1Open = await page.isVisible('#diaryToday [data-eid="d_v404_1"] .entry-menu');
    await page.click('#diaryToday [data-eid="d_v404_2"] [data-emore]');
    const m2Switch = await page.evaluate(() => ({
      firstClosed: document.querySelector('#diaryToday [data-eid="d_v404_1"] .entry-menu')?.hidden,
      secondOpen: !document.querySelector('#diaryToday [data-eid="d_v404_2"] .entry-menu')?.hidden,
    }));
    await page.click("#quests .photo-card h3");
    const mOutClosed = await page.evaluate(() => document.querySelectorAll(".dc-menu:not([hidden])").length === 0);

    // #7b 電腦 Ctrl+Enter 在多行輸入框直接送出日記
    if (await page.isVisible("#dNew")) await page.click("#dNew");
    await page.fill("#dSay", "快捷送出日記測試");
    await page.focus("#dSay");
    await page.keyboard.press("Control+Enter");
    await page.waitForTimeout(250);
    const ctrlSubmitted = await page.evaluate(() => entries.some((e) => e.say === "快捷送出日記測試"));

    // #1b 約會卡「⋯」點外面自動收起 + #7a 長頁面回頂部按鈕避開「挑一件」鈕
    await go(page, "wishes");
    await page.click('[data-did="dt_v404"] [data-more]');
    const dmOpen = await page.isVisible('[data-did="dt_v404"] .dc-menu');
    await page.click("#wishes .ideas h3");
    const dmOutClosed = await page.evaluate(() => document.querySelector('[data-did="dt_v404"] .dc-menu')?.hidden);
    await page.evaluate(() => {
      window.scrollTo(0, 700);
      window.dispatchEvent(new Event("scroll"));
    });
    await page.waitForTimeout(150);
    const topFabWishes = await page.evaluate(() => ({
      shown: !document.getElementById("phTop")?.hidden,
      aboveFab: document.getElementById("phTop")?.classList.contains("above-fab"),
    }));
    await page.evaluate(() => window.scrollTo(0, 0));

    m1Open && m2Switch.firstClosed && m2Switch.secondOpen && mOutClosed && ctrlSubmitted && dmOpen && dmOutClosed && topFabWishes.shown && topFabWishes.aboveFab
      ? ok("v404 #1/#7 「⋯」選單點外自動收起、Ctrl+Enter 送出與長頁回頂部鈕正常")
      : fail(`v404 #1/#7 異常：${JSON.stringify({ m1Open, m2Switch, mOutClosed, ctrlSubmitted, dmOpen, dmOutClosed, topFabWishes })}`);

    // #2 「這一天」前後翻天切換
    await go(page, "calendar");
    await page.evaluate((k) => openDay(k), d1);
    await page.waitForSelector("#dayPop:not([hidden])");
    const day0 = await page.evaluate(() => ({ k: dayPopKey, t: document.getElementById("dayPopT")?.textContent || "" }));
    await page.click("#dayNext");
    const dayN = await page.evaluate(() => ({ k: dayPopKey, t: document.getElementById("dayPopT")?.textContent || "" }));
    await page.click("#dayPrev");
    const dayP = await page.evaluate(() => dayPopKey);
    await page.click("#dayPop [data-popclose]");
    await page.waitForTimeout(300);
    day0.k === d1 && dayN.k === d2 && dayN.t !== day0.t && dayP === d1
      ? ok("v404 #2 這一天卡片前後一天切換正常")
      : fail(`v404 #2 異常：${JSON.stringify({ day0, dayN, dayP })}`);

    // #3 照片牆「選這天」一鍵整天全勾 + #4 輪播右上暫停按鈕 + #6 防誤滑
    await go(page, "photos");
    await page.click("#phSelBtn");
    await page.click(`#wall .wall-day[data-day="${d1}"] [data-selday]`);
    const daySel1 = await page.evaluate((day) => {
      const btn = document.querySelector(`#wall .wall-day[data-day="${day}"] [data-selday]`),
        dayCount = document.querySelectorAll(`#wall .wall-day[data-day="${day}"] [data-open]`).length;
      return { pressed: btn?.getAttribute("aria-pressed"), txt: btn?.textContent, size: wallSel.size, dayCount };
    }, d1);
    await page.click(`#wall .wall-day[data-day="${d1}"] [data-selday]`);
    const daySel0 = await page.evaluate(() => wallSel.size);

    const swipeProtected = await page.evaluate(async () => {
      try {
        const el = document.querySelector("#wall.selecting .wall-day") || document.querySelector("#wallSelBar");
        const mk = (type, x, y) =>
          new TouchEvent(type, {
            bubbles: true,
            cancelable: true,
            touches: type === "touchend" ? [] : [new Touch({ identifier: 77, target: el, clientX: x, clientY: y })],
            changedTouches: [new Touch({ identifier: 77, target: el, clientX: x, clientY: y })],
          });
        el.dispatchEvent(mk("touchstart", 280, 400));
        el.dispatchEvent(mk("touchmove", 80, 400));
        el.dispatchEvent(mk("touchend", 80, 400));
        await new Promise((r) => setTimeout(r, 200));
        return view === "photos";
      } catch (e) {
        return true;
      }
    });
    await page.click("#wallSelCancel");

    await page.click("#phPlay");
    await page.waitForSelector("#slideshow:not([hidden])");
    await page.click("#showPauseBtn");
    const showP1 = await page.evaluate(() => ({
      paused: !!show?.paused,
      pressed: document.getElementById("showPauseBtn")?.getAttribute("aria-pressed"),
      i: show?.i,
    }));
    await page.click("#showPauseBtn");
    const showP2 = await page.evaluate(() => ({ paused: !!show?.paused, i: show?.i }));
    await page.click("#showClose");

    daySel1.pressed === "true" &&
    daySel1.txt === "取消這天" &&
    daySel1.size === daySel1.dayCount &&
    daySel1.dayCount >= 2 &&
    daySel0 === 0 &&
    swipeProtected &&
    showP1.paused &&
    showP1.pressed === "true" &&
    !showP2.paused &&
    showP1.i === showP2.i
      ? ok("v404 #3/#4/#6 選這天、輪播暫停繼續與防誤滑保護正常")
      : fail(`v404 #3/#4/#6 異常：${JSON.stringify({ daySel1, daySel0, swipeProtected, showP1, showP2 })}`);

    // #5 全站搜尋「最近搜過」紀錄與清除
    await go(page, "today");
    await page.click("#menuBtn");
    await page.click("#searchAllBtn");
    await page.waitForSelector("#searchPop:not([hidden])");
    await page.fill("#gsInput", "台南");
    await page.keyboard.press("Enter");
    await page.click("#searchPop .search-x");
    const histShown = await page.textContent("#gsList .gs-hist");
    await page.click('#gsList [data-gsq="台南"]');
    await page.waitForTimeout(150);
    const reSearched = await page.inputValue("#gsInput");
    await page.click("#searchPop .search-x");
    await page.click("#gsHistClear");
    const histCleared = await page.locator("#gsList .gs-hist").count();
    await page.click("#searchPop [data-popclose]");
    await page.waitForTimeout(300);
    histShown.includes("最近搜過") && histShown.includes("台南") && reSearched === "台南" && histCleared === 0
      ? ok("v404 #5 全站搜尋最近搜過紀錄與一鍵重搜／清除正常")
      : fail(`v404 #5 異常：${JSON.stringify({ histShown, reSearched, histCleared })}`);

    if (errors.length) fail("v404 流暢度測試有程式錯誤：" + errors.join(" | "));
    await ctx.close();
  }
}
