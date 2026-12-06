// 測試模組 3：珍藏與膠囊照片、大圖工具列置中＋截圖、拖曳與月曆滑動、v393/v394 人性化互動
import { ROOM, JPG, BASE, ENGINE, keyOf, phone, go } from "../harness.mjs";
import { join } from "node:path";

export async function run({ ok, fail, PAST_RIGHT }) {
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
}
