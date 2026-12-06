// 瀏覽器測試：用假的 Firebase（fake-firebase.js）在模擬手機上把網站跑一遍。
// 不會連到真的資料庫。每次推送 GitHub 會自動跑（.github/workflows/check.yml）。
// 本機執行：npm i playwright && npx playwright install chromium && node tools/test/browser-test.mjs
// 用 iPhone 的瀏覽器核心跑：npx playwright install webkit && BROWSER=webkit node tools/test/browser-test.mjs
import { ROOT, ROOM, JPG, SECTIONS, BASE, ENGINE, browser, server, pad, keyOf, phone, go } from "./harness.mjs";
import { readFileSync, existsSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

let failed = 0;
const ok = (msg) => console.log("✅ " + msg);
const fail = (msg) => {
  failed++;
  console.log("❌ " + msg);
};

// 看得到的東西有沒有超出螢幕右邊（被切掉或可以左右滑）。不看 body.scrollWidth：
// WebKit 會把已經被 overflow-x:clip 切掉的部分、甚至動畫中的舊寬度算進去，數字不準。
// 本來就可以左右滑的照片列（overflow-x 不是 visible 的容器）裡面的東西不算。
const PAST_RIGHT = `(() => {
  const out = [];
  if (document.documentElement.scrollWidth > innerWidth + 1)
    out.push("整頁可以左右滑 " + (document.documentElement.scrollWidth - innerWidth) + "px");
  const inStrip = (e) => {
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement)
      if (getComputedStyle(p).overflowX !== "visible") return true;
    return false;
  };
  const name = (e) => { const c = e.closest("[id]"); return (c ? "#" + c.id + " " : "") + e.tagName.toLowerCase(); };
  for (const e of document.querySelectorAll(".wrap>section.current *")) {
    if (!e.getClientRects().length || getComputedStyle(e).visibility === "hidden" || inStrip(e)) continue;
    const q = e.getBoundingClientRect();
    let right = q.width > 0 ? q.right : 0;
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      const rg = document.createRange();
      rg.selectNodeContents(e);
      right = Math.max(right, rg.getBoundingClientRect().right);
    }
    if (right > innerWidth + 1) out.push(name(e) + " 超出螢幕 " + Math.round(right - innerWidth) + "px「" + e.textContent.trim().slice(0, 12) + "」");
  }
  return [...new Set(out)].slice(0, 4);
})()`;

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

// 3. 今天的照片切換、對方新東西提醒、寫完日記的回饋、開場動畫一天一次、打開網站不亂跳
{
  const today = keyOf(new Date()),
    tmr = keyOf(new Date(Date.now() + 864e5)),
    now = new Date().toISOString();
  const extra = (s) => {
    const R = `rooms/${ROOM}/`;
    s[R + "photos"][`${today}_夏夏`] = { date: today, by: "夏夏", th: JPG, cap: "", at: now };
    s[R + "photos"][`${today}_寒冰`] = { date: today, by: "寒冰", th: JPG, cap: "", at: now };
    s[R + "photos"][`${today}_寒冰_b`] = { date: today, by: "寒冰", th: JPG, cap: "", at: now };
    s[R + "diary"][`dT夏夏`] = { date: today, by: "夏夏", mood: "想你", say: "", at: now };
    // 多放兩則提醒（到期膠囊＋明天約定），測超過 2 則自動收合
    s[R + "done"]["x~capsules~cDue"] = { text: "到期囉", openDate: today, by: "夏夏", at: now };
    s[R + "done"]["x~wishes~wPlan"] = {
      text: "明天去約會",
      cat: "go",
      done: false,
      doneDate: "",
      plan: tmr,
      by: "寒冰",
      at: now,
    };
    return s;
  };
  const { ctx, page, errors } = await phone({ extra, keepSplash: true });
  // 第一次打開有開場動畫，同一天再打開就直接進去
  await page.goto(BASE + "#today");
  await page.waitForTimeout(300);
  const splash1 = await page.evaluate(() => !document.getElementById("splash").hidden);
  await page.waitForTimeout(1500);
  const jumps = [];
  await page.exposeFunction("__jump", (y) => jumps.push(y));
  await page.addInitScript(() => addEventListener("scroll", () => window.__jump && window.__jump(Math.round(scrollY))));
  // 像平常一樣重新打開（不是重新整理：重新整理時瀏覽器會沿用原本的捲動位置，測不出來）
  await page.goto("about:blank");
  await page.goto(BASE + "#today");
  await page.waitForTimeout(1500);
  const splash2 = await page.evaluate(() => !document.getElementById("splash").hidden);
  splash1 && !splash2 ? ok("開場動畫一天只播一次") : fail(`開場動畫不對（第一次 ${splash1}，再打開 ${splash2}）`);
  jumps.filter((y) => y > 5).length
    ? fail("用 #today 打開時畫面會自己往下跳：" + jumps.join(","))
    : ok("用 #today 打開時畫面不會亂跳");

  // 超過 2 則提醒自動收合，點一下全部展開、再點收起
  const noticeState = () =>
    page.evaluate(() => ({
      shown: document.querySelectorAll("#notices > .away:not([hidden]):not(.folded)").length,
      folded: document.querySelectorAll("#notices > .away.folded").length,
      btnHidden: document.getElementById("noticesMore").hidden,
      btnText: document.getElementById("noticesMore").textContent,
    }));
  const ns1 = await noticeState();
  // 等按鈕的字真的換了再看（iPhone 的 WebKit 比較慢，固定等 150ms 會看到上一步的樣子）
  const tapMore = async () => {
    const before = await page.textContent("#noticesMore");
    await page.click("#noticesMore");
    await page
      .waitForFunction((t) => document.getElementById("noticesMore").textContent !== t, before, { timeout: 3000 })
      .catch(() => {});
    await page.waitForTimeout(100);
  };
  await tapMore();
  const ns2 = await noticeState();
  await tapMore();
  const ns3 = await noticeState();
  ns1.shown === 2 &&
  ns1.folded >= 1 &&
  !ns1.btnHidden &&
  ns2.folded === 0 &&
  ns2.shown >= 3 &&
  ns3.shown === 2 &&
  ns3.folded >= 1
    ? ok("今天頁提醒超過 2 則自動收合，點一下可展開與收起")
    : fail(`提醒收合不正常（初始 ${JSON.stringify(ns1)}，展開 ${JSON.stringify(ns2)}，收起 ${JSON.stringify(ns3)}）`);

  // 今天頁提醒夏夏的新日記和照片，按「去看看」到日記頁、看過就不再提醒
  const nudge = () =>
    page.evaluate(() =>
      document.getElementById("newNudge").hidden ? "" : document.getElementById("newNudge").textContent,
    );
  const n1 = await nudge();
  await page.click("#newNudge a");
  await page.waitForTimeout(500);
  const there = await page.evaluate(() => document.querySelector(".wrap>section.current").id);
  await go(page, "today");
  const n2 = await nudge();
  /寫了日記/.test(n1) && /照片/.test(n1) && there === "quests" && !n2
    ? ok("今天頁會提醒對方的新日記和照片，看過就消失")
    : fail(`對方新東西提醒不對（提醒「${n1}」，去了 ${there}，回來還有「${n2}」）`);

  // 今天的照片：預設看對方，點「我」馬上換、照片不用重畫，小圓點數量對
  await go(page, "quests");
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    window.__r = 0;
    const f = window.renderTodayPhotos;
    window.renderTodayPhotos = function () {
      window.__r++;
      return f.apply(this, arguments);
    };
  });
  const showing = () => page.$eval("#todayPhotos", (b) => b.dataset.showing);
  const s0 = await showing();
  const imgBefore = await page.$('#todayPhotos .ph-big[data-pane="mine"] img');
  await page.tap('#todayPhotos [data-who="mine"]');
  await page.waitForTimeout(100);
  const s1 = await showing();
  const same = await page.evaluate(
    (old) => document.querySelector('#todayPhotos .ph-big[data-pane="mine"] img') === old,
    imgBefore,
  );
  const dots = await page.$$eval('#todayPhotos .ph-dots[data-pane="mine"] i', (a) => a.length);
  const pill = await page.$eval("#todayPhotos .ph-who", (e) => e.style.getPropertyValue("--i"));
  const redraws = await page.evaluate(() => window.__r);
  s0 === "other" && s1 === "mine" && same && !redraws && dots === 2 && pill === "1"
    ? ok("今天的照片：預設看對方，點「我」馬上換（不重畫），小圓點和膠囊位置正確")
    : fail(`今天的照片切換不對（一開始 ${s0}，點了 ${s1}，沒重畫 ${same && !redraws}，圓點 ${dots}，膠囊 ${pill}）`);
  await page.tap('#todayPhotos [data-who="other"]');
  await page.waitForTimeout(100);

  // 寫完日記：卡片彈一下、提示看對方寫了沒
  await page.fill("#dMood", "測試回饋");
  await page.click("#dSave");
  await page
    .waitForFunction(() => document.querySelector("#diaryToday article.just-in"), null, { timeout: 1000 })
    .catch(() => {});
  const fb = await page.evaluate(() => ({
    toast: document.getElementById("toast")?.textContent || "",
    card: !!document.querySelector("#diaryToday article.just-in"),
  }));
  /你們兩個都寫了/.test(fb.toast) && fb.card
    ? ok("寫完日記有彈一下的動畫和提示")
    : fail(`寫完日記的回饋不對（提示「${fb.toast}」，動畫 ${fb.card}）`);

  // 左右滑換頁：頁面跟著手指走，放開換到下一頁（不支援模擬觸控的瀏覽器就略過）
  await go(page, "today");
  const swiped = await page.evaluate(async () => {
    try {
      const el = document.querySelector("#today .hud") || document.querySelector("#today");
      const mk = (type, x) =>
        new TouchEvent(type, {
          bubbles: true,
          cancelable: true,
          touches: type === "touchend" ? [] : [new Touch({ identifier: 1, target: el, clientX: x, clientY: 300 })],
          changedTouches: [new Touch({ identifier: 1, target: el, clientX: x, clientY: 300 })],
        });
      el.dispatchEvent(mk("touchstart", 320));
      let mid = "";
      for (let i = 1; i <= 10; i++) {
        el.dispatchEvent(mk("touchmove", 320 - i * 22));
        if (i === 6) mid = document.querySelector("#today").style.transform;
      }
      el.dispatchEvent(mk("touchend", 100));
      await new Promise((r) => setTimeout(r, 600));
      return { mid, now: document.querySelector(".wrap>section.current").id };
    } catch (e) {
      return { skip: String(e) };
    }
  });
  if (swiped.skip) ok("（這個瀏覽器不能模擬觸控，略過左右滑測試）");
  else {
    /translate3d\(-/.test(swiped.mid) && swiped.now === "quests"
      ? ok("左右滑換頁：頁面跟著手指走，放開換到下一頁")
      : fail(`左右滑換頁不對（滑到一半 ${swiped.mid}，放開後在 ${swiped.now}）`);
    // 從螢幕最左邊緣（< 24px）往右滑要讓給系統手勢，不觸發換頁
    const edgeStayed = await page.evaluate(async () => {
      const el = document.querySelector("#quests");
      const mk = (type, x) =>
        new TouchEvent(type, {
          bubbles: true,
          cancelable: true,
          touches: type === "touchend" ? [] : [new Touch({ identifier: 2, target: el, clientX: x, clientY: 300 })],
          changedTouches: [new Touch({ identifier: 2, target: el, clientX: x, clientY: 300 })],
        });
      el.dispatchEvent(mk("touchstart", 10));
      for (let i = 1; i <= 8; i++) el.dispatchEvent(mk("touchmove", 10 + i * 25));
      el.dispatchEvent(mk("touchend", 210));
      await new Promise((r) => setTimeout(r, 400));
      return document.querySelector(".wrap>section.current").id;
    });
    edgeStayed === "quests"
      ? ok("螢幕最邊緣滑動不搶系統手勢（不誤換頁）")
      : fail(`螢幕最邊緣滑動誤換頁到了 ${edgeStayed}`);
  }

  if (errors.length) fail("操作過程有程式錯誤：" + errors.join(" | "));
  await ctx.close();
}

