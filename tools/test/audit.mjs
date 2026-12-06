// 全站健檢（比 browser-test 更花時間，大改之後跑一次就好）：
//   node tools/test/audit.mjs          → Android（Chromium）
//   BROWSER=webkit node tools/test/audit.mjs → iPhone（WebKit；閒置耗電那項只有 Chromium 量得到）
// 會檢查：
//   1. 閒置耗電：每一頁放著 3 秒，畫面重畫幾次（應該是 0；有一直動的東西才會 > 0）
//   2. 按鈕全點：每一頁看得到的按鈕都點一次，有沒有程式錯誤（會跳過刪除、登出、下載這類）
//   3. 彈窗：功能表裡每一個卡片打開後，手機返回鍵按一次就關
//   4. 壓力：大圖開關、分頁快切、彈窗開關很多次，畫面元素和事件數量有沒有越來越多
//   5. 連按送出：行程「加入」連按三次只多一站
//   6. 超出畫面：320、360、412 寬 × 深色、淺色，每一頁有沒有東西超出螢幕右邊
// 全部沒問題最後印「健檢全部通過」，有問題的會列出來（結束碼 1）。
import { ENGINE, browser, server, phone, go, BASE, ROOM } from "./harness.mjs";

let bad = 0;
const ok = (m) => console.log("✅ " + m);
const fail = (m) => (bad++, console.log("❌ " + m));
const VIEWS = ["today", "quests", "draw", "wishes", "calendar", "photos", "memories", "ladder", "rules", "tools"];
const open = async (page, hash = "today") => {
  await page.goto(BASE + "#" + hash);
  await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });
  await page.waitForTimeout(800);
};

// 1. 閒置耗電
if (ENGINE === "chromium") {
  const { ctx, page } = await phone();
  await open(page);
  const cdp = await ctx.newCDPSession(page);
  const busy = [];
  for (const v of VIEWS) {
    await go(page, v);
    await page.waitForTimeout(4000); // 等提示泡泡、進場動畫都跑完
    const ev = [],
      h = (d) => ev.push(...d.value);
    cdp.on("Tracing.dataCollected", h);
    await cdp.send("Tracing.start", { categories: "devtools.timeline", transferMode: "ReportEvents" });
    await page.waitForTimeout(3000);
    await new Promise((r) => (cdp.once("Tracing.tracingComplete", r), cdp.send("Tracing.end")));
    cdp.off("Tracing.dataCollected", h);
    let n = ev.filter((e) => e.name === "Paint").length;
    if (n > 3) {
      // 剛好碰到一次性的東西（每分鐘一次的「我在線上」、提示泡泡）：再量一次，兩次都在畫才算一直動
      const ev2 = [],
        h2 = (d) => ev2.push(...d.value);
      cdp.on("Tracing.dataCollected", h2);
      await cdp.send("Tracing.start", { categories: "devtools.timeline", transferMode: "ReportEvents" });
      await page.waitForTimeout(3000);
      await new Promise((r) => (cdp.once("Tracing.tracingComplete", r), cdp.send("Tracing.end")));
      cdp.off("Tracing.dataCollected", h2);
      n = Math.min(n, ev2.filter((e) => e.name === "Paint").length);
    }
    if (n > 3) busy.push(`${v} ${n} 次`);
  }
  busy.length ? fail("放著不動還一直重畫（耗電）：" + busy.join("、")) : ok(`閒置耗電：${VIEWS.length} 頁放著都不重畫`);
  await ctx.close();
}

// 2. 按鈕全點
{
  const SKIP =
    /登出|刪除|刪掉|清空|永久|暗號|恢復預設|補回|列印|PDF|下載|備份|匯出|打包|移除|丟掉|收回|重設|清除|拿下|測試震動|複製|上傳|選照片|加照片|照片空間|通知|推播/;
  const { ctx, page, errors } = await phone();
  await page.addInitScript(() => (HTMLAnchorElement.prototype.click = function () {})); // 不要真的開新網頁
  await open(page);
  let n = 0;
  for (const v of VIEWS) {
    await go(page, v);
    const labels = await page.evaluate(() => {
      document.querySelectorAll("section.current details").forEach((d) => (d.open = true));
      return [...document.querySelectorAll("section.current button, section.current [role=button]")]
        .filter((b) => b.offsetParent && !b.disabled)
        .map((b, i) => (b.dataset.auditI = i) && (b.getAttribute("aria-label") || b.textContent.trim()).slice(0, 20));
    });
    for (let i = 0; i < labels.length && i < 40; i++) {
      if (SKIP.test(labels[i])) continue;
      const before = errors.length;
      await page.evaluate((i) => {
        const b = document.querySelector(`[data-audit-i="${i}"]`);
        if (b && b.offsetParent) b.click();
      }, i);
      n++;
      await page.waitForTimeout(120);
      if (errors.length > before) fail(`[${v}]「${labels[i]}」點了出錯：${errors.slice(before).join(" | ")}`);
      // 點出來的彈窗、大圖、回顧關掉，回到這一頁
      await page.evaluate(() => {
        if (typeof closePop === "function") closePop();
        if (typeof closePhotoNow === "function" && !document.getElementById("lightbox").hidden) closePhotoNow();
        document.querySelectorAll(".recap:not([hidden]) .rc-x").forEach((x) => x.click());
      });
      if ((await page.evaluate(() => location.hash.slice(1).split(":")[0])) !== v) await go(page, v);
    }
  }
  ok(`按鈕全點：點了 ${n} 個`);
  await ctx.close();
}

