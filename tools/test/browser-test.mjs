// 瀏覽器測試：用假的 Firebase（fake-firebase.js）在模擬手機上把網站跑一遍。
// 不會連到真的資料庫。每次推送 GitHub 會自動跑（.github/workflows/check.yml）。
// 本機執行：npm i playwright && npx playwright install chromium && node tools/test/browser-test.mjs
// 用 iPhone 的瀏覽器核心跑：npx playwright install webkit && BROWSER=webkit node tools/test/browser-test.mjs
import { chromium, webkit } from "playwright";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const FAKE = readFileSync(join(ROOT, "tools/test/fake-firebase.js"), "utf8");
const ROOM = "test-only-123";
const JPG =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCAAMABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDTooopnvn/2Q==";
const SECTIONS = [
  "today",
  "quests",
  "photos",
  "ladder",
  "calendar",
  "wishes",
  "draw",
  "memories",
  "book",
  "tools",
  "rules",
];

// ---- 小型靜態伺服器 ----
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
};
const server = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const f = join(ROOT, p === "/" ? "index.html" : p);
  if (!f.startsWith(ROOT) || !existsSync(f)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }).end(readFileSync(f));
}).listen(0);
const BASE = `http://localhost:${server.address().port}/index.html`;

// ---- 假資料：最近 20 天，兩個人都有寫日記、傳照片 ----
const pad = (n) => String(n).padStart(2, "0");
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function seed() {
  const s = {},
    R = `rooms/${ROOM}/`,
    put = (c, id, d) => ((s[R + c] = s[R + c] || {})[id] = d),
    now = new Date();
  for (let i = 1; i <= 20; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dk = keyOf(d),
      at = d.toISOString();
    for (const by of ["寒冰", "夏夏"]) {
      put("diary", `d${i}${by}`, {
        date: dk,
        by,
        mood: "開心",
        food: "拉麵",
        funny: "",
        say: "謝謝你 💕",
        happy: (i % 10) + 1,
        s1: "",
        s2: "",
        at,
      });
      put("done", `x~wrote~${dk}_${by}`, { date: dk, by, at });
      put("photos", `${dk}_${by}`, { date: dk, by, th: JPG, cap: "", at });
      put("pics", `${dk}_${by}`, { img: JPG, date: dk, by });
      put("done", `x~bonus~${dk}_${by}`, { date: dk, xp: 5, by, at });
    }
  }
  put("done", "x~wishes~w1", {
    text: "一起去看日出",
    cat: "go",
    done: false,
    doneDate: "",
    by: "夏夏",
    at: now.toISOString(),
  });
  put("done", "x~birthdays~寒冰", { m: 3, d: 14 });
  const prevD = keyOf(new Date(now - 864e5));
  put("done", "x~rounds~r0", { q: "最想一起去哪裡旅行？", day: prevD, by: "寒冰", at: now.toISOString() });
  put("done", "x~answers~a0a", { round: "r0", text: "想去北海道看雪", by: "寒冰", at: now.toISOString() });
  put("done", "x~answers~a0b", { round: "r0", text: "我想去京都旅行", by: "夏夏", at: now.toISOString() });
  return s;
}

let failed = 0;
const ok = (msg) => console.log("✅ " + msg);
const fail = (msg) => {
  failed++;
  console.log("❌ " + msg);
};