// 4. 照片原圖存到 Google 雲端（用假的 Google Apps Script，不會碰到真的雲端硬碟）
{
  const GAS = "https://script.google.com/macros/s/AKfyTEST/exec",
    HASH = createHash("sha256").update(ROOM).digest("hex"),
    drive = {};
  let down = false;
  const { ctx, page, errors } = await phone();
  const warns = [];
  page.on("console", (m) => m.type() === "warning" && warns.push(m.text()));
  await ctx.route(/script\.google\.com/, (r) => {
    const d = JSON.parse(r.request().postData() || "{}");
    if (down) return r.fulfill({ status: 500, body: "busy" });
    let out = { ok: false, error: "key" };
    if (d.k === HASH) {
      if (d.a === "ping") out = { ok: true };
      else if (d.a === "put") {
        const fid = "F" + Object.keys(drive).length;
        drive[fid] = d;
        out = { ok: true, fid };
      } else if (d.a === "get")
        out = drive[d.fid]
          ? { ok: true, mime: drive[d.fid].mime, name: drive[d.fid].name, data: drive[d.fid].data }
          : { ok: false };
    }
    r.fulfill({ contentType: "application/json", body: JSON.stringify(out) });
  });
  await page.goto(BASE + "#tools");
  await page.waitForTimeout(1200);
  await page.evaluate(() => (document.getElementById("origBox").open = true));
  await page.fill("#origUrlIn", GAS);
  await page.click("#origSave");
  await page.waitForTimeout(600);
  const saved = /連上了/.test(await page.textContent("#origMsg"));
  // 做一張 2400×1800 的照片當原圖上傳
  const big = Buffer.from(
    await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 2400;
      c.height = 1800;
      const x = c.getContext("2d");
      for (let i = 0; i < 3000; i++) {
        x.fillStyle = `hsl(${i % 360},80%,50%)`;
        x.fillRect((i * 37) % 2400, (i * 91) % 1800, 40, 40);
      }
      return c.toDataURL("image/jpeg", 0.97).split(",")[1];
    }),
    "base64",
  );
  await go(page, "quests");
  const [fc] = await Promise.all([page.waitForEvent("filechooser"), page.click("#todayPhotos [data-up]:visible")]);
  await fc.setFiles({ name: "IMG_1.jpg", mimeType: "image/jpeg", buffer: big });
  for (let t = 0; t < 80 && !Object.keys(drive).length; t++) await page.waitForTimeout(100); // 等原圖在背景傳完
  const same = Object.values(drive).some((d) => Buffer.from(d.data, "base64").equals(big));
  await page.click('.ph-big[data-pane="mine"] [data-open]');
  await page.waitForTimeout(500);
  const [dl] = await Promise.all([
    page.waitForEvent("download", { timeout: 8000 }).catch(() => null),
    page.click("#lbSave"),
  ]);
  const gotOrig = !!dl && readFileSync(await dl.path()).equals(big);
  // Google 那邊掛掉時，下載改用網站上壓小的版本（先清掉剛剛記住的照片檔和存在手機裡的原圖，不然會直接用上一次抓到的原圖）
  down = true;
  await page.evaluate(async () => {
    photoFiles.clear();
    await caches.delete(ORIG_KEEP); // 也清掉存在手機裡的原圖
  });
  const [dl2] = await Promise.all([
    page.waitForEvent("download", { timeout: 8000 }).catch(() => null),
    page.click("#lbSave"),
  ]);
  const fallback = !!dl2 && readFileSync(await dl2.path()).length < big.length;
  saved && same && gotOrig && fallback
    ? ok("照片原圖：設定、原圖上傳到雲端、下載拿到原圖，雲端掛掉時改用壓小的版本")
    : fail(
        `照片原圖不對（設定 ${saved}，上傳一樣 ${same}，下載原圖 ${gotOrig}，備援 ${fallback}）${warns.join(" | ")}`,
      );
  if (errors.length) fail("操作過程有程式錯誤：" + errors.join(" | "));
  await ctx.close();
}

