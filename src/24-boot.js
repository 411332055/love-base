/* ===== 畫面重繪與啟動初始化 ===== */
// 收合中的區塊不重畫，展開時且資料有變動才更新；同一幀內的多次重畫自動合併成一次
let renderVer = 1;
const renderedVer = {};
// 單一區塊出錯時不影響其他頁面與功能繼續正常運作
function safeRun(fn) {
  try {
    fn();
  } catch (e) {
    reportErr(e && e.message, (fn && fn.name) || "safeRun", e);
  }
}
// ===== 出錯自動記錄 =====
// 網站在手機上出錯時悄悄記到資料庫（done/x~errs~日期_代號），設定頁最下面看得到，修的時候才知道哪裡壞掉。
// 同一天同一個錯誤只記一筆；網路不通、沒連線這種不是程式的問題不記；一次打開最多記 8 種。
function reportErr(msg, where, err) {
  try {
    const errSeen = (reportErr.seen = reportErr.seen || new Set());
    msg = String(msg || "").slice(0, 200);
    if (
      !msg ||
      /ResizeObserver|^Script error|navigator\.vibrate|network|Failed to fetch|Load failed|offline|unavailable|AbortError|QuotaExceeded|permission/i.test(
        msg,
      )
    )
      return;
    const k = msg; // 同一個錯誤訊息只算一種（不管從哪一行冒出來）
    if (errSeen.has(k) || errSeen.size >= 8) return;
    errSeen.add(k);
    console.warn("[基地出錯]", msg, where);
    if (!db) return;
    const day = key(today());
    let h = 0;
    for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) | 0;
    const stack = err && err.stack ? String(err.stack).split("\n").slice(1, 3).join(" ").trim().slice(0, 160) : "";
    const sv = document.querySelector('script[src*="app"][src*="?v="]'),
      ver = ((sv && sv.getAttribute("src").match(/\?v=(\d+)/)) || [])[1] || "";
    const dev = /iPhone|iPad/.test(navigator.userAgent)
      ? "iPhone"
      : /Android/.test(navigator.userAgent)
        ? "Android"
        : "電腦";
    xRef("errs", `${day}_${(h >>> 0).toString(36)}`)
      .set({ msg, where: String(where || "").slice(0, 80), stack, day, ver, dev, by: myName(), at: nowIso() })
      .catch(() => {});
  } catch (e) {}
}
// 出錯小紅點：最近兩週有還沒看過的錯誤 →「更多」分頁和「設定」上冒一個小紅點，提醒寒冰把設定頁最下面的紀錄拿給 AI 看。
// 只有寒冰看得到（夏夏不用管這個）；打開設定頁就算看過了（記在這支手機）。
const ERR_SEEN_KEY = "love-base-err-seen";
function renderErrDot() {
  if (!store.errs) return;
  const since = key(addDays(today(), -14)),
    recent = store.errs.filter((x) => (x.day || "") >= since).map((x) => x.id);
  let seen = lsJson(ERR_SEEN_KEY, []);
  if (view === "tools" && recent.some((id) => !seen.includes(id))) {
    seen = recent;
    lsSet(ERR_SEEN_KEY, JSON.stringify(seen));
  }
  const on = myName() === NAMES[0] && recent.some((id) => !seen.includes(id));
  document
    .querySelectorAll('[data-c="more"],#subNav a[data-sub="tools"]')
    .forEach((a) => a.classList.toggle("err-dot", on));
}
// 設定頁：最近 14 天有沒有出錯
function renderErrLog() {
  const box = $("errLog");
  if (!box) return;
  const since = key(addDays(today(), -14)),
    list = store.errs.filter((x) => (x.day || "") >= since).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  if (!list.length) {
    box.innerHTML = `${ico("check")}最近兩週網站沒有出錯`;
    box.className = "err-log ok";
    return;
  }
  box.className = "err-log";
  box.innerHTML =
    `<b>${ico("alert")}最近兩週出錯 ${list.length} 次</b>` +
    list
      .slice(0, 5)
      .map(
        (x) =>
          `<span>${esc(shortDate(x.day))}・${esc(x.dev || "")}・${esc(x.by || "")}・v${esc(x.ver || "?")}：${esc(x.msg)}</span>`,
      )
      .join("") +
    `<button type="button" class="btn ghost small" id="errClear">清除紀錄</button>`;
  $("errClear").onclick = () => {
    for (const x of store.errs)
      xRef("errs", x.id)
        .delete()
        .catch(() => {});
    store.errs = [];
    renderErrLog();
    toast("清掉了");
  };
}