const ENGINE = process.env.BROWSER === "webkit" ? "webkit" : "chromium";
console.log(
  `（瀏覽器核心：${ENGINE === "webkit" ? "WebKit，跟 iPhone Safari 一樣" : "Chromium，跟 Android Chrome 一樣"}）`,
);
const browser = await (ENGINE === "webkit" ? webkit : chromium).launch();
async function phone({ theme = "dark", name = "寒冰", width = 390, extra = null, keepSplash = false } = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height: 844 },
    isMobile: true,
    hasTouch: true,
    colorScheme: theme,
    serviceWorkers: "block",
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route(/gstatic\.com/, (r) =>
    r.fulfill({ contentType: "text/javascript", body: r.request().url().includes("app-compat") ? FAKE : "" }),
  );
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ body: "" }));
  await page.addInitScript(
    ([sd, room, n, ks]) => {
      if (location.protocol === "about:") return; // 空白頁不用設定
      window.__SEED = sd;
      localStorage.setItem("love-base-room", room);
      localStorage.setItem("love-base-name", n);
      localStorage.setItem("love-base-seen", "9999");
      localStorage.setItem(
        "love-base-badges",
        '["diary-1","diary-50","diary-200","photo-1","photo-100","photo-500","streak-7","streak-30","streak-100","round-10","round-50","wish-1","wish-10","date-1","cap-1","hug-10","day-100","day-365"]',
      ); // 徽章都算看過，不跳慶祝卡片擋住按鈕
      // 開場動畫一天只播一次：測試預設當作今天已經播過（keepSplash 時才測第一次打開）
      if (!ks && !sessionStorage.getItem("t-splash"))
        localStorage.setItem("love-base-splash", new Date().toDateString());
      if (ks && !sessionStorage.getItem("t-splash")) {
        localStorage.removeItem("love-base-splash");
        sessionStorage.setItem("t-splash", "1");
      }
    },
    [extra ? extra(seed()) : seed(), ROOM, name, keepSplash],
  );
  return { ctx, page, errors };
}
const go = async (page, sec) => {
  await page.evaluate((s) => (location.hash = s), sec);
  await page.waitForTimeout(350);
  // 換頁動畫直接跳到結束再量（GitHub 上的 WebKit 沒有畫面，動畫時間幾乎不會走，
  // 停在「滑進來到一半」會多量出幾十 px；真的手機上 0.26 秒就跑完了）
  await page.evaluate(() =>
    document.getAnimations().forEach((a) => {
      if (a.effect?.getTiming().iterations !== Infinity) a.finish();
    }),
  );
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
          "dd,.wish .t b,.stop-x,.reply,.dc-ideas,blockquote,.cap,.ph-cap,.q,.card,.entry p,.entry div,.rev-row span,#mBest p,.note,.recap-i";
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
  await page.fill("#wText", "測試願望");
  await page.click("#wSave");
  await page.waitForTimeout(400);
  const wish = await page.evaluate(
    (p) =>
      Object.entries(window.__store[p] || {}).find(([id, w]) => id.startsWith("x~wishes~") && w.text === "測試願望"),
    room("done"),
  );
  if (!wish) fail("許願沒有存進資料庫");
  else {
    const wid = wish[0].split("~")[2];
    // 願望不能直接打勾：沒有打勾的按鈕，要排進約會才會實現
    const noTick = await page.evaluate(
      (id) => !document.querySelector(`#wishList button.check`) && !!document.querySelector(`[data-todate="${id}"]`),
      wid,
    );
    noTick
      ? ok("記下想一起做的事正常，要排進約會才算做過（沒有直接打勾）")
      : fail("想做的事還可以直接打勾，或沒有「排進約會」");
    // 分類：記下來時不用選，之後點左邊的圖示再選
    const cat0 = await page.evaluate(([p, id]) => window.__store[p][id].cat, [room("done"), wish[0]]);
    await page.click(`#wishList [data-cat="${wid}"]`);
    await page.click(`#wishList [data-setcat="eat"][data-wid="${wid}"]`);
    await page.waitForTimeout(300);
    const cat1 = await page.evaluate(([p, id]) => window.__store[p][id].cat, [room("done"), wish[0]]);
    !cat0 && cat1 === "eat"
      ? ok("想做的事記下來後再點圖示分類正常")
      : fail(`分類不正常（一開始 ${cat0}，選了之後 ${cat1}）`);
    // 約會計畫：開一個明天的約會 → 從願望排進去 → 自己加一站（有時間的照時間排）→ 月曆明天有圓點
    // → 改到今天 → 今天頁看得到行程 → 變成回憶：願望自動完成、月曆看得到行程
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
    await page.click(`[data-todate="${wid}"]`);
    await page.click(`.date-choose [data-did="${did}"]`);
    await page.waitForTimeout(300);
    const card = `.date-card[data-did="${did}"]`;
    await page.fill(`${card} .stop-add [name=x]`, "吃晚餐");
    await page.fill(`${card} .stop-add [name=t]`, "18:30");
    await page.click(`${card} .stop-add button`);
    await page.waitForTimeout(300);
    await page.fill(`${card} .stop-add [name=x]`, "吃午餐");
    await page.fill(`${card} .stop-add [name=t]`, "12:00");
    await page.click(`${card} .stop-add button`);
    await page.waitForTimeout(300);
    de = await dEntry();
    const order = (de?.[1].stops || []).map((st) => st.text).join(">");
    const fromWish = (de?.[1].stops || []).some((st) => st.wish === wid);
    // Google 地圖：每站有 📍，兩站以上有「路線」（第一站出發、最後一站到、中間經過）；貼地圖分享連結會直接用那個連結
    await page.fill(`${card} .stop-add [name=x]`, "鼎泰豐 https://maps.app.goo.gl/AbCdEf123");
    await page.click(`${card} .stop-add button`);
    await page.waitForTimeout(300);
    const maps = await page.evaluate((c) => {
      const el = document.querySelector(c),
        pins = [...el.querySelectorAll(".stops .stop-map")].map((a) => a.href),
        route = [...el.querySelectorAll(".date-foot a")].find((a) => a.textContent.includes("路線"))?.href || "",
        shown = el.querySelector(".stops li:last-child .stop-x")?.textContent || "";
      return { pins, route, shown };
    }, card);
    const mapsOk =
      maps.pins.length === 4 &&
      maps.pins.some((u) => u.includes("query=" + encodeURIComponent("吃午餐"))) &&
      maps.pins.includes("https://maps.app.goo.gl/AbCdEf123") &&
      maps.route.startsWith("https://www.google.com/maps/dir/?api=1") &&
      maps.route.includes("origin=" + encodeURIComponent("測試願望").replace(/%20/g, "+")) &&
      maps.route.includes("waypoints=") &&
      maps.shown.trim() === "鼎泰豐";
    mapsOk
      ? ok("Google 地圖：每一站有 📍、整天有路線、貼地圖連結只顯示店名")
      : fail("Google 地圖連結不對：" + JSON.stringify(maps));
    // 加到行事曆（Android）：開 Google 日曆新增畫面，有時間的話從第一站到最後一站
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
    // 編輯按鈕平常收起來，點那一站才出現
    const hidden0 = await page.isHidden(`${card} .stops li:last-child .tl-edit`);
    await page.click(`${card} .stops li:last-child [data-open]`);
    const shown1 = await page.isVisible(`${card} .stops li:last-child .tl-edit [data-rm]`);
    hidden0 && shown1
      ? ok("行程的編輯按鈕平常收著，點一站才出現")
      : fail(`點一站編輯不正常（平常藏 ${hidden0}，點了出現 ${shown1}）`);
    await page.evaluate((c) => {
      const b = document.querySelector(`${c} .stops li:last-child [data-rm]`);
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
    await go(page, "wishes");
    await page.fill(`${card} input[data-ddate]`, tdK);
    await page.dispatchEvent(`${card} input[data-ddate]`, "change");
    await page.waitForTimeout(300);
    await go(page, "today");
    const todayShows = await page.evaluate(() => {
      const b = document.getElementById("dateToday");
      return !b.hidden && b.textContent.includes("吃午餐") && b.textContent.includes("測試約會");
    });
    await go(page, "wishes");
    await page.click(`${card} [data-memo]`);
    await page.click(`${card} [data-memo]`);
    await page.waitForTimeout(400);
    de = await dEntry();
    const wishDone = await page.evaluate(([p, id]) => window.__store[p][id], [room("done"), wish[0]]);
    await go(page, "calendar");
    await page.evaluate((k) => {
      const t = document.getElementById("calToday");
      if (!t.hidden) return t.click(); // 月曆還停在下個月：回到今天（會自動選今天）
      const b = document.querySelector(`#calGrid [data-d="${k}"]`);
      if (b && b.getAttribute("aria-pressed") !== "true") b.click();
    }, tdK);
    await page.waitForTimeout(300);
    const calShows = await page.evaluate(() => document.getElementById("calDetail").textContent.includes("吃晚餐"));
    await go(page, "wishes");
    order === "測試願望>吃午餐>吃晚餐" && // 沒時間的那站留在原位，有時間的照時間排
    fromWish &&
    cellOk &&
    todayShows &&
    de?.[1].done &&
    wishDone?.done &&
    wishDone.doneDate === tdK &&
    calShows
      ? ok("約會計畫：開約會、從願望排進去、照時間排、月曆、今天頁、變成回憶都正常")
      : fail(
          `約會計畫不正常（順序 ${order}，從願望 ${fromWish}，月曆 ${cellOk}，今天頁 ${todayShows}，` +
            `變成回憶 ${de?.[1].done}，願望完成 ${wishDone?.done}/${wishDone?.doneDate}，月曆行程 ${calShows}）`,
        );
    // 按「還沒結束」：約會回到還沒結束，這次實現的願望也改回還沒實現
    await page.evaluate((id) => {
      document.getElementById("dateDoneBox").open = true;
      document.querySelector(`.date-card.done[data-did="${id}"] [data-undo]`).click();
    }, did);
    await page.waitForTimeout(400);
    const undone = await page.evaluate(([p, id]) => !window.__store[p][id].done, [room("done"), wish[0]]);
    undone ? ok("約會按「還沒結束」，願望也會改回還沒實現") : fail("約會改回還沒結束，願望卻還是實現的");
    // 完成的願望收在「已完成」裡，直接按它的刪除（要按兩次確認）
    await page.evaluate((id) => {
      const b = document.querySelector(`.wish .del[data-id="${id}"]`);
      b.click();
      b.click();
    }, wid);
    await page.waitForTimeout(300);
    const trashed = await page.evaluate(([p, id]) => !!window.__store[p][id].trashed, [room("done"), wish[0]]);
    await page.click("#toast .toast-act");
    await page.waitForTimeout(400);
    const back = await page.evaluate(([p, id]) => !window.__store[p][id].trashed, [room("done"), wish[0]]);
    trashed && back
      ? ok("刪除後按提示上的「復原」能救回來")
      : fail(`刪除／復原不正常（刪除 ${trashed}，復原 ${back}）`);
  }

  await go(page, "calendar");
  const cell = await page
    .$eval("#calGrid button.today", (b) => ({ cls: b.className, h: b.clientHeight, sh: b.scrollHeight }))
    .catch(() => null);
  if (!cell) fail("月曆找不到今天的格子");
  else if (cell.sh > cell.h + 2) fail("月曆今天的格子內容超出格子");
  else ok("月曆今天的格子正常");

  await go(page, "memories");
  // 時光膠囊
  const capD = new Date();
  capD.setDate(capD.getDate() + 30);
  const capK = keyOf(capD);
  // 時光膠囊在今天頁的「時光膠囊」按鈕，按了在畫面中間跳出來
  await page.evaluate(() => openCapsule());
  await page.waitForTimeout(300);
  await page.fill("#capText", "給未來的信");
  await page.fill("#capDate", capK);
  await page.click("#capSave");
  await page.waitForTimeout(400);
  const capOk = await page.evaluate(
    ([p, d]) =>
      Object.entries(window.__store[p] || {}).some(
        ([id, v]) => id.startsWith("x~capsules~") && v.text === "給未來的信" && v.openDate === d,
      ),
    [room("done"), capK],
  );
  capOk ? ok("時光膠囊封存正常") : fail("時光膠囊沒有存進資料庫");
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
  await page.click("#noticesMore");
  await page.waitForTimeout(150);
  const ns2 = await noticeState();
  await page.click("#noticesMore");
  await page.waitForTimeout(150);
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
    s[R + "done"]["x~wishes~w2"] = {
      text: "一起去這間店" + URL_LONG,
      cat: "eat",
      done: false,
      doneDate: "",
      by: "寒冰",
      at: now.toISOString(),
    };
    return s;
  };
  for (const [theme, width] of [
    ["dark", 412],
    ["light", 360],
  ]) {
    const ctx = await browser.newContext({
      viewport: { width, height: 844 },
      deviceScaleFactor: 3, // 跟現在的手機一樣是 3 倍密度螢幕，才看得出照片糊不糊
      isMobile: true,
      hasTouch: true,
      colorScheme: theme,
      serviceWorkers: "block",
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/gstatic\.com/, (r) =>
      r.fulfill({ contentType: "text/javascript", body: r.request().url().includes("app-compat") ? FAKE : "" }),
    );
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ body: "" }));
    await page.addInitScript(
      ([sd, room]) => {
        if (location.protocol === "about:") return;
        window.__SEED = sd;
        localStorage.setItem("love-base-room", room);
        localStorage.setItem("love-base-name", "寒冰");
        localStorage.setItem("love-base-seen", "9999");
        localStorage.setItem(
          "love-base-badges",
          '["diary-1","diary-50","diary-200","photo-1","photo-100","photo-500","streak-7","streak-30","streak-100","round-10","round-50","wish-1","wish-10","date-1","cap-1","hug-10","day-100","day-365"]',
        ); // 徽章都算看過，不跳慶祝卡片擋住按鈕
        localStorage.setItem("love-base-splash", new Date().toDateString());
      },
      [real(seed()), ROOM],
    );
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
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route(/gstatic\.com/, (r) =>
    r.fulfill({ contentType: "text/javascript", body: r.request().url().includes("app-compat") ? FAKE : "" }),
  );
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ body: "" }));
  await page.addInitScript(
    ([sd, room]) => {
      if (location.protocol === "about:") return;
      window.__SEED = sd;
      localStorage.setItem("love-base-room", room);
      localStorage.setItem("love-base-name", "寒冰");
      localStorage.setItem("love-base-seen", "9999");
      localStorage.setItem(
        "love-base-badges",
        '["diary-1","diary-50","diary-200","photo-1","photo-100","photo-500","streak-7","streak-30","streak-100","round-10","round-50","wish-1","wish-10","date-1","cap-1","hug-10","day-100","day-365"]',
      ); // 徽章都算看過，不跳慶祝卡片擋住按鈕
      localStorage.setItem("love-base-splash", new Date().toDateString());
    },
    [seed(), ROOM],
  );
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
  await page.evaluate(() => closePop());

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

await browser.close();
server.close();
if (failed) {
  console.log(`\n有 ${failed} 項沒通過`);
  process.exit(1);
}
console.log("\n瀏覽器測試全部通過");