// 3. 彈窗返回一次就關
{
  const { ctx, page } = await phone();
  await open(page);
  const tiles = await page.evaluate(() => {
    document.getElementById("menuBtn").click();
    return [...document.querySelectorAll("#menuPop .tile")].filter((t) => !t.hidden).map((t) => t.id);
  });
  await page.evaluate(() => closePop());
  const badPop = [];
  for (const id of tiles) {
    await go(page, "today");
    await page.waitForTimeout(300);
    await page.evaluate(() => document.getElementById("menuBtn").click());
    await page.waitForTimeout(400);
    await page.evaluate((id) => document.getElementById(id).click(), id);
    await page.waitForTimeout(800);
    // 彈窗（.pop-wrap）或全螢幕的每月回顧（#recap）
    const pop = await page.evaluate(
      () => document.querySelector(".pop-wrap:not([hidden]),.recap:not([hidden])")?.id || "",
    );
    if (!pop) continue;
    await page.waitForTimeout(400);
    await page.goBack({ waitUntil: "commit" }).catch(() => {});
    await page.waitForTimeout(900);
    if (!(await page.evaluate((p) => document.getElementById(p).hidden, pop))) badPop.push(pop);
    await page.evaluate(() => {
      closePop();
      document.querySelectorAll(".recap:not([hidden]) .rc-x").forEach((x) => x.click()); // 每月回顧是全螢幕的，不是彈窗
    });
  }
  badPop.length
    ? fail("返回鍵按一次沒關掉：" + badPop.join("、"))
    : ok(`彈窗：功能表 ${tiles.length} 個卡片，返回一次就關`);
  await ctx.close();
}

// 4. 壓力＋5. 連按送出
{
  const { ctx, page, errors } = await phone({
    extra: (sd) => {
      sd[`rooms/${ROOM}/done`]["x~dates~audit"] = {
        date: "2099-01-01",
        title: "健檢",
        stops: [],
        done: false,
        by: "寒冰",
      };
      return sd;
    },
  });
  await open(page, "photos");
  const count = () => page.evaluate(() => document.getElementsByTagName("*").length);
  const n0 = await count();
  for (let i = 0; i < 30; i++) {
    await page.evaluate(() => {
      document.querySelector("#wall [data-open]").click();
      lbStep(1);
      closePhotoNow();
    });
    await page.waitForTimeout(40);
  }
  for (let i = 0; i < 60; i++) {
    await page.evaluate((v) => (location.hash = v), VIEWS[i % VIEWS.length]);
    await page.waitForTimeout(30);
  }
  for (let i = 0; i < 20; i++) {
    await page.evaluate(() => (document.getElementById("menuBtn").click(), closePop()));
    await page.waitForTimeout(60);
  }
  await page.waitForTimeout(800);
  await go(page, "photos");
  await page.waitForTimeout(500);
  const n1 = await count();
  n1 - n0 > 400
    ? fail(`用久了畫面元素越來越多（${n0} → ${n1}），可能有東西沒清掉`)
    : ok(`壓力：大圖開關 30 次、分頁切 60 次、彈窗 20 次，元素 ${n0} → ${n1}`);
  // 連按三次「加入」：行程只多一站
  await go(page, "wishes");
  const one = await page.evaluate(() => {
    document.querySelector("[data-addopen]")?.click();
    const f = document.querySelector(".stop-add");
    if (!f) return -1;
    const d = store.dates.find((x) => x.id === f.dataset.did),
      n0 = (d.stops || []).length;
    f.querySelector("[name=x]").value = "連按測試";
    for (let i = 0; i < 3; i++) f.requestSubmit();
    return n0;
  });
  await page.waitForTimeout(1200);
  if (one >= 0) {
    const n = await page.evaluate(
      () => store.dates.flatMap((d) => d.stops || []).filter((st) => st.text === "連按測試").length,
    );
    n === 1 ? ok("連按三次加入行程只多一站") : fail(`連按三次加入行程多了 ${n} 站`);
  }
  if (errors.length) fail("壓力測試有程式錯誤：" + errors.join(" | "));
  await ctx.close();
}

// 6. 超出畫面
{
  const out = [];
  for (const theme of ["dark", "light"])
    for (const width of [320, 360, 412]) {
      const { ctx, page } = await phone({ theme, width });
      await open(page);
      for (const v of VIEWS) {
        await go(page, v);
        const o = await page.evaluate(() => {
          const r = [];
          const inStrip = (e) => {
            for (let p = e.parentElement; p && p !== document.body; p = p.parentElement)
              if (getComputedStyle(p).overflowX !== "visible") return true;
            return false;
          };
          for (const e of document.querySelectorAll(".wrap>section.current *")) {
            const b = e.getBoundingClientRect();
            if (b.width && b.right > innerWidth + 1 && !inStrip(e) && getComputedStyle(e).visibility !== "hidden")
              r.push(
                (e.id ? "#" + e.id : e.tagName.toLowerCase() + "." + [...e.classList].slice(0, 2).join(".")) +
                  ` ${Math.round(b.right - innerWidth)}px`,
              );
          }
          return [...new Set(r)].slice(0, 3);
        });
        if (o.length) out.push(`${theme}/${width} ${v}：${o.join("、")}`);
      }
      await ctx.close();
    }
  out.length
    ? fail("有東西超出螢幕右邊：\n   " + out.join("\n   "))
    : ok("超出畫面：320／360／412 寬 × 深色／淺色都沒有");
}

await browser.close();
server.close();
if (bad) {
  console.log(`\n健檢有 ${bad} 項要看`);
  process.exit(1);
}
console.log("\n健檢全部通過");