// 5. 用真實大小的照片和很長的字把每一頁看一遍：照片不能糊、字不能跑出框、整頁不能被撐寬
//    （之前的假照片縮圖和大圖都是同一張小圖，所以「今天的照片」大格用了縮圖變糊卻沒被抓到）
{
  const b64 = (f) => "data:image/jpeg;base64," + readFileSync(join(ROOT, "tools/test/fixtures", f)).toString("base64");
  const TH = b64("th.jpg"), // 420 寬，跟網站存的縮圖一樣
    PIC = b64("pic.jpg"); // 1280 寬，跟網站存的大圖一樣
  const URL_LONG = "https://www.instagram.com/p/C0abcdefghijklmnopqrstuvwxyz1234567890/?igsh=abcdefghijklmnop";
  const real = (s) => {
    const R = `rooms/${ROOM}/`,
      now = new Date();
    for (const [id, v] of Object.entries(s[R + "photos"])) v.th = TH;
    for (const [id, v] of Object.entries(s[R + "pics"])) v.img = PIC;
    const today = keyOf(now);
    for (const by of ["寒冰", "夏夏"]) {
      s[R + "photos"][`${today}_${by}`] = { date: today, by, th: TH, cap: URL_LONG, at: now.toISOString() };
      s[R + "pics"][`${today}_${by}`] = { img: PIC, date: today, by };
    }
    const d1 = Object.values(s[R + "diary"]);
    d1[0].say = "這個給你看 " + URL_LONG;
    d1[1].funny = "哈".repeat(80);
    d1[2].mood = "😂".repeat(40);
    // 行程裡有很長的網址（約會當天：上面還有「下一站」），也不能把畫面撐寬
    s[R + "done"]["x~dates~dLong"] = {
      date: today,
      title: "長網址約會",
      stops: [
        { id: "l1", t: "10:00", text: "一起去這間店" + URL_LONG },
        { id: "l2", t: "", text: "第二站" + URL_LONG, go: "moto" },
      ],
      done: false,
      by: "寒冰",
      at: now.toISOString(),
    };
    return s;
  };
  for (const [theme, width] of [
    ["dark", 412],
    ["light", 360],
  ]) {
    // 跟現在的手機一樣是 3 倍密度螢幕，才看得出照片糊不糊
    const { ctx, page, errors } = await phone({ theme, width, scale: 3, extra: real });
    await page.goto(BASE + "#today");
    await page.waitForTimeout(1500);
    const bad = [];
    for (const sec of SECTIONS) {
      await go(page, sec);
      await page.evaluate(() => {
        const s = document.querySelector(".wrap>section.current");
        s.querySelectorAll("details").forEach((d) => (d.open = true));
        document.querySelectorAll("img[loading=lazy]").forEach((i) => (i.loading = "eager"));
      });
      await page.waitForTimeout(1200);
      const found = await page.evaluate(async () => {
        const out = [],
          DPR = devicePixelRatio,
          sec = document.querySelector(".wrap>section.current"),
          vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden",
          name = (e) => {
            const c = e.closest("[id]");
            return (c ? "#" + c.id + " " : "") + e.tagName.toLowerCase();
          };
        // 照片清楚度：圖的像素至少要有「顯示大小 × 螢幕密度」的 60%
        for (const im of sec.querySelectorAll("img")) {
          if (!vis(im) || !im.naturalWidth) continue;
          const r = im.getBoundingClientRect();
          if (r.width < 40) continue;
          const fit = getComputedStyle(im).objectFit,
            sc =
              fit === "contain"
                ? Math.min(r.width / im.naturalWidth, r.height / im.naturalHeight)
                : fit === "cover"
                  ? Math.max(r.width / im.naturalWidth, r.height / im.naturalHeight)
                  : r.width / im.naturalWidth,
            q = 1 / (sc * DPR);
          if (q < 0.6) out.push(`${name(im)} 照片糊（${Math.round(r.width)}px 寬只給 ${im.naturalWidth}px 的圖）`);
        }
        // 字跑出自己的框（卡片沒有裁切，字溢到旁邊）
        for (const e of sec.querySelectorAll("*")) {
          if (!vis(e) || /hidden|clip|auto|scroll/.test(getComputedStyle(e).overflowX)) continue;
          if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 3)) continue;
          const rg = document.createRange();
          rg.selectNodeContents(e);
          const tr = rg.getBoundingClientRect(),
            er = e.getBoundingClientRect();
          if (er.width > 0 && tr.right > er.right + 3)
            out.push(`${name(e)} 字跑出框「${e.textContent.trim().slice(0, 12)}」`);
        }
        // 三欄縮圖裡的名字標籤不能超出縮圖邊界或被切掉（例如名字加說明圖示爆框）
        for (const nm of sec.querySelectorAll(".wall-grid button .nm")) {
          if (!vis(nm)) continue;
          const br = nm.closest("button").getBoundingClientRect(),
            nr = nm.getBoundingClientRect();
          if (nr.right > br.right - 1 || nm.scrollWidth > nm.clientWidth + 1)
            out.push(`縮圖標籤超出框「${nm.textContent.trim().slice(0, 12)}」`);
        }
        return [...new Set(out)].slice(0, 4);
      });
      found.push(...(await page.evaluate(PAST_RIGHT)));
      if (found.length) bad.push(`${sec}：${found.join("、")}`);
    }
    // 點開大圖也要清楚
    await go(page, "today");
    await page.evaluate(() => document.querySelector("#todayPhotos [data-open]")?.click());
    await page.waitForTimeout(1500);
    const lb = await page.evaluate(() => {
      const im = document.getElementById("lbImg");
      if (!im || document.getElementById("lightbox").hidden || !im.naturalWidth) return "大圖沒打開";
      const r = im.getBoundingClientRect(),
        q = 1 / (Math.min(r.width / im.naturalWidth, r.height / im.naturalHeight) * devicePixelRatio);
      return q < 0.6 ? `大圖糊（${Math.round(r.width)}px 寬只給 ${im.naturalWidth}px 的圖）` : "";
    });
    if (lb) bad.push(lb);
    const tag = `${theme === "dark" ? "深色" : "淺色"} ${width}px`;
    if (errors.length) fail(`真實資料 ${tag} 有程式錯誤：${errors.join(" | ")}`);
    else if (bad.length) fail(`真實資料 ${tag}：${bad.join("；")}`);
    else ok(`真實資料 ${tag}：照片都清楚、長網址和長字都有換行、每一頁都沒有被撐寬`);
    await ctx.close();
  }
}