// 打開網站閒下來時，先在背景一頁一頁把各分頁畫好（每次手機有空才畫一頁，不搶時間），第一次切過去就不會頓一下
const prerender = new Set();
// 回憶書不先畫：它打開時才去抓那個月的資料（renderBook 沒打開就不畫），先畫會被記成「畫過了」而變空白
const PRE_VIEWS = ["quests", "wishes", "draw", "memories", "ladder", "photos", "calendar"];
function prerenderIdle() {
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 400));
  let i = 0;
  const step = (dl) => {
    // 這次空檔不夠（少於 12 毫秒）就等下一次
    if (dl && dl.timeRemaining && dl.timeRemaining() < 12 && !dl.didTimeout) return idle(step, { timeout: 3000 });
    const v = PRE_VIEWS[i++];
    if (!v) return;
    if (v !== view && $(v)) {
      prerender.add(v);
      safeRun(renderOpen);
      prerender.clear();
      // 順便先排好版（藏著的分頁瀏覽器會記住排好的樣子），第一次切過去就不會頓一下
      const sec = $(v);
      if (sec && CSS.supports && CSS.supports("content-visibility", "hidden")) {
        sec.style.contentVisibility = "visible";
        void sec.offsetHeight;
        sec.style.contentVisibility = "";
      }
    }
    idle(step, { timeout: 3000 });
  };
  idle(step, { timeout: 2500 });
}
function renderOpen() {
  const open = (id) => $(id).classList.contains("open") || prerender.has(id);
  const needRender = (id) => {
    if (!open(id) || renderedVer[id] === renderVer) return false;
    renderedVer[id] = renderVer;
    return true;
  };
  if ((open("today") || open("ladder") || open("tools")) && renderedVer._hud !== renderVer) {
    renderedVer._hud = renderVer;
    safeRun(renderHUD);
  }
  if (needRender("today")) {
    safeRun(renderStreak);
    safeRun(renderXmas);
    safeRun(renderCountdown);
    safeRun(renderToday);
    safeRun(migrateWishPlans);
    safeRun(renderDateToday);
  }
  if (needRender("quests")) {
    safeRun(renderTodayPhotos);
    safeRun(renderDiaryToday);
    safeRun(growAll);
  }
  if (needRender("photos")) safeRun(renderWall);
  if (needRender("calendar")) {
    safeRun(renderCalendar);
    // 每週回顧在月曆頁（星期日最上面是寫這週回顧）
    safeRun(renderSundayReview);
    safeRun(renderReviewsPast);
    if ($("diaryMore").open) safeRun(renderEntries);
  }
  if (needRender("wishes")) {
    safeRun(migrateWishPlans);
    safeRun(renderDates);
    safeRun(renderWishes);
  }
  if (needRender("draw")) {
    safeRun(renderDraw);
    safeRun(renderCustom);
  }
  if (needRender("memories")) safeRun(renderMemories);
  // 時光膠囊在今天頁的浮動卡片裡：卡片開著時資料有變就跟著更新
  if (!$("capPop").hidden) safeRun(renderCapsules);
  if (!$("dayPop").hidden) safeRun(renderDayPop);
  if (!$("otdPop").hidden) safeRun(renderOnThisDay);
  if (!$("lightbox").hidden && lbId) safeRun(renderLbTalk);
  if (!$("memPop").hidden) safeRun(renderMemCard);
  if (!$("giftPop").hidden) safeRun(renderGifts);
  if (!$("searchPop").hidden) safeRun(renderGlobalSearch);

  safeRun(renderErrDot);
  if (needRender("tools")) {
    safeRun(renderErrLog);
    safeRun(renderTrash);
    safeRun(renderPush);
    safeRun(renderOrigState);
    safeRun(renderPicState);
    safeRun(showLastBackup);
  }
  if (needRender("book")) safeRun(renderBook);
}
let renderRaf = 0;
function renderAll() {
  _dayRecs = null;
  _totalXP = null;
  _pairsMap = null;
  _entryMeta = null;
  renderVer++;
  if (!booted) {
    renderOpen();
    return;
  }
  if (renderRaf) return;
  renderRaf = requestAnimationFrame(() => {
    renderRaf = 0;
    renderOpen();
  });
}
function saveLocal() {
  if (!lsSet(LS, JSON.stringify({ entries, ...store, trash }))) {
    toast("這台裝置的儲存空間滿了，剛剛的內容沒有存到");
  }
}
function loadLocal() {
  const s = lsJson(LS);
  if (s) {
    entries = s.entries || [];
    Object.keys(store).forEach((c) => (store[c] = s[c] || []));
    if (s.trash) Object.assign(trash, s.trash);
  }
}

