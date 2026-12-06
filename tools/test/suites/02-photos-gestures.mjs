// 測試模組 2：照片切換、對方的提醒、Google 雲端原圖、大圖長字、分頁不掉張、滑鼠切分段鈕
import { ROOT, ROOM, JPG, SECTIONS, BASE, keyOf, phone, go } from "../harness.mjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

export async function run({ ok, fail, PAST_RIGHT }) {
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
}