// 11. 照片牆最近 30 張有刪除時「看更早的照片」不消失、今天第 1 張照片刪除重傳不殘留舊圖
{
  const { ctx, page, errors } = await phone({
    extra: (sd) => {
      const phs = sd[`rooms/${ROOM}/photos`];
      const firstId = Object.keys(phs)[0];
      phs[firstId].trashed = { at: new Date().toISOString(), by: "寒冰" };
      const tk = keyOf(new Date());
      phs[`${tk}_寒冰`] = { date: tk, by: "寒冰", th: JPG, cap: "舊圖", at: "2026-11-29T00:00:00.000Z" };
      sd[`rooms/${ROOM}/pics`][`${tk}_寒冰`] = { img: JPG, date: tk, by: "寒冰" };
      return sd;
    },
  });
  await page.goto(BASE + "#photos");
  await page.waitForTimeout(1200);
  const moreVisible = await page.evaluate(() => !document.getElementById("wallMore").hidden);
  moreVisible
    ? ok("照片牆最近 30 張有刪除時，「看更早的照片」按鈕仍正常顯示")
    : fail("照片牆有刪除時「看更早的照片」按鈕消失了");

  // v362：照片輪播要從最早的開始播，按下去會先把雲端更早的照片全部讀完
  await page.click("#phPlay");
  await page
    .waitForFunction(() => !document.getElementById("slideshow").hidden, null, { timeout: 15000 })
    .catch(() => {});
  const play = await page.evaluate(() => ({
    open: !document.getElementById("slideshow").hidden,
    allLoaded: document.getElementById("wallMore").hidden,
  }));
  play.open && play.allLoaded
    ? ok("照片輪播會先讀完全部照片再從最早的開始播")
    : fail(`照片輪播沒有讀完全部照片（${JSON.stringify(play)}）`);
  await page.click("#showClose");
  await page.waitForTimeout(300);

  await go(page, "quests");
  await page.click('#todayPhotos [data-who="mine"]');
  await page.waitForTimeout(500);
  // 模擬刪除今天第 1 張照片後重傳新圖（不同 pics 內容）
  const JPG2 =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  const updated = await page.evaluate(
    async ([r, tk, img2]) => {
      const id = `${tk}_寒冰`;
      await window.firebase.firestore().collection("rooms").doc(r).collection("pics").doc(id).set({
        img: img2,
        date: tk,
        by: "寒冰",
      });
      await window.firebase.firestore().collection("rooms").doc(r).collection("photos").doc(id).set({
        date: tk,
        by: "寒冰",
        th: img2,
        cap: "新圖",
        at: "2026-11-29T01:00:00.000Z",
      });
      await new Promise((res) => setTimeout(res, 400));
      const src = document.querySelector(`#todayPhotos .ph-big[data-pane="mine"] [data-open="${id}"] img`)?.src || "";
      return src === img2;
    },
    [ROOM, keyOf(new Date()), JPG2],
  );
  if (errors.length) fail("照片快取與分頁測試有程式錯誤：" + errors.join(" | "));
  else updated ? ok("今天第 1 張照片更新後會立刻顯示新圖（不殘留舊快取）") : fail("今天第 1 張照片更新後仍顯示舊圖");
  await ctx.close();
}

// 12. 電腦用滑鼠點分段切換鈕（深淺色、幸福指數的時間長短）要有反應
//    （之前一按下就抓住滑鼠準備拖曳，放開時的點擊算在整排切換列上，按鈕收不到，電腦上點了沒反應）
{
  const { ctx, page, errors } = await phone({ desktop: true });
  await page.goto(`${BASE}#tools`);
  await page.waitForTimeout(1500);
  await page.evaluate(() => (document.getElementById("prefs").open = true));
  await page.click('#segTheme [data-v="dark"]');
  await page.waitForTimeout(300);
  const theme = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.evaluate(() => (location.hash = "memories"));
  await page.waitForTimeout(600);
  await page.click('#hRange [data-v="7"]');
  await page.waitForTimeout(300);
  const range = await page.evaluate(() => document.querySelector('#hRange [data-v="7"]').getAttribute("aria-pressed"));
  if (errors.length) fail("電腦滑鼠測試有程式錯誤：" + errors.join(" | "));
  else
    theme === "dark" && range === "true"
      ? ok("電腦用滑鼠點分段切換鈕有反應")
      : fail(`電腦用滑鼠點分段切換鈕沒反應（主題 ${theme}、7 天 ${range}）`);
  await ctx.close();
}