function bindSearch(id, render) {
  const inp = $(id),
    clr = inp && inp.parentNode ? inp.parentNode.querySelector(".search-x") : null,
    run = debounce(render);
  if (!inp) return;
  const sync = () => {
    if (clr) clr.hidden = !inp.value;
  };
  inp.addEventListener("input", (ev) => {
    sync();
    if (!ev.isComposing) run();
  });
  inp.addEventListener("compositionend", () => {
    sync();
    run();
  });
  if (clr) {
    clr.onmousedown = (ev) => ev.preventDefault();
    clr.onclick = () => {
      inp.value = "";
      sync();
      render();
      inp.focus();
    };
  }
  sync();
}
bindSearch("wSearch", renderWishes);
bindSearch("dSearch", renderEntries);
bindSearch("lSearch", renderLog);
bindSearch("phSearch", renderWall);
bindSearch("gsInput", renderGlobalSearch);
$("filter")
  .querySelectorAll("button")
  .forEach(
    (b) =>
      (b.onclick = () => {
        who = b.dataset.w;
        $("filter")
          .querySelectorAll("button")
          .forEach((x) => x.setAttribute("aria-pressed", x === b));
        renderEntries();
      }),
  );
$("dDate").value = key(today());
$("capDate").min = key(addDays(today(), 1));
$("capDate").value = key(nextAnniv());
renderHearts();
renderInstall();
showLastBackup();
restoreDraft();
restoreCapDraft();
// 用 #頁面 的網址打開（例如點推播通知）時，瀏覽器會自己跳到那個區塊，把上面的標題擠出畫面；改成從頁面最上面開始
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
openFor(location.hash.slice(1) || "today");
addEventListener(
  "load",
  () => {
    // 網址指到頁面中間的區塊（例如 #trash、#calendar:日期）時，不要再拉回最上面
    const h = location.hash.slice(1),
      target = h && !h.startsWith("calendar:") && document.getElementById(h);
    if (!h.startsWith("calendar:") && (!target || target.tagName === "SECTION")) restoreScroll(view);
    // 瀏覽器不會再自己跳到 #區塊 了，拿掉 no-anchor（之後點「看那天」等等的捲動照常）
    requestAnimationFrame(() => document.documentElement.classList.remove("no-anchor"));
  },
  { once: true },
);
booted = true;
// 網路很慢、遲遲等不到 load 時，最多 3 秒就拿掉 no-anchor，不擋住之後的捲動
setTimeout(() => document.documentElement.classList.remove("no-anchor"), 3000);
// 開場動畫：等這支程式跑完、手機有空了才開始播（sp-go），不然慢的手機在載入程式時動畫會卡住、數字一口氣跳完
// 流程：開始播 1.3 秒後（首頁資料還沒到就最多再等 1.5 秒）卡片飛到首頁的數字 → 飛完 0.55 秒才收掉（一個接一個，不會擠在一起）
safeRun(splashFaces);
safeRun(bootPals);
if (window.__spGo) window.__spGo();
(function endBoot() {
  if (!R.classList.contains("sp-go")) return requestAnimationFrame(endBoot);
  const sp = $("splash");
  if (!sp || sp.hidden || !R.classList.contains("boot-in")) {
    R.classList.remove("boot-in");
    return;
  }
  splashFly(sp);
})();
// 卡片飛到首頁的數字再收掉（第一次打開、和「每次打開」從背景回來時共用）
// 開場時對方有新動態（想你、抱回來、日記、照片、回應）就把底下那句話換掉，多停一下讓人看到
function splashNews() {
  if (!db || !seenMs) return "";
  const me = myName(),
    fresh = (x) => x.by && x.by !== me && x.at && new Date(x.at).getTime() > seenMs,
    miss = store.hugs.filter((h) => h.by && h.by !== me && !h.backAt),
    back = store.hugs.filter((h) => h.by === me && h.backBy && new Date(h.backAt).getTime() > seenMs),
    es = entries.filter(fresh),
    ps = photos.filter(fresh),
    rs = store.replies.filter(fresh);
  if (miss.length) return `${nameOf(miss[0].by)}${miss.some((h) => h.sup) ? "超級想你" : "在想你"}`;
  if (back.length) return `${nameOf(back[0].backBy)}抱了你一下`;
  if (es.length) return `${nameOf(es[0].by)}寫了新日記`;
  if (ps.length) return `${nameOf(ps[0].by)}傳了 ${ps.length} 張新照片`;
  if (rs.length) return `${nameOf(rs[0].by)}回應了你`;
  return "";
}
function splashFly(sp) {
  const t0 = Date.now();
  let news = false,
    acted = false,
    done = false,
    tm = 0;
  // 點一下就跳過：不等資料、不等新動態，數字直接跳到今天
  sp.onclick = () => {
    if (done || sp.hidden) return;
    clearTimeout(tm);
    const el = $("splashNum");
    if (el) el.textContent = Math.max(1, Math.round((today() - LOVE_START) / 864e5) + 1);
    fly(true);
  };
  const fly = (skip) => {
    if (sp.hidden || done) return;
    if (!skip && !dataReady && Date.now() - t0 < 2800) return (tm = setTimeout(fly, 120));
    if (!skip && !acted) {
      acted = true;
      if (splashAct(sp)) return (tm = setTimeout(fly, 1500));
    }
    const sub = $("splashSub"),
      txt = !skip && !news && !R.classList.contains("sp-day") ? splashNews() : "";
    if (txt && sub) {
      news = true;
      if (!sub.dataset.t) sub.dataset.t = sub.textContent;
      sub.innerHTML = ico("heart") + esc(txt);
      sub.classList.add("news");
      return (tm = setTimeout(fly, 1300));
    }
    done = true;
    // 首頁的數字還沒畫出來就飛到首頁卡片上面那一段
    const card = sp.querySelector(".splash-card"),
      num = document.querySelector("#anniv .num"),
      target = num && num.getBoundingClientRect().width ? num : $("top");
    if (card && target && view === "today") {
      const a = card.getBoundingClientRect(),
        r = target.getBoundingClientRect(),
        b = target === num ? r : { left: r.left, width: r.width * 0.6, top: r.top + 60, height: 60 };
      if (b.width && b.top < innerHeight) {
        sp.style.setProperty("--fx", Math.round(b.left + b.width / 2 - (a.left + a.width / 2)) + "px");
        sp.style.setProperty("--fy", Math.round(b.top + b.height / 2 - (a.top + a.height / 2)) + "px");
      }
    }
    // 首頁不用再等自己的進場動畫（資料到時重畫會讓動畫重來、整頁透明），卡片飛進去時首頁已經在了
    R.classList.remove("boot-in");
    requestAnimationFrame(() => {
      sp.classList.add("out");
      setTimeout(() => (sp.hidden = true), 560);
    });
  };
  tm = setTimeout(fly, 1300);
}
// 開場動畫選「每次打開」：從背景回到網站（回桌面再點開、切換 App 回來）也重播一次。
// 離開時就先把開場畫面蓋上（暫停著），回來直接從頭播，不會先閃一下首頁；
// 離開前 1.2 秒內有點網站裡的東西（選照片、分享、下載、開連結）就不算，回來不播
let lastTapAt = 0;
document.addEventListener("pointerdown", () => (lastTapAt = Date.now()), { passive: true, capture: true });
document.addEventListener("visibilitychange", () => {
  const sp = $("splash");
  if (!sp || !booted || R.classList.contains("boot-in") || lsGet("love-base-splash-mode") !== "always") return;
  if (document.hidden) {
    if (Date.now() - lastTapAt < 1200 || !$("gate").hidden || !$("lightbox").hidden) return;
    sp.classList.remove("out");
    sp.style.removeProperty("--fx");
    sp.style.removeProperty("--fy");
    sp.classList.add("sp-wait");
    sp.classList.remove("st-miss", "st-both", "st-apart", "st-from1", "st-from2");
    sp.querySelector(".sn-h")?.remove();
    splashFaces();
    sp.hidden = false;
    const sub = $("splashSub");
    if (sub && sub.classList.contains("news")) {
      sub.classList.remove("news");
      sub.textContent = sub.dataset.t || "我們的戀愛遊戲基地";
    }
    const num = $("splashNum");
    if (num) {
      num.classList.remove("pop");
      num.textContent = 1;
    }
    return;
  }
  if (sp.hidden || !sp.classList.contains("sp-wait")) return;
  requestAnimationFrame(() => {
    sp.classList.remove("sp-wait");
    splashCount();
    splashFly(sp);
  });
});
// 「在一起第 N 天」從 1 跳到 N，最後彈一下（第一次打開的版本寫在 index.html）
function splashCount() {
  const el = $("splashNum"),
    n = Math.round((today() - LOVE_START) / 864e5) + 1;
  if (!el) return;
  if (n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = Math.max(1, n);
    return;
  }
  const t0 = performance.now() + 250;
  const step = (now) => {
    const k = Math.max(0, Math.min(1, (now - t0) / 850));
    el.textContent = Math.max(1, Math.round(1 + (n - 1) * (1 - Math.pow(1 - k, 3))));
    if (k < 1) requestAnimationFrame(step);
    else el.classList.add("pop");
  };
  requestAnimationFrame(step);
}
