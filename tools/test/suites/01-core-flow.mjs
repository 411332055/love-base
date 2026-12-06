// 測試模組 1：各頁深淺色／窄螢幕排版、日記、心願、月曆、照片 ZIP 匯出
import { ROOM, SECTIONS, BASE, keyOf, phone, go } from "../harness.mjs";
import { readFileSync } from "node:fs";

export async function run({ ok, fail, PAST_RIGHT }) {
  // 1. 每一頁在深色、淺色、窄螢幕都能打開，沒有錯誤、沒有左右超出畫面
  for (const [theme, width] of [
    ["dark", 390],
    ["light", 390],
    ["light", 360],
  ]) {
    const { ctx, page, errors } = await phone({ theme, width });
    await page.goto(BASE + "#today");
    await page.waitForTimeout(1200);
    const bad = [];
    for (const sec of SECTIONS) {
      await go(page, sec);
      const over = await page.evaluate(PAST_RIGHT);
      if (over.length) bad.push(`${sec}：${over.join("、")}`);
      // 圖示的程式碼不能變成字跑出來（放 SVG 的地方用了 textContent 就會這樣）
      const rawSvg = await page.evaluate(() =>
        /<svg|viewBox=/.test(document.querySelector(".wrap>section.current").innerText),
      );
      if (rawSvg) bad.push(`${sec}：圖示的程式碼被當成字顯示出來`);
      // 介面上不能有表情符號（全部換成線條圖示）；回應和使用者自己寫的內容不算
      const emo = await page.evaluate(() => {
        const re = /[\p{Extended_Pictographic}✓✕‹›↑↓]/u, // 字型符號當圖示也不行
          skip =
            "dd,.wish .t b,.stop-x,.dn-x,.reply,blockquote,.cap,.ph-cap,.q,.card,.entry p,.entry div,.rev-row span,#mBest p,.note,.recap-i,.otd-txt small";
        const w = document.createTreeWalker(document.querySelector(".wrap>section.current"), NodeFilter.SHOW_TEXT),
          out = [];
        let n;
        while ((n = w.nextNode())) {
          const e = n.parentElement;
          if (!re.test(n.textContent) || !e.getClientRects().length || e.closest(skip)) continue;
          out.push(n.textContent.trim().slice(0, 16));
        }
        return out.slice(0, 3);
      });
      if (emo.length) bad.push(`${sec}：還有表情符號或字型符號沒換成線條圖示「${emo.join("」「")}」`);
    }
    if (errors.length) fail(`${theme} ${width}px 有程式錯誤：${errors.join(" | ")}`);
    else if (bad.length) fail(`${theme} ${width}px：${bad.join("、")}`);
    else ok(`${theme === "dark" ? "深色" : "淺色"} ${width}px：${SECTIONS.length} 頁都正常`);
    await ctx.close();
  }

  // 2. 寫日記、許願、完成願望、月曆、下載照片壓縮檔
  {
    const { ctx, page, errors } = await phone();
    await page.goto(BASE + "#quests");
    await page.waitForTimeout(1200);
    const room = (c) => `rooms/${ROOM}/${c}`;

    await page.fill("#dMood", "測試心情");
    await page.fill("#dSay", "測試想說的話");
    await page.click("#dSave");
    await page.waitForTimeout(500);
    const wrote = await page.evaluate(
      (p) => Object.values(window.__store[p] || {}).some((e) => e.mood === "測試心情" && e.by === "寒冰"),
      room("diary"),
    );
    wrote ? ok("寫日記會存進資料庫") : fail("寫日記沒有存進資料庫");

    // 編輯日記、表情貼圖與留言
    // 編輯收在日記卡右上角的「⋯」裡
    await page.click("#diaryToday article [data-emore]");
    await page.waitForTimeout(150);
    await page.click("#diaryToday article .edit");
    await page.waitForTimeout(200);
    await page.fill("#dMood", "修改後心情");
    await page.click("#dSave");
    await page.waitForTimeout(400);
    const edited = await page.evaluate(
      ([p, dk]) => {
        const mine = Object.values(window.__store[p] || {}).filter((e) => e.date === dk && e.by === "寒冰");
        return mine.length === 1 && mine[0].mood === "修改後心情";
      },
      [room("diary"), keyOf(new Date())],
    );
    edited ? ok("編輯日記正常且不會重複新增") : fail("編輯日記不正常");

    await page.click("#diaryToday article [data-react]");
    await page.waitForTimeout(300);
    await page.click("#diaryToday article [data-reply]");
    await page.waitForTimeout(200);
    await page.fill("#replyText", "測試留言");
    await page.click("#replySend");
    await page.waitForTimeout(400);
    const replyOk = await page.evaluate((p) => {
      const rs = Object.entries(window.__store[p] || {})
        .filter(([id]) => id.startsWith("x~replies~"))
        .map(([, v]) => v);
      return rs.some((r) => r.kind === "emo") && rs.some((r) => r.kind === "text" && r.text === "測試留言");
    }, room("done"));
    replyOk ? ok("日記表情貼圖與留言正常") : fail("日記表情貼圖或留言沒有存進資料庫");

    // 搜尋日記標亮關鍵字＋一鍵清除
    await go(page, "calendar");
    await page.evaluate(() => (document.getElementById("diaryMore").open = true));
    await page.fill("#dSearch", "拉麵");
    await page.waitForTimeout(350);
    const dHl1 = await page.evaluate(() => ({
      marks: [...document.querySelectorAll("#entries mark.hl")].map((m) => m.textContent),
      clrShown: !document.querySelector("#dSearch + .search-x").hidden,
    }));
    await page.click("#dSearch + .search-x");
    await page.waitForTimeout(250);
    const dHl2 = await page.evaluate(() => ({
      val: document.getElementById("dSearch").value,
      marks: document.querySelectorAll("#entries mark.hl").length,
      clrHidden: document.querySelector("#dSearch + .search-x").hidden,
    }));
    dHl1.marks.includes("拉麵") && dHl1.clrShown && !dHl2.val && !dHl2.marks && dHl2.clrHidden
      ? ok("搜尋日記會標亮關鍵字，點 ✕ 可一鍵清除")
      : fail(`日記搜尋標亮或清除不正常（搜 ${JSON.stringify(dHl1)}，清 ${JSON.stringify(dHl2)}）`);

    // 抽題與作答
    await go(page, "draw");
    const canDraw = await page.evaluate(() => {
      const b = document.getElementById("drawBtn");
      return !b.hidden && !b.disabled;
    });
    if (canDraw) {
      await page.click("#drawBtn");
      await page.waitForTimeout(400);
    } else {
      await page.evaluate(() => addDoc("rounds", { q: "測試題目", day: key(today()), by: "夏夏", at: nowIso() }));
      await page.waitForTimeout(300);
    }
    await page.fill("#ansText", "我的測試答案");
    await page.click("#ansSave");
    await page.waitForTimeout(400);
    const drawOk = await page.evaluate((p) => {
      const entries = Object.entries(window.__store[p] || {});
      return (
        entries.some(([id]) => id.startsWith("x~rounds~")) &&
        entries.some(([id, v]) => id.startsWith("x~answers~") && v.text === "我的測試答案")
      );
    }, room("done"));
    drawOk ? ok("抽題與回答正常") : fail("抽題或回答沒有存進資料庫");
    // 自己答完、對方還沒回答時，應該出現兩個小角色的等待小劇場
    const waitPalN = await page.locator("#reveal .draw-wait .dw-pal").count();
    waitPalN === 2 ? ok("抽題等對方回答時出現小角色小劇場") : fail(`抽題等待小劇場沒出現（角色數 ${waitPalN}）`);
    // 兩個人都回答揭曉時，回答文字左邊要對齊（不受「寒冰（我）」跟「夏夏」字數不同影響）
    const revAligned = await page.evaluate(async (p) => {
      const r = Object.entries(window.__store[p] || {})
        .filter(([id]) => id.startsWith("x~rounds~"))
        .sort((a, b) => String(b[1].at).localeCompare(String(a[1].at)))[0];
      if (!r) return false;
      const rid = r[0].split("~")[2];
      await firebase
        .firestore()
        .collection(p)
        .doc(`x~answers~test-partner-${rid}`)
        .set({ round: rid, text: "對方的回答", by: "夏夏", at: new Date().toISOString() });
      return true;
    }, room("done"));
    await page.waitForTimeout(300);
    const revDiff = revAligned
      ? await page.evaluate(() => {
          const xs = [...document.querySelectorAll("#reveal .rev-row>span>span")].map(
            (s) => s.getBoundingClientRect().left,
          );
          return xs.length >= 2 ? Math.abs(xs[0] - xs[1]) : 99;
        })
      : 99;
    revDiff <= 1 ? ok("抽題兩個人回答開頭左邊對齊") : fail(`抽題兩個人回答沒對齊（差 ${Math.round(revDiff)}px）`);
    // 揭曉後可以直接在今日抽題的對方回答上按表情貼圖
    const hasRevReact = await page.locator("#reveal [data-reactmore]").count();
    if (hasRevReact) {
      await page.click("#reveal [data-reactmore]");
      await page.waitForTimeout(200);
      await page.click(".react-pick button");
      await page.waitForTimeout(300);
    }
    const revReactOk = await page.locator("#reveal .ans-react .react-btn.on").count();
    const waitGone = (await page.locator("#reveal .draw-wait").count()) === 0;
    revReactOk && waitGone ? ok("今日抽題揭曉可直接按表情貼圖") : fail("今日抽題揭曉沒出現表情貼圖或等待劇場沒收起");

    // 過關紀錄搜尋標亮關鍵字＋一鍵清除
    await page.evaluate(() => (document.getElementById("lSearch").closest("details").open = true));
    await page.fill("#lSearch", "旅行");
    await page.waitForTimeout(350);
    const lHl1 = await page.evaluate(() => ({
      marks: [...document.querySelectorAll("#logList mark.hl")].map((m) => m.textContent),
      clrShown: !document.querySelector("#lSearch + .search-x").hidden,
    }));
    await page.click("#lSearch + .search-x");
    await page.waitForTimeout(250);
    const lHl2 = await page.evaluate(() => ({
      val: document.getElementById("lSearch").value,
      marks: document.querySelectorAll("#logList mark.hl").length,
      clrHidden: document.querySelector("#lSearch + .search-x").hidden,
    }));
    lHl1.marks.includes("旅行") && lHl1.clrShown && !lHl2.val && !lHl2.marks && lHl2.clrHidden
      ? ok("過關紀錄搜尋會標亮關鍵字，點 ✕ 可一鍵清除")
      : fail(`過關紀錄搜尋標亮或清除不正常（搜 ${JSON.stringify(lHl1)}，清 ${JSON.stringify(lHl2)}）`);

    // 想你（以前的討抱抱）：今天頁右下角的愛心，按住 0.5 秒打開卡片多寫一句
    await go(page, "today");
    const mb = await page.evaluate(() => {
      const r = document.getElementById("missBtn").getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2, getComputedStyle(document.getElementById("missBtn")).display];
    });
    mb[2] !== "none" ? ok("今天頁右下角有「想你」愛心按鈕") : fail("今天頁看不到「想你」按鈕");
    await page.mouse.move(mb[0], mb[1]);
    await page.mouse.down();
    await page.waitForTimeout(700);
    await page.mouse.up();
    await page.waitForTimeout(400);
    await page.fill("#hugText", "今天好累想抱抱");
    await page.click("#hugSave");
    await page.waitForTimeout(400);
    const hugOk = await page.evaluate(
      (p) =>
        Object.entries(window.__store[p] || {}).some(
          ([id, v]) => id.startsWith("x~hugs~") && v.text === "今天好累想抱抱",
        ),
      room("done"),
    );
    hugOk ? ok("按住「想你」多寫一句正常") : fail("想你（多寫一句）沒有存進資料庫");

    await go(page, "wishes");
    {
      // 約會計畫：開一個明天的約會 → 加幾站（有時間的照時間排）→ Google 地圖 → 交通方式 → 拖曳排序 → 月曆明天有圓點
      // → 改到今天 → 今天頁看得到「下一站」→ 按「到了」→ 變成回憶、月曆看得到行程 → 還沒結束 → 刪除、復原
      const tmrD = new Date();
      tmrD.setDate(tmrD.getDate() + 1);
      const tmrK = keyOf(tmrD),
        tdK = keyOf(new Date());
      // 平常只有「＋ 新約會」按鈕，按下去才展開
      const closed0 = await page.isHidden("#dateNew");
      await page.click("#dnOpen");
      const opened = await page.isVisible("#dnTitle");
      closed0 && opened
        ? ok("「＋ 新約會」平常收著，按下去才展開")
        : fail(`新約會展開不正常（收著 ${closed0}，展開 ${opened}）`);
      await page.fill("#dnDate", tmrK);
      await page.dispatchEvent("#dnDate", "change");
      await page.fill("#dnTitle", "測試約會");
      await page.click("#dnSave");
      await page.waitForTimeout(400);
      const dEntry = () =>
        page.evaluate(
          (p) =>
            Object.entries(window.__store[p] || {}).find(
              ([id, d]) => id.startsWith("x~dates~") && d.title === "測試約會",
            ),
          room("done"),
        );
      const reclosed = await page.isHidden("#dateNew");
      reclosed ? ok("開好約會後自動收起來") : fail("開好約會後表單沒有收起來");
      let de = await dEntry();
      const did = de && de[0].split("~")[2];
      const card = `.date-card[data-did="${did}"]`;
      const closedAdd0 = await page.evaluate(
        (c) => !document.querySelector(`${c} .stop-add`) && !!document.querySelector(`${c} [data-addopen]`),
        card,
      );
      closedAdd0 ? ok("約會「加一站」預設收合，要加再展開") : fail("約會「加一站」一開始沒有收合");
      await page.click(`${card} [data-addopen]`);
      const openedAdd = await page.isVisible(`${card} .stop-add`);
      await page.click(`${card} [data-addclose]`);
      const reclosedAdd = await page.evaluate((c) => !document.querySelector(`${c} .stop-add`), card);
      openedAdd && reclosedAdd ? ok("「加一站」點一下展開，按「收起」就收回去") : fail("「加一站」展開或收起失敗");
      const addStop = async (x, t = "", pl = "", u = "") => {
        if (!(await page.$(`${card} .stop-add`))) await page.click(`${card} [data-addopen]`);
        await page.fill(`${card} .stop-add [name=x]`, x);
        if (pl) await page.fill(`${card} .stop-add [name=place]`, pl);
        if (u) await page.fill(`${card} .stop-add [name=url]`, u);
        if (t) await page.fill(`${card} .stop-add [name=t]`, t);
        await page.click(`${card} .stop-add [type=submit]`);
        await page.waitForTimeout(300);
      };
      await addStop("看電影", "", "信義威秀影城");
      await addStop("吃晚餐", "18:30", "台北101");
      await addStop("吃午餐", "12:00", "一蘭拉麵");
      de = await dEntry();
      const order = (de?.[1].stops || []).map((st) => st.text).join(">");
      // Google 地圖：有填地點的站才有 📍 與路線；貼地圖分享連結會直接用那個連結
      await addStop("鼎泰豐", "", "鼎泰豐", "https://maps.app.goo.gl/AbCdEf123");
      const maps = await page.evaluate((c) => {
        const el = document.querySelector(c),
          pins = [...el.querySelectorAll(".stops .stop-map")].map((a) => a.href),
          route = [...el.querySelectorAll(".date-foot a")].find((a) => a.textContent.includes("路線"))?.href || "",
          shown = el.querySelector(".stops li:last-child .stop-x")?.textContent || "",
          autoClosed = !el.querySelector(".stop-add"),
          pinEl = el.querySelector(".stops .stop-map"),
          ctxEv = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
        if (pinEl) pinEl.dispatchEvent(ctxEv);
        return { pins, route, shown, autoClosed, noSavePopup: !!pinEl && ctxEv.defaultPrevented };
      }, card);
      const mapsOk =
        maps.pins.length === 4 &&
        maps.pins.some((u) => u.includes("query=" + encodeURIComponent("一蘭拉麵"))) &&
        maps.pins.includes("https://maps.app.goo.gl/AbCdEf123") &&
        maps.route.startsWith("https://www.google.com/maps/dir/?api=1") &&
        maps.route.includes("origin=" + encodeURIComponent("信義威秀影城")) &&
        maps.route.includes("waypoints=") &&
        maps.shown.includes("鼎泰豐") &&
        maps.autoClosed &&
        maps.noSavePopup;
      mapsOk
        ? ok("Google 地圖：每一站有 📍、長按不跳儲存選單、送出後「加一站」自動收合")
        : fail("Google 地圖連結不對：" + JSON.stringify(maps));
      // 交通方式：第 2 站點「＋ 怎麼去」選機車 → 存起來、那一段的路線用機車算
      await page.click(`${card} .stops li:nth-child(2) [data-leg]`);
      await page.click(`${card} .stops li:nth-child(2) [data-gomode="moto"]`);
      await page.waitForTimeout(400);
      de = await dEntry();
      const legInfo = await page.evaluate((c) => {
        const el = document.querySelector(c);
        return {
          leg: el.querySelector(".stops li:nth-child(2) .leg-nav")?.href || "",
          route: [...el.querySelectorAll(".date-foot a")].find((a) => a.textContent.includes("路線"))?.href || "",
          transitNav: navTo({ text: "台北車站", place: "台北車站", go: "transit" }),
          transitMulti: routeOf([
            { text: "A", place: "台北車站" },
            { text: "B", place: "西門町", go: "transit" },
            { text: "C", place: "士林夜市", go: "transit" },
          ]),
          noPlaceMap: mapOf({ text: "一起看恐怖電影" }),
          noPlaceRoute: routeOf([
            { text: "一起吃woosa的鬆餅 https://maps.app.goo.gl/aaa" },
            { text: "一起看恐怖電影 https://maps.app.goo.gl/bbb" },
          ]),
          shortUrlPin: mapOf({ text: "一起看恐怖電影 https://maps.app.goo.gl/bbb" }),
        };
      }, card);
      de?.[1].stops[1].go === "moto" &&
      legInfo.leg.includes("travelmode=driving") &&
      legInfo.leg.includes("origin=") &&
      legInfo.route.includes("travelmode=driving") &&
      legInfo.transitNav.includes("travelmode=transit") &&
      !legInfo.transitNav.includes("dir_action=navigate") &&
      !legInfo.transitMulti.includes("travelmode=transit") &&
      legInfo.noPlaceMap === "" &&
      legInfo.noPlaceRoute === "" &&
      legInfo.shortUrlPin === "https://maps.app.goo.gl/bbb"
        ? ok("交通方式：機車改用相容路線不空白，大眾運輸單段正常且多站不破圖，活動名稱＋短網址不亂送路線")
        : fail(`交通方式不正常（存的 ${de?.[1].stops[1].go}，${JSON.stringify(legInfo)}）`);
      // v372：選完交通方式選單還開著，接著選「路上要多久」→ 存起來，那一段寫「機車 · 20 分」
      await page.fill(`${card} .stops li:nth-child(2) [data-dur="goMin"][data-unit="m"]`, "20");
      await page.press(`${card} .stops li:nth-child(2) [data-dur="goMin"][data-unit="m"]`, "Enter");
      await page.waitForTimeout(400);
      de = await dEntry();
      const legTxt = await page.evaluate(
        (c) => document.querySelector(`${c} .stops li:nth-child(2) .leg-btn`)?.textContent || "",
        card,
      );
      await page.click(`${card} .stops li:nth-child(2) [data-leg]`); // 收起來
      de?.[1].stops[1].goMin === 20 && legTxt.includes("機車 · 20 分")
        ? ok("交通可以自己打路上要多久（可不填），選單選完不會自己收起來")
        : fail(`路上要多久不對（存的 ${de?.[1].stops[1].goMin}，顯示 ${legTxt}）`);
      // 拖曳排序：把最後一站（鼎泰豐）拖到最上面
      {
        await page.evaluate(
          (c) => document.querySelector(`${c} .stops`)?.scrollIntoView({ block: "center", behavior: "instant" }),
          card,
        );
        await page.waitForTimeout(150);
        const g = await page.locator(`${card} .stops li:last-child .tl-grip`).boundingBox(),
          top = await page.locator(`${card} .stops li:first-child`).boundingBox();
        await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
        await page.mouse.down();
        for (let i = 1; i <= 10; i++) {
          await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2 + (top.y - 6 - g.y - g.height / 2) * (i / 10));
          await page.waitForTimeout(25);
        }
        await page.mouse.up();
        await page.waitForTimeout(600);
        de = await dEntry();
        const o2 = (de?.[1].stops || []).map((st) => st.text.split(" ")[0]).join(">");
        o2 === "鼎泰豐>看電影>吃午餐>吃晚餐" ? ok("行程按住把手拖到最上面，順序跟著變") : fail(`行程拖曳排序不對：${o2}`);
      }
      const copyTxt = await page.evaluate((c) => {
        const did = document.querySelector(c)?.dataset.did,
          d = store.dates.find((x) => x.id === did);
        return d && document.querySelector(`${c} [data-copydate]`) ? dateShareText(d) : "";
      }, card);
      copyTxt.includes("約會") && copyTxt.includes("1. ") && copyTxt.includes("https://maps.app.goo.gl/AbCdEf123")
        ? ok("約會行程有一鍵複製文字行程表（含地圖連結）")
        : fail(`約會複製行程表不對（${copyTxt.slice(0, 60)}）`);
      // 加到行事曆（電腦）：開 Google 日曆新增畫面，有時間的話從第一站到最後一站
      const calUrl = await page.evaluate((c) => {
        let u = "";
        const o = window.open;
        window.open = (x) => ((u = x), null);
        document.querySelector(`${c} [data-addcal]`).click();
        window.open = o;
        return u;
      }, card);
      calUrl.startsWith("https://calendar.google.com/calendar/render?") &&
      calUrl.includes("T120000") &&
      calUrl.includes("ctz=Asia")
        ? ok("約會加到行事曆：開 Google 日曆，時間從第一站開始")
        : fail("加到行事曆的網址不對：" + calUrl.slice(0, 160));
      // Android：下載 .ics（三星日曆點開就能加入）
      const calIcs = await page.evaluate(async (c) => {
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
        const popOk = !document.getElementById("calPop").hidden && document.querySelectorAll("#calSteps li").length === 3;
        document.querySelector("#calPop [data-popclose]").click();
        return popOk && blob ? await blob.text() : "";
      }, card);
      calIcs.includes("BEGIN:VEVENT") && calIcs.includes("DTSTART:") && calIcs.includes("BEGIN:VALARM")
        ? ok("約會加到行事曆（Android）：下載 .ics，三星日曆點開就能加")
        : fail("Android 行事曆沒有下載 .ics：" + calIcs.slice(0, 120));
      // 編輯按鈕平常收起來，點那一站才出現；刪掉第一站（鼎泰豐）
      const hidden0 = await page.isHidden(`${card} .stops li:first-child .tl-edit`);
      await page.click(`${card} .stops li:first-child [data-open]`);
      const shown1 = await page.isVisible(`${card} .stops li:first-child .tl-edit [data-rm]`);
      hidden0 && shown1
        ? ok("行程的編輯按鈕平常收著，點一站才出現")
        : fail(`點一站編輯不正常（平常藏 ${hidden0}，點了出現 ${shown1}）`);
      await page.evaluate((c) => {
        const b = document.querySelector(`${c} .stops li:first-child [data-rm]`);
        b.click();
        b.click();
      }, card);
      await page.waitForTimeout(300);
      await go(page, "calendar");
      if (tmrK.slice(0, 7) !== tdK.slice(0, 7)) await page.click("#calNext");
      await page.waitForTimeout(200);
      const cellOk = await page.evaluate((k) => {
        const b = document.querySelector(`#calGrid [data-d="${k}"]`);
        return !!b && !b.disabled && !!b.querySelector(".d-plan");
      }, tmrK);
      // 改到今天 → 今天頁「第一站」＋導航（從現在位置出發）→ 按「到了」變成下一站
      await go(page, "wishes");
      await page.fill(`${card} input[data-ddate]`, tdK);
      await page.dispatchEvent(`${card} input[data-ddate]`, "change");
      await page.waitForTimeout(300);
      await go(page, "today");
      const now1 = await page.evaluate(() => {
        const b = document.getElementById("dateToday"),
          n = b.querySelector(".dc-now");
        return {
          shows: !b.hidden && b.textContent.includes("吃午餐") && b.textContent.includes("測試約會"),
          k: n?.querySelector(".dn-k")?.textContent || "",
          x: n?.querySelector(".dn-x")?.textContent || "",
          nav: n?.querySelector("a")?.href || "",
        };
      });
      await page.click("#dateToday [data-arrive]");
      // 等下一站真的換了再看（iPhone 的 WebKit 比較慢，固定等 400ms 偶爾還是上一站）
      await page
        .waitForFunction((x) => (document.querySelector("#dateToday .dc-now .dn-x")?.textContent || "") !== x, now1.x, {
          timeout: 4000,
        })
        .catch(() => {});
      const now2 = await page.evaluate(() => document.querySelector("#dateToday .dc-now .dn-x")?.textContent || "");
      now1.shows &&
      now1.k === "第一站" &&
      now1.x === "看電影" &&
      now1.nav.includes("dir_action=navigate") &&
      !now1.nav.includes("origin=") &&
      now2 === "吃午餐"
        ? ok("約會當天：今天頁有「第一站」、導航從現在位置出發，按「到了」換成下一站")
        : fail(`約會當天下一站不對：${JSON.stringify(now1)}，按到了之後 ${now2}`);
      await go(page, "wishes");
      await page.click(`${card} [data-memo]`);
      await page.click(`${card} [data-memo]`);
      await page.waitForTimeout(400);
      de = await dEntry();
      await go(page, "calendar");
      await page.evaluate((k) => {
        const t = document.getElementById("calToday");
        if (!t.hidden) return t.click(); // 月曆還停在下個月：回到今天（會自動選今天）
        const b = document.querySelector(`#calGrid [data-d="${k}"]`);
        if (b && b.getAttribute("aria-pressed") !== "true") b.click();
      }, tdK);
      await page.waitForTimeout(300);
      const calShows = await page.evaluate(() => document.getElementById("calDetail").textContent.includes("吃晚餐"));
      await page.evaluate(() => closePop());
      await go(page, "wishes");
      order === "看電影>吃午餐>吃晚餐" && // 沒時間的那站留在原位，有時間的照時間排
      cellOk &&
      de?.[1].done &&
      calShows
        ? ok("約會計畫：開約會、照時間排、月曆、變成回憶都正常")
        : fail(`約會計畫不正常（順序 ${order}，月曆 ${cellOk}，變成回憶 ${de?.[1].done}，月曆行程 ${calShows}）`);
      // 按「還沒結束」：約會回到還沒結束
      await page.evaluate((id) => {
        document.getElementById("dateDoneBox").open = true;
        document.querySelector(`.date-card.done[data-did="${id}"] [data-undo]`).click();
      }, did);
      await page.waitForTimeout(400);
      de = await dEntry();
      !de?.[1].done ? ok("約會按「還沒結束」會改回來") : fail("約會按「還沒結束」沒有改回來");
      // 刪除約會（要按兩次確認）→ 提示上的「復原」能救回來
      await go(page, "wishes");
      await page.waitForSelector(`${card} .dc-menu .del`, { state: "attached", timeout: 5000 }).catch(() => {});
      const dbg = await page.evaluate((c) => {
        const b = document.querySelector(`${c} .dc-menu .del`);
        if (!b)
          return (
            [...document.querySelectorAll(".date-card")].map((x) => x.outerHTML.slice(0, 200)).join("\n") +
            " view=" +
            view
          );
        b.click();
        b.click();
        return "";
      }, card);
      if (dbg) fail("找不到約會的刪除按鈕：" + dbg.slice(0, 200));
      await page.waitForTimeout(300);
      const trashed = !!(await dEntry())?.[1].trashed;
      await page.click("#toast .toast-act");
      await page.waitForTimeout(400);
      const back = !(await dEntry())?.[1].trashed;
      trashed && back
        ? ok("刪除後按提示上的「復原」能救回來")
        : fail(`刪除／復原不正常（刪除 ${trashed}，復原 ${back}）`);

      // 想一起做的事：新增區預設收合 → 點「＋ 記一件想一起做的事」展開 → 記下來後自動收合 → 點圖示分類 → 「＋ 排進約會」放進這次約會
      const wishClosed0 = await page.isHidden("#wishForm");
      wishClosed0 ? ok("「想一起做的事」新增區預設收合") : fail("「想一起做的事」新增區沒有收合");
      await page.click("#wishOpen");
      await page.fill("#wText", "測試願望");
      await page.click("#wSave");
      await page.waitForTimeout(400);
      const wishClosed1 = await page.isHidden("#wishForm");
      wishClosed1 ? ok("記完想做的事後新增區自動收合") : fail("記完想做的事後沒有收合");
      const wish = await page.evaluate(
        (p) =>
          Object.entries(window.__store[p] || {}).find(([id, w]) => id.startsWith("x~wishes~") && w.text === "測試願望"),
        room("done"),
      );
      if (!wish) fail("想一起做的事沒有存進資料庫");
      else {
        const wid = wish[0].split("~")[2],
          wOf = () => page.evaluate(([p, id]) => window.__store[p][id], [room("done"), wish[0]]);
        const noTick = await page.evaluate(
          (id) => !document.querySelector(`#wishList button.check`) && !!document.querySelector(`[data-todate="${id}"]`),
          wid,
        );
        await page.click(`#wishList [data-cat="${wid}"]`);
        await page.click(`#wishList [data-setcat="eat"][data-wid="${wid}"]`);
        await page.waitForTimeout(300);
        const cat1 = (await wOf()).cat;
        noTick && cat1 === "eat"
          ? ok("想一起做的事：記下來、點圖示分類正常，要排進約會才算做過")
          : fail(`想一起做的事不正常（有排進約會按鈕 ${noTick}，分類 ${cat1}）`);
        // v362：一行一件（誰寫的小頭像、想去的有地圖鈕）、「幫我們挑一件」隨機挑一件還沒排的，直接問要排進哪次約會
        if (await page.isHidden("#wishForm")) await page.click("#wishOpen");
        await page.fill("#wText", "吃鬆餅"); // 還沒分類，看字猜是想吃
        await page.click("#wSave");
        await page.waitForTimeout(400);
        const look = await page.evaluate(() => {
          const row = document.querySelector('#wishList [data-cat="w1"]')?.closest(".wish");
          return {
            map: row?.querySelector(".w-map")?.href.includes("google.com/maps") || false,
            // 想做的也有地圖鈕（做什麼都要一個地方）
            doMap: mapQuery({ text: "一起拼拼圖", cat: "do" }).join() === "拼拼圖,do",
            fab: getComputedStyle(document.getElementById("wPick")).position === "fixed",
            av: !!row?.querySelector(".w-sub .av"),
            // 想吃的也有地圖鈕：「吃鬆餅」搜「鬆餅」
            eat: decodeURIComponent(
              [...document.querySelectorAll("#wishList .wish")]
                .find((r) => r.querySelector(".t b")?.textContent === "吃鬆餅")
                ?.querySelector(".w-map")
                ?.href.split("query=")[1] || "",
            ),
          };
        });
        await page.click("#wPick");
        await page.waitForTimeout(400);
        const picked = await page.evaluate(() => {
          const row = document.querySelector("#wishList .wish.picked");
          return { ok: !!row?.querySelector(".date-choose"), id: row?.querySelector("[data-todate]")?.dataset.todate };
        });
        if (picked.id) await page.click(`#wishList [data-todate="${picked.id}"]`); // 再按一次收起來
        // v372：改字的輸入框放在下面一整行，不會把一行一件的格子擠爛（寒冰截圖：字變成一個字一行）
        await page.click('#wishList [data-cat="w1"]');
        await page.click('#wishList [data-wedit="w1"]');
        await page.waitForTimeout(200);
        const editLay = await page.evaluate(() => {
          const row = document.querySelector('#wishList [data-cat="w1"]').closest(".wish");
          return {
            inExtra: !!row.querySelector(".wish-extra .inline-edit"),
            tW: row.querySelector(".t").getBoundingClientRect().width,
          };
        });
        await page.click("#wishList .inline-edit [data-cancel]");
        editLay.inExtra && editLay.tW > 150
          ? ok("想一起做的事改字時排版不會亂")
          : fail(`改字排版亂了：${JSON.stringify(editLay)}`);
        // v371：往下滑時右下角圓鈕先收起來，停下來再出來
        await page.waitForTimeout(600);
        await page.evaluate(() => scrollTo(0, 0));
        await page.waitForTimeout(100);
        await page.evaluate(() => scrollTo(0, 300));
        await page.waitForTimeout(150);
        const away = await page.evaluate(() => document.documentElement.classList.contains("fab-away"));
        await page.waitForTimeout(900);
        const back = await page.evaluate(() => !document.documentElement.classList.contains("fab-away"));
        away && back
          ? ok("往下滑時右下角圓鈕會收起來，停下來再出來")
          : fail(`圓鈕滑動收起不對（收起 ${away}，回來 ${back}）`);
        // v366：按地圖鈕出去找地方 → 回來那一件下面問「找到地方了嗎？」→ 貼上 Google 地圖分享的文字 → 選約會 → 那一站是「想做的事｜店名」
        const SHARE = "鬆餅屋 Pancake\n台北市大安區某某路 1 號\nhttps://maps.app.goo.gl/abc123";
        await page.evaluate((t) => {
          Object.defineProperty(navigator.clipboard, "readText", { value: async () => t, configurable: true });
          const a = document.querySelector('#wishList [data-wmap="w1"]');
          a.addEventListener("click", (e) => e.preventDefault(), { once: true }); // 測試不要真的開地圖
          a.click();
        }, SHARE);
        await page.waitForTimeout(700);
        const backBar = await page.evaluate(() => !!document.querySelector('#wishList [data-wpaste="w1"]'));
        if (backBar) {
          await page.click('#wishList [data-wpaste="w1"]');
          await page.waitForTimeout(300);
          await page.click(`#wishList .date-choose [data-did="${did}"]`);
          await page.waitForTimeout(400);
        }
        de = await dEntry();
        const w1Stop = (de?.[1].stops || []).find((st) => st.wish === "w1");
        // 整天的路線用店名那段，不是「一起去看日出｜…」整句
        const routeHref = await page.evaluate(
          (c) =>
            decodeURIComponent(
              (document.querySelector(`${c} .date-foot a[href*="maps/dir"]`)?.href || "").replace(/\+/g, " "),
            ),
          card,
        );
        const routeOk = routeHref.includes("鬆餅屋 Pancake") && !routeHref.includes("｜");
        // 行程「貼上」按鈕：點「加一站」展開 → 連結放進地圖連結欄，店名放進店名欄，隨便貼哪一格也會自動拆開，只填店名也能直接加入
        await page.click(`${card} [data-addopen]`);
        await page.click(`${card} [data-pastemap]`);
        await page.waitForTimeout(200);
        const pastedPl = await page.inputValue(`${card} .stop-add [name=place]`);
        const pastedUrl = await page.inputValue(`${card} .stop-add [name=url]`);
        await page.fill(`${card} .stop-add [name=x]`, "");
        await page.fill(`${card} .stop-add [name=place]`, "");
        await page.fill(`${card} .stop-add [name=url]`, "");
        const smartSplit = await page.evaluate((c) => {
          const f = document.querySelector(`${c} .stop-add`);
          applyMapShare(
            "好丘貝果 四四南村\nhttps://maps.app.goo.gl/ZyxWv999",
            f.elements.x,
            f.elements.place,
            f.elements.url,
          );
          return { x: f.elements.x.value, pl: f.elements.place.value, url: f.elements.url.value };
        }, card);
        await page.fill(`${card} .stop-add [name=x]`, "");
        await page.fill(`${card} .stop-add [name=url]`, "");
        await page.fill(`${card} .stop-add [name=place]`, "好丘貝果");
        await page.click(`${card} .stop-add [type=submit]`);
        await page.waitForTimeout(300);
        de = await dEntry();
        const placeOnlyAdded = (de?.[1].stops || []).some((st) => st.text === "好丘貝果" && st.place === "好丘貝果");
        if (placeOnlyAdded) {
          await page.evaluate((id) => {
            const d = store.dates.find((x) => x.id === id);
            if (d) mutateStops(d, (cur) => cur.filter((st) => st.text !== "好丘貝果"));
          }, did);
          await page.waitForTimeout(250);
        }
        smartSplit.pl === "好丘貝果 四四南村" && smartSplit.url === "https://maps.app.goo.gl/ZyxWv999" && placeOnlyAdded
          ? ok("智慧貼上會自動拆店名＋連結，而且只填店名也能直接加入")
          : fail(`智慧貼上／只填店名不對（${JSON.stringify(smartSplit)}，加入=${placeOnlyAdded}）`);
        // v370：第 30 天不另外慶祝（隔天就是滿 1 個月）；滿月那天首頁大字寫「在一起滿 N 個月」
        const sp = await page.evaluate(() => {
          const k = (d) => key(new Date(LOVE_START.getTime() + d * 864e5));
          const was = today;
          today = () => new Date(LOVE_START.getTime() + 30 * 864e5);
          renderAnniv();
          const hero = document.getElementById("anniv").textContent;
          today = was;
          renderAnniv();
          return { d30: specialOf(k(29)), m1: specialOf(k(30))?.text, hero };
        });
        !sp.d30 && sp.m1 === "在一起滿 1 個月" && sp.hero.includes("在一起滿1個月")
          ? ok("第 30 天不慶祝、隔天滿 1 個月才慶祝，首頁寫「在一起滿 1 個月」")
          : fail(`紀念日不對：${JSON.stringify(sp)}`);
        // v369：一站的「編輯」可以寫多行備註，存了會顯示在那一站下面
        await page.click(`${card} .tl li:first-child [data-open]`);
        await page.click(`${card} .tl li:first-child [data-sedit]`);
        await page.fill(`${card} .stop-editor [name=note]`, "訂位 18:30\n記得帶外套");
        await page.fill(`${card} .stop-editor [data-dur="stay"][data-unit="h"]`, "1");
        await page.fill(`${card} .stop-editor [data-dur="stay"][data-unit="m"]`, "30");
        await page.click(`${card} .stop-editor [type=submit]`);
        await page.waitForTimeout(400);
        de = await dEntry();
        const noteSaved = de?.[1].stops?.[0]?.note,
          noteShown = await page.evaluate(
            (c) => document.querySelector(`${c} .tl li:first-child .stop-note`)?.innerText || "",
            card,
          );
        // v371：每一站待多久 → 下一站沒填時間就推出「預計幾點」，約會卡寫幾點到幾點
        const times = await page.evaluate(() => {
          const ss = [{ t: "13:00", stay: 90 }, { stay: 60 }, { t: "" }];
          return {
            tm: stopTimes(ss),
            span: dateSpan([{ t: "13:00", stay: 90 }, { stay: 60 }]),
            spanNoStay: dateSpan([{ t: "14:00", stay: 90 }, { goMin: 25 }]),
            // v372：路上要多久也算進去
            travel: stopTimes([
              { t: "13:00", stay: 60 },
              { goMin: 20, go: "moto" },
            ])[1].t,
            label: legLabel({ go: "moto", goMin: 20 }).replace(/<[^>]+>/g, ""),
          };
        });
        const timesOk =
          times.tm[1].t === "14:30" &&
          times.tm[1].est &&
          times.tm[2].t === "15:30" &&
          times.span === "13:00–15:30" &&
          times.spanNoStay === "14:00–15:55" &&
          times.travel === "14:20" &&
          times.label === "機車 · 20 分";
        noteSaved === "訂位 18:30\n記得帶外套" &&
        noteShown.includes("記得帶外套") &&
        de?.[1].stops?.[0]?.stay === 90 &&
        timesOk
          ? ok("行程一站可以編輯、寫多行備註和待多久；下一站沒填時間會推出預計幾點（含路上要多久）")
          : fail(
              `行程備註／待多久不對（存的 ${JSON.stringify(noteSaved)}，畫面 ${JSON.stringify(noteShown)}，待 ${de?.[1].stops?.[0]?.stay}，時間 ${JSON.stringify(times)}）`,
            );
        backBar &&
        routeOk &&
        w1Stop?.text === "一起去看日出｜鬆餅屋 Pancake https://maps.app.goo.gl/abc123" &&
        pastedPl === "鬆餅屋 Pancake" &&
        pastedUrl === "https://maps.app.goo.gl/abc123"
          ? ok("地圖找到地方回來能一鍵貼上排進約會、整天路線用店名；行程也能貼上地圖連結與店名分欄")
          : fail(
              `地圖貼上不對（回來的提示 ${backBar}，路線 ${routeHref}，那一站 ${w1Stop?.text}，店名 ${pastedPl}，連結 ${pastedUrl}）`,
            );
        look.map && look.doMap && look.fab && look.av && look.eat === "鬆餅" && picked.ok
          ? ok("想一起做的事：一行一件有小頭像、每一件都有地圖鈕，右下角圓鈕「幫我們挑一件」會挑一件並問要排進哪次約會")
          : fail(
              `想一起做的事新排版不對（地圖 ${look.map}，想做地圖 ${look.doMap}，圓鈕 ${look.fab}，頭像 ${look.av}，想吃搜 ${look.eat}，挑一件 ${picked.ok}）`,
            );
        await page.click(`[data-todate="${wid}"]`);
        await page.click(`.date-choose [data-did="${did}"]`);
        await page.waitForTimeout(400);
        de = await dEntry();
        const inDate = (de?.[1].stops || []).some((st) => st.wish === wid);
        await page.click(`${card} [data-memo]`);
        await page.click(`${card} [data-memo]`);
        await page.waitForTimeout(400);
        const w1 = await wOf();
        await page.evaluate((id) => {
          document.getElementById("dateDoneBox").open = true;
          document.querySelector(`.date-card.done[data-did="${id}"] [data-undo]`).click();
        }, did);
        await page.waitForTimeout(400);
        const w2 = await wOf();
        inDate && w1.done && w1.doneDate === tdK && !w2.done
          ? ok("排進約會的想做的事：變成回憶時自動完成，按「還沒結束」改回來")
          : fail(`排進約會的想做的事不對（排進去 ${inDate}，完成 ${w1.done}/${w1.doneDate}，改回 ${!w2.done}）`);
        await page.evaluate((id) => {
          document.querySelector(`#wishList [data-cat="${id}"]`).click(); // 刪除在點分類圖示打開的那一排
        }, wid);
        await page.evaluate((id) => {
          const b = document.querySelector(`.wish .cat-pick .del[data-id="${id}"]`);
          b.click();
          b.click();
        }, wid);
        await page.waitForTimeout(300);
        const wt = !!(await wOf()).trashed;
        await page.click("#toast .toast-act");
        await page.waitForTimeout(400);
        const wb = !(await wOf()).trashed;
        wt && wb ? ok("想做的事刪除後能復原") : fail(`想做的事刪除／復原不正常（刪除 ${wt}，復原 ${wb}）`);
      }
    }

    await go(page, "calendar");
    const cell = await page
      .$eval("#calGrid button.today", (b) => ({ cls: b.className, h: b.clientHeight, sh: b.scrollHeight }))
      .catch(() => null);
    if (!cell) fail("月曆找不到今天的格子");
    else if (cell.sh > cell.h + 2) fail("月曆今天的格子內容超出格子");
    else ok("月曆今天的格子正常");
    // 月曆點中間年月快速跳月份
    const calSelOk = await page.evaluate(() => {
      const sel = document.getElementById("calMonthSel");
      if (!sel || sel.options.length < 2) return false;
      const prev = sel.value,
        nextVal = sel.options[0].value !== prev ? sel.options[0].value : sel.options[1].value;
      sel.value = nextVal;
      sel.dispatchEvent(new Event("change"));
      const changed = document.getElementById("calTitle").textContent.includes(String(Number(nextVal.slice(5))));
      sel.value = prev;
      sel.dispatchEvent(new Event("change"));
      return changed;
    });
    calSelOk ? ok("月曆點年月可快速跳月份") : fail("月曆快速跳月份沒生效");

    await go(page, "memories");
    // 時光膠囊
    const capD = new Date();
    capD.setDate(capD.getDate() + 30);
    const capK = keyOf(capD);
    // 時光膠囊在今天頁的「時光膠囊」按鈕，按了在畫面中間跳出來
    await page.evaluate(() => openCapsule());
    await page.waitForTimeout(300);
    const capClosed0 = await page.isHidden("#capForm");
    capClosed0 ? ok("時光膠囊「寫一封」預設收合，一打開先看到倒數與信件") : fail("時光膠囊寫信表單一開始沒有收合");
    await page.click("#capOpen");
    await page.fill("#capText", "給未來的信");
    await page.fill("#capDate", capK);
    await page.click("#capSave");
    await page.waitForTimeout(400);
    const capClosed1 = await page.isHidden("#capForm");
    capClosed1 ? ok("時光膠囊封存完自動收起來") : fail("時光膠囊封存後沒有收起來");
    const capOk = await page.evaluate(
      ([p, d]) =>
        Object.entries(window.__store[p] || {}).some(
          ([id, v]) => id.startsWith("x~capsules~") && v.text === "給未來的信" && v.openDate === d,
        ),
      [room("done"), capK],
    );
    capOk ? ok("時光膠囊封存正常") : fail("時光膠囊沒有存進資料庫");
    const capBarOk = await page.locator("#capList .cap-bar > i").count();
    capBarOk ? ok("封存中膠囊有顯示倒數進度條") : fail("封存中膠囊沒有顯示倒數進度條");
    await page.evaluate(() => closePop());
    await page.waitForTimeout(300);

    const svgBox = await (await page.$(".chart svg")).boundingBox();
    await page.tap(".chart svg", { position: { x: svgBox.width * 0.6, y: svgBox.height / 2 } });
    await page.waitForTimeout(200);
    const tipShown = await page.$eval(".chart .tip", (t) => !t.hidden && /幸福指數 \d/.test(t.textContent));
    if (!tipShown) fail("點幸福指數曲線沒有顯示分數");
    else {
      await page.tap(".chart .tip");
      await page.waitForTimeout(400);
      // 「看那天」不跳到月曆，直接在畫面中間跳出那一天的紀錄
      (await page.evaluate(
        () => !document.getElementById("dayPop").hidden && !!document.getElementById("dayPopT").textContent,
      ))
        ? ok("點幸福指數會顯示分數，再點會在畫面中間跳出那一天")
        : fail("點幸福指數的提示沒有跳出那一天");
      await page.evaluate(() => closePop());
      await page.waitForTimeout(300);
    }

    await go(page, "tools");
    // 設定頁最下面的版本號點一下能展開看這版改了什麼
    await page.click("#appVer .ver-btn");
    await page.waitForTimeout(300);
    const verNote = await page
      .$eval("#appVer .ver-note", (el) => (el.hidden ? "" : el.textContent.trim()))
      .catch(() => "");
    /^v\d+：.+/.test(verNote) ? ok("設定頁點版本號可展開新版說明") : fail(`設定頁點版本號沒顯示說明（${verNote}）`);
    await page.click("#appVer .ver-btn");
    await page.evaluate(() => (document.getElementById("bkBox").open = true));
    await page.waitForTimeout(300);
    const month = keyOf(new Date(Date.now() - 864e5)).slice(0, 7);
    await page.selectOption("#zipMonth", month);
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#zipGo")]);
    const buf = readFileSync(await dl.path());
    const files = buf.toString("latin1").split("PK\x01\x02").length - 1;
    buf.readUInt32LE(0) === 0x04034b50 && files > 0 ? ok(`照片壓縮檔正常（${files} 張）`) : fail("照片壓縮檔格式不對");
    // 回憶冊：在網站裡打開（月和整年），列印時只印回憶冊
    await page.click("#bookGo");
    await page.waitForSelector("#bookPop.show");
    const bookH1 = await page.frameLocator("#bookFrame").locator("h1").textContent();
    await page.evaluate(() => closePop("bookPop"));
    await page.waitForTimeout(400);
    await page.selectOption("#zipMonth", month.slice(0, 4));
    await page.click("#bookGo");
    await page.waitForSelector("#bookPop.show");
    const yearH1 = await page.frameLocator("#bookFrame").locator("h1").textContent();
    await page.evaluate(() => (window.print = () => (window.__printed = 1)));
    await page.click("#bookPdf");
    await page.waitForFunction(() => window.__printed);
    await page.emulateMedia({ media: "print" });
    const onlyBook = await page.evaluate(() =>
      [...document.body.children].every(
        (e) => (e.id === "printBook") === (getComputedStyle(e).display !== "none") || e.tagName === "SCRIPT",
      ),
    );
    await page.emulateMedia({ media: "screen" });
    await page.evaluate(() => closePop("bookPop"));
    bookH1.includes("月回憶冊") && yearH1.includes("年度回憶冊") && onlyBook
      ? ok("回憶冊在網站裡打得開（單月、整年），存 PDF 只印回憶冊")
      : fail(`回憶冊不對：${bookH1}／${yearH1}／只印回憶冊 ${onlyBook}`);

    if (errors.length) fail("操作過程有程式錯誤：" + errors.join(" | "));
    await ctx.close();
  }
}