// 13. v333 新功能：珍藏日記與照片、時光膠囊附照片、小角色即時狀態、約會日互動
{
  const today = keyOf(new Date()),
    tmr = keyOf(new Date(Date.now() + 864e5)),
    now = new Date().toISOString();
  const extra = (s) => {
    const R = `rooms/${ROOM}/`;
    // 今天的約會（測約會日互動）
    s[R + "done"]["x~dates~dToday"] = {
      date: today,
      title: "一起去咖啡廳",
      stops: [{ id: "s1", t: "14:00", text: "喝拿鐵" }],
      done: false,
      by: "寒冰",
      at: now,
    };
    // 一顆還沒到期但附照片的膠囊（確認照片不會漏到照片牆）＋一顆已到期附照片的膠囊
    s[R + "done"]["x~capsules~cSealPh"] = { text: "還沒到期的秘密", openDate: tmr, by: "夏夏", at: now, hasPh: 1 };
    s[R + "photos"]["cap_seal_1"] = { date: today, by: "夏夏", th: JPG, cap: "", at: now, entry: "cap_cSealPh" };
    s[R + "done"]["x~capsules~cOpenPh"] = { text: "打開看照片", openDate: today, by: "夏夏", at: now, hasPh: 1 };
    s[R + "photos"]["cap_open_1"] = { date: today, by: "夏夏", th: JPG, cap: "", at: now, entry: "cap_cOpenPh" };
    s[R + "pics"]["cap_open_1"] = { img: JPG, date: today, by: "夏夏" };
    return s;
  };
  const { ctx, page, errors } = await phone({ extra });
  await page.goto(BASE + "#today");
  await page.waitForTimeout(1500);
  // 約會日互動
  const hasDatePals = await page.evaluate(() => !!document.querySelector("#dateToday .date-pals"));
  if (hasDatePals) await page.tap("#dateToday .date-pals");
  const hopped = await page.evaluate(() => !!document.querySelector("#dateToday .date-pals.hop"));
  hasDatePals && hopped ? ok("約會日小角色互動正常") : fail("約會日小角色互動沒出現或點擊沒反應");

  // 小角色即時狀態
  await page.tap("[data-stpick]");
  await page.waitForSelector("#statePop.show");
  await page.tap('#stGrid [data-stopt="eat"]');
  await page.waitForTimeout(300);
  const stShown = await page.evaluate(() => document.querySelector("[data-stpick]")?.textContent?.trim() === "吃好料");
  stShown ? ok("小角色即時狀態切換與顯示正常") : fail("小角色即時狀態沒有更新");

  // 珍藏日記與篩選
  await go(page, "calendar");
  await page.evaluate(() => {
    const dm = document.getElementById("diaryMore");
    dm.open = true;
    const m = dm.querySelector("#entries details.month");
    if (m) m.open = true;
  });
  await page.waitForTimeout(300);
  await page.locator("#entries .fav-btn").first().tap();
  await page.waitForTimeout(250);
  await page.tap('#filter [data-w="fav"]');
  await page.waitForTimeout(250);
  const favDiaryN = await page.evaluate(() => document.querySelectorAll("#entries article.entry").length);
  favDiaryN === 1 ? ok("珍藏日記與篩選正常") : fail(`珍藏日記篩選筆數不對（${favDiaryN}）`);

  // 照片牆：未到期膠囊照片不應出現；珍藏照片與篩選正常
  await go(page, "photos");
  await page.waitForTimeout(300);
  const leaked = await page.evaluate(() => !!document.querySelector('#wall [data-open="cap_seal_1"]'));
  await page.tap("#wall [data-open]");
  await page.waitForSelector("#lightbox:not([hidden])");
  await page.tap("#lbFav");
  await page.waitForTimeout(250);
  await page.tap("#lbClose");
  await page.waitForTimeout(250);
  await page.tap('#phFilter [data-pf="fav"]');
  await page.waitForTimeout(250);
  const favPhN = await page.evaluate(() => document.querySelectorAll("#wall [data-open]").length);
  !leaked && favPhN === 1
    ? ok("珍藏照片正常，且時光膠囊照片不會漏到照片牆")
    : fail(`照片牆檢查失敗（膠囊照片外洩：${leaked}、珍藏數：${favPhN}）`);

  // 時光膠囊打開看附的照片
  await page.evaluate(() => openCapsule());
  await page.waitForSelector("#capPop.show");
  await page.tap('#capNew [data-unwrap="cOpenPh"]');
  await page.waitForTimeout(900);
  const capPhShown = await page.evaluate(
    () => !!document.querySelector('#capNew .cap-photos [data-open="cap_open_1"]'),
  );
  capPhShown ? ok("時光膠囊拆開後顯示附的照片") : fail("時光膠囊拆開後沒有顯示照片");
  // 拆開後的膠囊可以寫下拆開感想
  await page.tap('#capNew [data-capnote="cOpenPh"]');
  await page.fill('#capNew [data-capnoteform="cOpenPh"] input', "看到以前寫的覺得好暖");
  await page.tap('#capNew [data-capnoteform="cOpenPh"] button[type="submit"]');
  await page.waitForTimeout(300);
  const capNoteShown = await page.evaluate(() =>
    (document.querySelector("#capNew .cap-notes")?.textContent || "").includes("看到以前寫的覺得好暖"),
  );
  capNoteShown ? ok("拆開膠囊可寫下拆開感想") : fail("拆開膠囊寫下感想後沒顯示");
  await page.evaluate(() => closePop());

  // 今天頁「那天的我們」回憶卡（假資料有一週前的日記）
  await go(page, "today");
  await page.waitForTimeout(300);
  const otdVis = await page.evaluate(() => {
    const b = document.getElementById("otdToday");
    return !!b && !b.hidden && b.textContent.includes("今天");
  });
  otdVis ? ok("今天頁顯示「那天的我們」回憶卡") : fail("今天頁沒顯示「那天的我們」回憶卡");

  if (errors.length) fail("v333 新功能測試有程式錯誤：" + errors.join(" | "));
  await ctx.close();
}

// ===== v353：大圖下面的按鈕排列（兩種瀏覽器核心都量），有設 SHOTS 就把畫面存成圖（GitHub 上會打包成「截圖」下載） =====
{
  const { ctx, page, errors } = await phone();
  const SHOTS = process.env.SHOTS || "";
  const shot = async (n) => {
    if (!SHOTS) return;
    const { mkdirSync } = await import("node:fs");
    mkdirSync(SHOTS, { recursive: true });
    await page.screenshot({ path: join(SHOTS, `${ENGINE}-${n}.png`) });
    // 截圖也印進記錄（壓成小 JPEG 的 base64）：Claude 那邊下載不了 GitHub 的附件，只看得到記錄
    if (process.env.SHOTS_LOG) {
      const b64 = (await page.screenshot({ type: "jpeg", quality: 55 })).toString("base64");
      for (let i = 0; i < b64.length; i += 8000) console.log(`SHOT|${ENGINE}-${n}|${i}|${b64.slice(i, i + 8000)}`);
    }
  };
  await page.goto(BASE + "#photos");
  await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });
  await go(page, "photos");
  await page.waitForTimeout(600);
  await shot("1-照片牆");
  await page.tap("#wall [data-open]");
  await page.waitForTimeout(700);
  const row = () =>
    page.evaluate(() =>
      [...document.querySelectorAll(".lb-act .btn")]
        .filter((b) => getComputedStyle(b).display !== "none" && getComputedStyle(b).visibility !== "hidden")
        .map((b) => {
          const r = b.getBoundingClientRect();
          return { t: b.textContent.trim(), x: r.left + r.width / 2, y: r.top };
        })
        .sort((a, b) => a.x - b.x),
    );
  const even = (bs) => {
    if (bs.length < 2) return true;
    const gaps = bs.slice(1).map((b, i) => b.x - bs[i].x),
      mid = (bs[0].x + bs[bs.length - 1].x) / 2;
    return (
      Math.max(...gaps) - Math.min(...gaps) < 4 &&
      Math.abs(mid - innerW) < 6 &&
      bs.every((b) => Math.abs(b.y - bs[0].y) < 2)
    );
  };
  const innerW = await page.evaluate(() => innerWidth / 2);
  for (const [who, pick] of [
    ["自己", "findPhoto(id).by === myName()"],
    ["對方", "findPhoto(id).by !== myName()"],
  ]) {
    await page.evaluate((f) => {
      const id = lbList.find((id) => eval(f));
      if (id) openPhoto(id);
    }, pick);
    await page.waitForTimeout(400);
    const bs = await row();
    even(bs)
      ? ok(`大圖${who}的照片：按鈕 ${bs.length} 個平均排開、置中`)
      : fail(`大圖${who}的照片按鈕沒有排整齊：${JSON.stringify(bs.map((b) => [b.t, Math.round(b.x)]))}`);
    await shot(`2-大圖${who}的照片`);
  }
  const before = await row();
  await page.tap("#lbCapEdit");
  await page.waitForTimeout(300);
  const after = await row(),
    formOn = await page.isVisible("#lbCapForm");
  formOn && JSON.stringify(before) === JSON.stringify(after)
    ? ok("按「回一句話」打字框出現、按鈕都不移位")
    : fail(
        `按「回一句話」後：打字框 ${formOn}，按鈕位置 ${JSON.stringify(before.map((b) => Math.round(b.x)))} → ${JSON.stringify(after.map((b) => Math.round(b.x)))}`,
      );
  await shot("3-按了回一句話");
  await page.tap("#lbCapEdit");
  await page.waitForTimeout(300);
  (await page.isVisible("#lbCapForm"))
    ? fail("再按一次「回一句話」打字框沒收起來")
    : ok("再按一次「回一句話」打字框收起來");
  await page.evaluate(() => closePhotoNow());
  for (const sec of ["today", "quests", "draw", "calendar", "ladder"]) {
    await go(page, sec);
    await page.waitForTimeout(500);
    await shot(`4-${sec}`);
  }
  if (errors.length) fail("v353 按鈕排列測試有程式錯誤：" + errors.join(" | "));
  await ctx.close();
}

// ===== v356：區塊順序用拖的、月曆左右滑換月 =====
{
  const { ctx, page, errors } = await phone();
  await page.goto(BASE + "#tools");
  await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });
  await go(page, "tools");
  await page.evaluate(() => {
    document.getElementById("layoutList").closest("details").open = true;
    document.getElementById("layoutList").scrollIntoView({ block: "center", behavior: "instant" });
  });
  await page.waitForTimeout(300);
  const order = () =>
    page.evaluate(() => [...document.querySelectorAll("#layoutList .lay-row")].map((r) => r.dataset.lay).join(","));
  const before = await order();
  const g = await page.locator("#layoutList .lay-grip").nth(0).boundingBox(),
    r2 = await page.locator("#layoutList .lay-row").nth(2).boundingBox();
  // 用滑鼠拖（pointer 事件，兩種瀏覽器核心都一樣；手指拖也是同一套 pointer 事件）
  await page.mouse.move(g.x + g.width / 2, g.y + g.height / 2);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) {
    await page.mouse.move(
      g.x + g.width / 2,
      g.y + g.height / 2 + ((r2.y + r2.height / 2 + 4 - g.y - g.height / 2) * i) / 10,
    );
    await page.waitForTimeout(20);
  }
  await page.mouse.up();
  await page.waitForTimeout(450);
  const after = await order(),
    b = before.split(","),
    want = [b[1], b[2], b[0], ...b.slice(3)].join(",");
  after === want
    ? ok("區塊順序：按住把手拖到第 3 列，順序跟著變")
    : fail(`區塊順序拖曳不對：${before} → ${after}（應該是 ${want}）`);
  // 月曆左右滑（只有 Chromium 能模擬手指滑；WebKit 沒有這個工具，靠 Android 這套測）
  if (ENGINE === "chromium") {
    await go(page, "calendar");
    // 剛從設定頁（捲到很下面）換過來：頁面還在平滑捲回最上面，等它停了再量月曆的位置
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(800);
    const cdp = await ctx.newCDPSession(page),
      T = (type, x, y) =>
        cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] }),
      cg = await page.locator("#calGrid").boundingBox(),
      cy = cg.y + cg.height / 2,
      m0 = await page.evaluate(() => calMonth);
    const sw = async (a, z) => {
      await T("touchStart", a, cy);
      for (let i = 1; i <= 8; i++) {
        await T("touchMove", a + ((z - a) * i) / 8, cy + 2);
        await page.waitForTimeout(16);
      }
      await T("touchEnd");
      await page.waitForTimeout(900);
      return page.evaluate(() => [calMonth, view]);
    };
    // 往能去的那邊滑（最早／最晚的月份那邊會擋住），再滑回來
    const nextOk = await page.evaluate(() => !document.getElementById("calNext").disabled),
      [m1, v1] = nextOk ? await sw(330, 60) : await sw(60, 330),
      [m2] = nextOk ? await sw(60, 330) : await sw(330, 60);
    m1 !== m0 && m2 === m0 && v1 === "calendar"
      ? ok("月曆左右滑換月、滑回來，不會換分頁")
      : fail(`月曆滑動不對：${m0} → ${m1}（分頁 ${v1}）→ ${m2}，下個月按鈕${nextOk ? "可以按" : "不能按"}`);
  }
  if (errors.length) fail("v356 拖曳／月曆滑動測試有程式錯誤：" + errors.join(" | "));
  await ctx.close();
}

// ===== v393：全站 10 項人性化操作升級 =====
{
  const todayStr = keyOf(new Date());
  const yestD = new Date();
  yestD.setDate(yestD.getDate() - 1);
  const yestStr = keyOf(yestD);
  const prevMDate = new Date();
  prevMDate.setMonth(prevMDate.getMonth() - 1);
  const prevMonthStr = keyOf(prevMDate);
  const { ctx, page, errors } = await phone({
    extra: (sd) => {
      const done = sd[`rooms/${ROOM}/done`];
      done[`x~wishes~w_v393`] = {
        text: "去淡水看夕陽",
        cat: "go",
        done: false,
        by: "寒冰",
        at: new Date().toISOString(),
      };
      done[`x~dates~d_v393`] = {
        date: todayStr,
        title: "測試約會",
        stops: [],
        done: false,
        by: "寒冰",
        at: new Date().toISOString(),
      };
      done[`x~rounds~r_v393`] = { q: "今天想對對方說什麼？", day: todayStr, by: "寒冰", at: new Date().toISOString() };
      done[`x~answers~a_v393`] = { round: "r_v393", text: "每天都很開心", by: "寒冰", at: new Date().toISOString() };
      sd[`rooms/${ROOM}/diary`]["d_long_v393"] = {
        date: yestStr,
        by: "寒冰",
        at: yestD.toISOString(),
        mood: "超幸福",
        say: "這是一段寫得很長很長的測試日記內容，".repeat(12) + "\n最後一行也要能展開全文看得到。",
        happy: 10,
      };
      const dot =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
      sd[`rooms/${ROOM}/photos`][`${todayStr}_寒冰_1`] = {
        date: todayStr,
        by: "寒冰",
        th: dot,
        cap: "",
        at: new Date().toISOString(),
      };
      sd[`rooms/${ROOM}/photos`][`${prevMonthStr}_夏夏_1`] = {
        date: prevMonthStr,
        by: "夏夏",
        th: dot,
        cap: "",
        at: prevMDate.toISOString(),
      };
      return sd;
    },
  });
  await page.goto(BASE + "#quests");
  await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });
  await go(page, "quests");
  // #3 日記草稿即時提示＋一鍵清除
  await page.fill("#dSay", "寫一半的草稿");
  await page.waitForTimeout(150);
  const draftUI = await page.evaluate(() => ({
    msg: document.getElementById("dMsg")?.textContent || "",
    btn: !document.getElementById("dDraftClear")?.hidden,
  }));
  draftUI.msg.includes("草稿") && draftUI.btn
    ? ok("v393 #3 日記打字時即時顯示草稿提示與清除按鈕")
    : fail(`草稿提示不對：${JSON.stringify(draftUI)}`);
  await page.click("#dDraftClear");
  await page.click("#dDraftClear");

  // #4 長篇日記摺疊＋展開全文
  await go(page, "calendar");
  await page.evaluate(() => {
    document.getElementById("diaryMore").open = true;
  });
  await page.waitForTimeout(250);
  const longBefore = await page.evaluate(() => {
    const e = document.querySelector("#entries .entry.is-long");
    return {
      has: !!e,
      expanded: e?.classList.contains("expanded"),
      btn: e?.querySelector("[data-expand]")?.textContent,
    };
  });
  await page.click("#entries .entry.is-long [data-expand]");
  const longAfter = await page.evaluate(() => {
    const e = document.querySelector("#entries .entry.is-long");
    return { expanded: e?.classList.contains("expanded"), btn: e?.querySelector("[data-expand]")?.textContent };
  });
  longBefore.has && !longBefore.expanded && longAfter.expanded && longAfter.btn === "收起"
    ? ok("v393 #4 長篇日記預設摺疊，點「展開全文」可展開與收起")
    : fail(`長篇日記展開不對：${JSON.stringify({ longBefore, longAfter })}`);

  // #1 約會「加一站」直接從願望挑選
  await go(page, "wishes");
  await page.click('[data-did="d_v393"] [data-addopen]');
  await page.click('[data-did="d_v393"] [data-pickwish]');
  await page.click('[data-did="d_v393"] [data-addwish="w_v393"]');
  await page.waitForTimeout(350);
  const wishPickedToDate = await page.evaluate(() =>
    (store.dates.find((x) => x.id === "d_v393")?.stops || []).some((st) => st.wish === "w_v393"),
  );
  wishPickedToDate
    ? ok("v393 #1 約會「加一站」裡可直接展開「從願望挑」一按排入")
    : fail("約會加一站「從願望挑」沒有排進去");

  // #5 照片牆月份快速跳轉 + #6 看大圖點日期按鈕跳轉
  await go(page, "photos");
  await page.waitForTimeout(300);
  const wallSelOk = await page.evaluate(() => {
    const s = document.getElementById("wallMonthSel");
    return !!s && !s.hidden && s.options.length >= 3;
  });
  await page.click("#wall [data-open]");
  await page.waitForTimeout(250);
  const lbDateBtnOk = await page.isVisible("#lbCap [data-lbjump]");
  await page.click("#lbCap [data-lbjump]");
  await page.waitForTimeout(450);
  const jumpedDayOk = await page.evaluate(() => !document.getElementById("dayPop").hidden);
  await page.evaluate(() => closePop());
  await page.waitForTimeout(400);
  wallSelOk && lbDateBtnOk && jumpedDayOk
    ? ok("v393 #5 #6 照片牆可按月份跳轉，看大圖點日期可直接跳那天的回憶")
    : fail(`照片牆／大圖日期跳轉不對：wallSel=${wallSelOk}, lbBtn=${lbDateBtnOk}, dayPop=${jumpedDayOk}`);

  // #7 每日抽題「戳一下對方來答題」
  await go(page, "draw");
  await page.waitForTimeout(250);
  const pokeVis = await page.isVisible("#reveal [data-drawpoke]");
  if (pokeVis) await page.click("#reveal [data-drawpoke]");
  const pokedDisabled = await page.isDisabled("#reveal [data-drawpoke]");
  pokeVis && pokedDisabled
    ? ok("v393 #7 每日抽題等對方回答時有「戳一下對方」按鈕並送出提醒")
    : fail(`抽題戳一下按鈕不對：vis=${pokeVis}, disabled=${pokedDisabled}`);

  // #8 長按「想你」快捷短句 & #10 禮物點子貼網址變按鈕＋記預算
  const hugCount = await page.locator("#hugChips [data-hugchip]").count();
  await page.evaluate(() => openGifts());
  await page.fill("#giftText", "香氛蠟燭 https://shopee.tw/test-candle");
  await page.fill("#giftBudget", "880");
  await page.click('#giftForm [type="submit"]');
  await page.waitForTimeout(350);
  const giftCheck = await page.evaluate(() => {
    const it = document.querySelector("#giftList .gift-item");
    return {
      budget: it?.querySelector(".gift-budget")?.textContent || "",
      href: it?.querySelector(".gift-link")?.href || "",
      txt: it?.querySelector(".gift-body")?.firstChild?.textContent || "",
    };
  });
  await page.evaluate(() => closePop());
  await page.waitForTimeout(300);
  hugCount >= 8 &&
  giftCheck.budget.includes("880") &&
  giftCheck.href.includes("shopee.tw/test-candle") &&
  giftCheck.txt.trim() === "香氛蠟燭"
    ? ok("v393 #8 #10 「想你」快捷短句升級，禮物點子可記預算並把網址收成按鈕")
    : fail(`想你或禮物點子不對：hug=${hugCount}, gift=${JSON.stringify(giftCheck)}`);

  if (errors.length) fail("v393 測試有程式錯誤：" + errors.join(" | "));
  await ctx.close();
}

// ===== v394：約會順延、補寫昨天、純淨看圖、搜照片與隨機穿搭 =====
{
  const todayStr = keyOf(new Date());
  const yestD = new Date();
  yestD.setDate(yestD.getDate() - 1);
  const yestStr = keyOf(yestD);
  const { ctx, page, errors } = await phone({
    extra: (sd) => {
      const done = sd[`rooms/${ROOM}/done`];
      done[`x~dates~d_v394`] = {
        date: todayStr,
        title: "週日約會",
        stops: [
          { id: "s1", t: "12:00", text: "吃午餐", place: "小餐館" },
          { id: "s2", t: "14:00", text: "看電影", place: "電影院" },
        ],
        done: false,
        by: "寒冰",
        at: new Date().toISOString(),
      };
      const dot =
        "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
      sd[`rooms/${ROOM}/photos`][`${todayStr}_寒冰_1`] = {
        date: todayStr,
        by: "寒冰",
        th: dot,
        cap: "淡水看夕陽好美",
        at: new Date().toISOString(),
      };
      sd[`rooms/${ROOM}/photos`][`${yestStr}_夏夏_1`] = {
        date: yestStr,
        by: "夏夏",
        th: dot,
        cap: "一起喝草莓奶茶",
        at: yestD.toISOString(),
      };
      return sd;
    },
  });
  await page.goto(BASE + "#quests");
  await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });
  await go(page, "quests");

  // #3 補寫昨天一鍵切換
  await page.click("#dYestBtn");
  const yestCheck = await page.evaluate(() => ({
    val: document.getElementById("dDate")?.value,
    pressed: document.getElementById("dYestBtn")?.getAttribute("aria-pressed"),
  }));
  await page.click("#dYestBtn");
  const backToday = await page.inputValue("#dDate");
  yestCheck.val === yestStr && yestCheck.pressed === "true" && backToday === todayStr
    ? ok("v394 #3 寫日記可一鍵切換「補寫昨天」與「改回今天」")
    : fail(`補寫昨天不對：${JSON.stringify({ yestCheck, backToday })}`);

  // #1 約會整組時間一鍵順延 30 分鐘與復原
  await go(page, "wishes");
  await page.click('[data-did="d_v394"] [data-more]');
  await page.click('[data-did="d_v394"] [data-shift="30"]');
  await page.waitForTimeout(350);
  const shifted = await page.evaluate(() =>
    (store.dates.find((x) => x.id === "d_v394")?.stops || []).map((st) => st.t).join(","),
  );
  await page.click("#toast .toast-act");
  await page.waitForTimeout(350);
  const restored = await page.evaluate(() =>
    (store.dates.find((x) => x.id === "d_v394")?.stops || []).map((st) => st.t).join(","),
  );
  shifted === "12:30,14:30" && restored === "12:00,14:00"
    ? ok("v394 #1 約會整組時間可一鍵順延 30 分並復原")
    : fail(`約會順延不對：shifted=${shifted}, restored=${restored}`);

  // #6 照片牆收合式搜尋 + #5 看大圖輕點進入純淨看圖
  await go(page, "photos");
  const phSearchClosed0 = await page.isHidden("#phSearchWrap");
  await page.click("#phSearchBtn");
  await page.fill("#phSearch", "夕陽");
  await page.waitForTimeout(350);
  const phSearchHit = await page.evaluate(() => ({
    n: document.getElementById("phSearchN")?.textContent || "",
    cards: document.querySelectorAll("#wall [data-open]").length,
  }));
  await page.click("#phSearchBtn");
  await page.waitForTimeout(200);
  const phRestored = await page.evaluate(
    () => document.getElementById("phSearchWrap")?.hidden && document.querySelectorAll("#wall [data-open]").length > 1,
  );
  phSearchClosed0 && phSearchHit.n === "找到 1 張" && phSearchHit.cards === 1 && phRestored
    ? ok("v394 #6 照片牆搜尋框預設收合，搜尋與收起清除正常")
    : fail(`照片牆搜尋不對：${JSON.stringify({ phSearchClosed0, phSearchHit, phRestored })}`);

  await page.click("#wall [data-open]");
  await page.waitForTimeout(250);
  await page.click("#lbImg");
  await page.waitForTimeout(320);
  const cleanOn = await page.evaluate(() => document.getElementById("lightbox").classList.contains("lb-clean"));
  await page.click("#lbImg");
  await page.waitForTimeout(320);
  const cleanOff = await page.evaluate(() => !document.getElementById("lightbox").classList.contains("lb-clean"));
  await page.evaluate(() => closePhotoNow());
  cleanOn && cleanOff
    ? ok("v394 #5 看大圖輕點照片可切換純淨看圖模式")
    : fail(`大圖純淨模式不對：cleanOn=${cleanOn}, cleanOff=${cleanOff}`);

  // #8 換裝間隨機穿搭＋一鍵全脫
  await go(page, "ladder");
  await page.waitForTimeout(200);
  await page.click("#wardrobe [data-wdrand]");
  await page.waitForTimeout(300);
  const wornAfterRand = await page.evaluate(() => avWear("寒冰"));
  await page.click("#wardrobe [data-wdclear]");
  await page.waitForTimeout(300);
  const wornAfterClear = await page.evaluate(() => avWear("寒冰"));
  wornAfterRand.length > 0 && wornAfterClear === ""
    ? ok("v394 #8 換裝間「隨機穿搭」與「一鍵全脫」正常")
    : fail(`換裝間隨機穿搭不對：rand=${wornAfterRand}, clear=${wornAfterClear}`);

  if (errors.length) fail("v394 測試有程式錯誤：" + errors.join(" | "));
  await ctx.close();
}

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

  // #7 防誤觸左右滑換頁：斜滑與在心情列橫滑都不換頁
  const stayedDiag = await page.evaluate(async () => {
    const el = document.querySelector("#quests .photo-card");
    const mk = (type, x, y) =>
      new TouchEvent(type, {
        bubbles: true,
        cancelable: true,
        touches: type === "touchend" ? [] : [new Touch({ identifier: 11, target: el, clientX: x, clientY: y })],
        changedTouches: [new Touch({ identifier: 11, target: el, clientX: x, clientY: y })],
      });
    el.dispatchEvent(mk("touchstart", 250, 320));
    el.dispatchEvent(mk("touchmove", 180, 260));
    el.dispatchEvent(mk("touchend", 170, 250));
    await new Promise((r) => setTimeout(r, 250));
    return document.querySelector(".wrap>section.current")?.id;
  });
  const stayedChip = await page.evaluate(async () => {
    const el = document.querySelector("#moodChips");
    const mk = (type, x, y) =>
      new TouchEvent(type, {
        bubbles: true,
        cancelable: true,
        touches: type === "touchend" ? [] : [new Touch({ identifier: 12, target: el, clientX: x, clientY: y })],
        changedTouches: [new Touch({ identifier: 12, target: el, clientX: x, clientY: y })],
      });
    el.dispatchEvent(mk("touchstart", 300, 400));
    el.dispatchEvent(mk("touchmove", 150, 400));
    el.dispatchEvent(mk("touchend", 150, 400));
    await new Promise((r) => setTimeout(r, 250));
    return document.querySelector(".wrap>section.current")?.id;
  });
  stayedDiag === "quests" && stayedChip === "quests"
    ? ok("v396 #7 斜向滑動與橫滑心情列不會誤觸換頁")
    : fail(`防誤觸滑動失敗：diag=${stayedDiag}, chip=${stayedChip}`);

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
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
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

await browser.close();
server.close();
if (failed) {
  console.log(`\n有 ${failed} 項沒通過`);
  process.exit(1);
}
console.log("\n瀏覽器測試全部通過");
