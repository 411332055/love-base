/* ===== 外觀、選單、版面與手勢 ===== */
// 外觀與版面：都存在這台裝置，兩個人可以各自設定
const LAYOUT_KEY = "love-base-layout";
const CATS = [
  { id: "today", secs: ["today"] },
  { id: "diary", secs: ["quests"] },
  { id: "play", secs: ["draw", "wishes"] },
  { id: "memory", secs: ["calendar", "photos", "memories", "book"] },
  { id: "more", secs: ["ladder", "rules", "tools"] },
];
const SEC_IC = {
  draw: "dice",
  wishes: "calendar",
  calendar: "calendar",
  photos: "photo",
  memories: "history",
  book: "book",
  ladder: "trophy",
  rules: "list",
  tools: "more",
};
const SEC_META = {
  draw: ["抽題"],
  wishes: ["約會"],
  calendar: ["月曆"],
  photos: ["照片"],
  memories: ["回顧"],
  book: ["回憶書"],
  ladder: ["成就"],
  rules: ["規則"],
  tools: ["設定"],
};
const SEC_DEFAULT = Object.keys(SEC_META).filter((id) => id !== "tools");
let view = "today";
const lastSub = {};
function loadLayout() {
  const v = lsJson(LAYOUT_KEY);
  const order = (v?.order || []).filter((id) => SEC_DEFAULT.includes(id));
  return {
    order: [...order, ...SEC_DEFAULT.filter((id) => !order.includes(id))],
    hidden: (v?.hidden || []).filter((id) => SEC_DEFAULT.includes(id)),
  };
}
let layout = loadLayout();
function catSecs(c) {
  const rank = (id) => {
    const i = layout.order.indexOf(id);
    return i < 0 ? 99 : i;
  };
  return c.secs.filter((id) => !layout.hidden.includes(id)).sort((a, b) => rank(a) - rank(b));
}
function renderNav() {
  const cur = CATS.find((c) => c.secs.includes(view)),
    secs = catSecs(cur),
    sub = $("subNav"),
    keyStr = secs.length < 2 ? "" : secs.join(",");
  sub.hidden = secs.length < 2;
  if (sub.dataset.secs !== keyStr) {
    sub.dataset.secs = keyStr;
    sub.innerHTML =
      secs.length < 2 ? "" : secs.map((id) => `<a href="#${id}" data-sub="${id}">${SEC_META[id][0]}</a>`).join("");
  }
  sub.querySelectorAll("a[data-sub]").forEach((a) => {
    a.setAttribute("aria-current", a.dataset.sub === view);
  });
  sub.style.setProperty("--sub-n", secs.length || 1);
  if (!sub.classList.contains("dragging")) sub.style.setProperty("--sub-i", Math.max(0, secs.indexOf(view)));
  const visCats = CATS.filter((x) => catSecs(x).length),
    tb = $("tabBar"),
    draggingTb = tb.classList.contains("dragging");
  document.querySelectorAll("[data-c]").forEach((a) => {
    const c = CATS.find((x) => x.id === a.dataset.c);
    a.hidden = !catSecs(c).length;
    if (!draggingTb || !a.closest("#tabBar")) a.setAttribute("aria-current", c === cur);
  });
  tb.style.setProperty("--tab-n", visCats.length || 1);
  if (!draggingTb) tb.style.setProperty("--tab-i", Math.max(0, visCats.indexOf(cur)));
  if (typeof renderErrDot === "function") safeRun(renderErrDot);
}
function applyLayout() {
  layout.order.forEach((id) => {
    $(id).hidden = layout.hidden.includes(id);
  });
  if ($(view).hidden) setView("today");
  else renderNav();
}
// 區塊順序：按住左邊的把手上下拖到想要的位置（手指、滑鼠都可以）；把手聚焦時鍵盤上下鍵也能移
function renderLayoutList() {
  const box = $("layoutList");
  box.innerHTML = layout.order
    .map((id) => {
      const [label] = SEC_META[id],
        off = layout.hidden.includes(id);
      return (
        `<div class="citem lay-row${off ? " off" : ""}" data-lay="${id}">` +
        `<button type="button" class="lay-grip" aria-label="拖曳排序：${label}（也可以按上下鍵）">${ico("grip")}</button>` +
        `<span>${ico(SEC_IC[id] || "list")}${label}</span><div class="layout-acts">` +
        `<button class="btn ghost" type="button" data-toggle="${id}" aria-pressed="${off}" aria-label="${off ? "顯示" : "隱藏"}` +
        ` ${label}">${off ? "顯示" : "隱藏"}</button></div></div>`
      );
    })
    .join("");
  box.querySelectorAll("[data-toggle]").forEach(
    (b) =>
      (b.onclick = () => {
        const id = b.dataset.toggle;
        layout.hidden = layout.hidden.includes(id) ? layout.hidden.filter((x) => x !== id) : [...layout.hidden, id];
        commitLayout();
        box.querySelector(`[data-toggle="${id}"]`)?.focus();
      }),
  );
  box.querySelectorAll(".lay-grip").forEach((g) => {
    const id = g.parentElement.dataset.lay;
    g.onkeydown = (ev) => {
      const d = ev.key === "ArrowUp" ? -1 : ev.key === "ArrowDown" ? 1 : 0,
        i = layout.order.indexOf(id);
      if (!d || i + d < 0 || i + d >= layout.order.length) return;
      ev.preventDefault();
      layout.order.splice(i, 1);
      layout.order.splice(i + d, 0, id);
      commitLayout();
      box.querySelector(`[data-lay="${id}"] .lay-grip`)?.focus();
    };
    g.onpointerdown = (ev) =>
      dragSort(ev, box, ".lay-row", g.parentElement, (from, to) => {
        layout.order.splice(to, 0, layout.order.splice(from, 1)[0]);
        commitLayout();
      });
  });
  if ($("layoutState"))
    $("layoutState").textContent = layout.hidden.length ? `隱藏 ${layout.hidden.length} 項` : "全部顯示";
}
// 拖曳排序（區塊順序、約會行程共用）：拿起來的那一列跟著手指走，其他列滑開讓位，放開才呼叫 onDrop(原本第幾個, 放到第幾個)
function dragSort(ev, box, rowSel, row, onDrop) {
  if (ev.button > 0) return;
  ev.preventDefault();
  const rows = [...box.querySelectorAll(":scope>" + rowSel)],
    from = rows.indexOf(row),
    rects = rows.map((r) => r.getBoundingClientRect()),
    gap = rects[1] ? Math.max(0, rects[1].top - rects[0].bottom) : 0,
    h = rects[from].height + gap,
    y0 = ev.clientY;
  let to = from,
    raf = 0,
    dy = 0;
  row.classList.add("lifting");
  box.classList.add("dragging");
  haptic(12);
  try {
    (ev.currentTarget || ev.target).setPointerCapture(ev.pointerId);
  } catch (e) {}
  const paint = () => {
    raf = 0;
    row.style.transform = `translate3d(0,${dy.toFixed(1)}px,0)`;
    // 往上拖：拿起來那列的上緣過了某一列的一半就換；往下拖：下緣過了一半就換（每一列高度不一樣也準）
    const top = rects[from].top + dy,
      bot = rects[from].bottom + dy;
    let n = from;
    rects.forEach((r, i) => {
      if (i < from && top < r.top + r.height / 2) n = Math.min(n, i);
      if (i > from && bot > r.top + r.height / 2) n = Math.max(n, i);
    });
    if (n !== to) {
      to = n;
      sliderTick();
    }
    rows.forEach((r, i) => {
      if (r === row) return;
      const shift = from < to && i > from && i <= to ? -h : from > to && i < from && i >= to ? h : 0;
      r.style.transform = shift ? `translate3d(0,${shift}px,0)` : "";
    });
  };
  const move = (e) => {
    const first = rects[0].top - rects[from].top,
      lastR = rects[rects.length - 1].bottom - rects[from].bottom;
    dy = Math.max(first - 8, Math.min(lastR + 8, e.clientY - y0));
    if (!raf) raf = requestAnimationFrame(paint);
  };
  const up = () => {
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
    cancelAnimationFrame(raf);
    // 拿起來的那列滑進空位（每一列高度不一樣：往下放就對齊目標那列的底，往上放就對齊頂）
    const end = to > from ? rects[to].bottom - rects[from].bottom : to < from ? rects[to].top - rects[from].top : 0;
    row.style.transition = "transform .18s cubic-bezier(.22,1,.36,1)";
    row.style.transform = `translate3d(0,${end.toFixed(1)}px,0)`;
    setTimeout(() => {
      rows.forEach((r) => (r.style.transform = r.style.transition = ""));
      row.classList.remove("lifting");
      box.classList.remove("dragging");
      if (to !== from) onDrop(from, to);
    }, 190);
  };
  addEventListener("pointermove", move);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
}

function commitLayout() {
  lsSet(LAYOUT_KEY, JSON.stringify(layout));
  applyLayout();
  renderLayoutList();
  renderAll();
}
$("layoutReset").onclick = () => {
  lsDel(LAYOUT_KEY);
  layout = loadLayout();
  applyLayout();
  renderLayoutList();
  renderAll();
  toast("版面恢復預設了");
};
function bindSeg(id, store_, get, apply) {
  const seg = $(id),
    paint = () => seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === get()));
  seg.querySelectorAll("button").forEach(
    (b) =>
      (b.onclick = () => {
        apply(b.dataset.v);
        lsSet(store_, b.dataset.v);
        sliderTick();
        paint();
        renderChart();
      }),
  );
  paint();
}
const R = document.documentElement;
function syncThemeMeta() {
  const t = R.dataset.theme,
    dark = t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches),
    c = dark ? "#0d0811" : "#fff5f8";
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.removeAttribute("media");
    m.content = c;
  });
}
bindSeg(
  "hRange",
  "love-base-hrange",
  () => hRange,
  (v) => (hRange = v),
);
bindSeg(
  "segTheme",
  "love-base-theme",
  () => R.dataset.theme || "system",
  (v) => {
    if (v === "system") delete R.dataset.theme;
    else R.dataset.theme = v;
    syncThemeMeta();
  },
);
syncThemeMeta();
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncThemeMeta);
bindSeg(
  "segFont",
  "love-base-font",
  () => R.dataset.font || "m",
  (v) => {
    R.dataset.font = v;
  },
);
// 偏好列摘要與震動細節連動：關閉震動時隱藏強度與測試按鈕
function syncPrefsUI() {
  if ($("hapticExtra")) $("hapticExtra").hidden = !hapticOn;
  if ($("prefsState"))
    $("prefsState").textContent =
      `${hapticOn ? "震動開" : "震動關"} · ${lsGet("love-base-splash-mode") === "always" ? "每次開場" : "一天一次"}`;
}
// 開場動畫：預設一天播一次；選「每次打開」就每次打開網站都播（判斷寫在 index.html 開頭的小程式）
bindSeg(
  "segSplash",
  "love-base-splash-mode",
  () => (lsGet("love-base-splash-mode") === "always" ? "always" : "daily"),
  (v) => {
    lsSet("love-base-splash-mode", v);
    syncPrefsUI();
  },
);
bindSeg(
  "segOrigPre",
  "love-base-orig-pre",
  () => String(origPreDays() || "off"),
  () => {
    prefetchPartnerOrigs.at = 0;
  },
);
// 33：晚上提醒時間存在雲端（每天自動提醒的程式要讀），兩個人各自設定
function evePref() {
  return store.prefs.find((x) => x.id === myName())?.eve || "21";
}
function paintEve() {
  $("segEve")
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === evePref())));
}
$("segEve")
  .querySelectorAll("button")
  .forEach(
    (b) =>
      (b.onclick = async () => {
        const me = myName(),
          v = b.dataset.v,
          old = store.prefs.find((x) => x.id === me),
          before = old ? { ...old } : null;
        if (!db) return toast("要先連上雲端才能設定");
        if (old) old.eve = v;
        else store.prefs.push({ id: me, eve: v });
        paintEve();
        sliderTick();
        try {
          await commit(xRef("prefs", me).set({ eve: v, by: me, at: nowIso() }, { merge: true }));
          toast(v === "off" ? "晚上不提醒了" : `晚上 ${v}:00 還沒寫就提醒你`);
        } catch (e) {
          store.prefs = store.prefs.filter((x) => x.id !== me);
          if (before) store.prefs.push(before);
          paintEve();
          toast(NOSAVE);
        }
      }),
  );
// 測試震動：按下去直接震，並顯示是卡在瀏覽器還是手機設定
$("hapticTest").onclick = () => {
  let res = "這個瀏覽器不支援震動";
  try {
    if (navigator.vibrate) res = navigator.vibrate([200, 100, 200]) ? "已經叫手機震了" : "被瀏覽器擋下來";
    else if (isIOS) {
      iosHaptic();
      res = "已觸發 iPhone 震動";
    }
  } catch (e) {
    res = "發生錯誤";
  }
  $("hapticInfo").textContent =
    `${res} · 震動開關：${hapticOn ? "開" : "關"} · 強度：${{ light: "輕", mid: "中", strong: "強" }[hapticLv]}`;
};
bindSeg(
  "segHapticLv",
  HAPTIC_LV_KEY,
  () => hapticLv,
  (v) => {
    hapticLv = HAPTIC_LV[v] ? v : "mid";
    syncPrefsUI();
    if (hapticOn) haptic(18);
  },
);
bindSeg(
  "segHaptic",
  HAPTIC_KEY,
  () => (hapticOn ? "on" : "off"),
  (v) => {
    hapticOn = v !== "off";
    syncPrefsUI();
    if (hapticOn) haptic(18);
  },
);
syncPrefsUI();
// 設定頁手風琴：點擊展開某一列時自動收合其他同層設定列，避免頁面越拉越長
document.querySelectorAll("#tools .set-group > details.rules > summary").forEach((s) => {
  s.addEventListener("click", () => {
    const cur = s.parentElement;
    if (cur.open) return;
    document.querySelectorAll("#tools .set-group > details.rules[open]").forEach((d) => {
      if (d !== cur) d.open = false;
    });
  });
});
applyLayout();
renderLayoutList();

// 一次只顯示一個區塊：底部分頁或側邊欄選分類，分類裡用上方的小標籤切換
// 每一頁記住滑到哪裡，切回來時停在原本的位置
const scrollPos = {};
// 真的在畫面上（不是藏起來的分頁裡）：沒在看的分頁現在是「先排好版、藏起來」，量得到位置但看不到
// 右下角圓鈕（.fab：想你愛心、挑一件）：往下滑時收起來，停下來 0.7 秒或往上滑再出來
// 換頁時網站自己捲動（回到那頁上次的位置）不算，所以換頁後 0.5 秒內不理（fabQuietUntil）
const FAB_STEP_PX = 4,
  FAB_TOP_PX = 40,
  FAB_BACK_MS = 700,
  FAB_QUIET_MS = 500;
let fabY = scrollY,
  fabT = 0,
  fabQuietUntil = 0;
// 約會頁右下角「挑一件」圓鈕：當「想一起做的事」的「記下來」按鈕剛好在右下角附近時，先縮起來讓位
function syncFabDodge() {
  const wp = $("wPick");
  if (!wp || wp.hidden || view !== "wishes") {
    wp?.classList.remove("fab-dodge");
    return;
  }
  const btn = document.querySelector("#wishForm button[type=submit]");
  if (!btn) return;
  const r = btn.getBoundingClientRect(),
    near = r.height > 0 && r.bottom > innerHeight - 165 && r.top < innerHeight - 40;
  wp.classList.toggle("fab-dodge", near);
}
// 照片牆或全部日記展開後往下滑超過一定距離才顯示「回到最上面」小圓鈕
const PH_TOP_SHOW_PX = 480;
function syncPhTop() {
  const b = $("phTop");
  if (!b) return;
  const ok = view === "photos" || (view === "calendar" && $("diaryMore")?.open);
  b.hidden = !(ok && scrollY > PH_TOP_SHOW_PX);
}
if ($("diaryMore")) $("diaryMore").addEventListener("toggle", syncPhTop);
if ($("phTop"))
  $("phTop").onclick = () => {
    haptic(12);
    scrollTo({ top: 0, behavior: "smooth" });
  };
addEventListener(
  "scroll",
  () => {
    const y = scrollY,
      root = document.documentElement;
    syncFabDodge();
    syncPhTop();
    if (Date.now() < fabQuietUntil) {
      fabY = y;
      return;
    }
    if (y > fabY + FAB_STEP_PX && y > FAB_TOP_PX) root.classList.add("fab-away");
    else if (y < fabY - FAB_STEP_PX) root.classList.remove("fab-away");
    fabY = y;
    clearTimeout(fabT);
    fabT = setTimeout(() => root.classList.remove("fab-away"), FAB_BACK_MS);
  },
  { passive: true },
);
function shownNow(el) {
  return !!el && el.offsetParent !== null && !el.closest(".wrap>section:not(.current)");
}
function setView(id) {
  const sec = $(id);
  if (!sec || sec.hidden || !CATS.some((c) => c.secs.includes(id))) id = "today";
  if (booted && id !== view) sliderTick();
  const changed = id !== view;
  if (booted && changed && view) {
    scrollPos[view] = scrollY;
    entryMenuOpen = "";
  }
  // 換頁方向：往右邊的分頁走，內容從右邊滑進來；往左就從左邊
  if (booted && changed && view) {
    const order = CATS.flatMap((x) => x.secs);
    const root = document.documentElement;
    root.dataset.dir = order.indexOf(id) > order.indexOf(view) ? "f" : "b";
  }
  view = id;
  const c = CATS.find((x) => x.secs.includes(id));
  lastSub[c.id] = id;
  document.documentElement.dataset.view = c.id; // 大分頁（底部導覽列那五個）
  document.documentElement.dataset.sec = id; // 大分頁裡的哪一頁（例如互動裡的約會 wishes）
  document.documentElement.classList.remove("fab-away");
  fabQuietUntil = Date.now() + FAB_QUIET_MS;
  requestAnimationFrame(() => {
    syncFabDodge();
    syncPhTop();
  });
  document.querySelectorAll(".wrap>section").forEach((x) => {
    const on = x.id === id;
    if (on && !x.classList.contains("current")) x.classList.remove("settled");
    x.classList.toggle("current", on);
    x.classList.toggle("open", on);
  });
  // 換頁時卡片一張接一張滑進來；滑完（或剛打開網站，開場已經有自己的動畫）就標成 settled，之後重畫不會再播一次
  clearTimeout(setView.t);
  const cur = $(id);
  if (!booted) cur.classList.add("settled");
  else setView.t = setTimeout(() => cur.classList.add("settled"), 650);
  renderNav();
  renderOpen();
  // 進到日記頁就算看過對方今天的日記（照片要停在對方那邊才算），今天頁的提醒跟著消失
  if (id === "quests" && db && dataReady) {
    const had = partnerNew();
    markPartnerSeen(phWho === "other" ? "all" : "diary");
    if (had.pics.length && phWho === "other") renderTodayPhotos();
    renderNewNudge();
  }
  if (booted && changed) restoreScroll(id);
}
function restoreScroll(id) {
  const y = scrollPos[id] || 0;
  scrollTo(0, y);
  // 內容還在畫時頁面可能不夠長，等畫好再捲一次
  if (y) requestAnimationFrame(() => requestAnimationFrame(() => view === id && scrollTo(0, y)));
}
let pendingCalTarget = "";
let pendingNavTarget = "";
function flashEl(el) {
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: "smooth" });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}
function focusCalTarget(d) {
  if (view !== "calendar" || calDay !== d) return;
  document.documentElement.classList.remove("no-anchor");
  renderCalendar();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const box = $("calDetail");
      if (!box) return;
      box.scrollIntoView({ block: "start", behavior: "smooth" });
      box.classList.remove("flash");
      void box.offsetWidth;
      box.classList.add("flash");
    }),
  );
}
// 點日記／照片推播通知時直接跳到那一篇日記或打開那張大圖
async function focusNavTarget(target) {
  document.documentElement.classList.remove("no-anchor");
  if (target.startsWith("entry:")) {
    const eid = target.slice(6),
      ent = entries.find((x) => x.id === eid);
    if (!ent) return setView("quests");
    if (ent.date === key(today())) {
      setView("quests");
      renderDiaryToday();
      requestAnimationFrame(() => flashEl(document.querySelector(`#diaryToday [data-eid="${CSS.escape(eid)}"]`)));
    } else {
      calMonth = ent.date.slice(0, 7);
      calDay = ent.date;
      setView("calendar");
      renderCalendar();
      requestAnimationFrame(() => flashEl(document.querySelector(`#calDetail [data-eid="${CSS.escape(eid)}"]`)));
    }
    return;
  }
  if (target.startsWith("photo:")) {
    const pid = target.slice(6);
    let p = findPhoto(pid);
    if (!p && db) {
      try {
        const snap = await db.collection("photos").doc(pid).get();
        if (snap.exists) {
          p = { id: snap.id, ...snap.data() };
          if (!p.trashed && !calPhotos.some((x) => x.id === p.id)) calPhotos.push(p);
        }
      } catch (e) {}
    }
    if (!p) return setView("photos");
    setView(p.date === key(today()) && !p.entry ? "quests" : "photos");
    requestAnimationFrame(() => openPhoto(pid));
  }
}
function openFor(id, noScroll) {
  closePop(undefined, true);
  if (typeof id === "string" && (id.startsWith("entry:") || id.startsWith("photo:"))) {
    if (!dataReady) {
      pendingNavTarget = id;
      setView(id.startsWith("photo:") ? "photos" : "quests");
      return;
    }
    focusNavTarget(id);
    return;
  }
  // 時光膠囊現在是今天頁上的浮動卡片（通知、提醒連過來時也一樣）
  if (id === "capsule") {
    setView("today");
    openCapsule();
    return;
  }
  // 「一個月前的今天」早上的推播連過來
  if (id === "otd") {
    setView("today");
    renderOnThisDay();
    openPop("otdPop");
    return;
  }
  let calTarget = "";
  if (typeof id === "string" && id.startsWith("calendar:")) {
    const d = id.slice(9);
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
      calTarget = d;
      calMonth = d.slice(0, 7);
      calDay = d;
    }
    id = "calendar";
  }
  const el = $(id),
    sec = el && el.closest("section");
  if (!sec) {
    setView("today");
    if (!noScroll) scrollTo(0, 0);
    return;
  }
  setView(sec.id);
  if (calTarget && view === "calendar") renderCalendar();
  for (let d = el.closest("details"); d; d = d.parentElement?.closest("details")) d.open = true;
  if (noScroll) return;
  // 要捲到頁面中間某個位置（例如「看那天」）時，開站時擋住瀏覽器自己跳的 no-anchor 先拿掉
  const letScroll = () => document.documentElement.classList.remove("no-anchor");
  if (calTarget) {
    if (!dataReady) {
      pendingCalTarget = calTarget;
      return;
    }
    letScroll();
    // 指定某一天：捲到那天的日記和照片，並閃一下讓人知道在哪
    scrollTo(0, 0);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const box = $("calDetail");
        box.scrollIntoView({ block: "start", behavior: "smooth" });
        box.classList.remove("flash");
        void box.offsetWidth;
        box.classList.add("flash");
      }),
    );
    return;
  }
  if (el === sec) restoreScroll(sec.id);
  else {
    letScroll();
    el.scrollIntoView({ block: "start" });
  }
}
document.addEventListener("click", (ev) => {
  const a = ev.target.closest('a[href^="#"]');
  if (!a) return;
  ev.preventDefault();
  const c = a.dataset.c && CATS.find((x) => x.id === a.dataset.c),
    secs = c && catSecs(c),
    id = c ? (secs.includes(lastSub[c.id]) ? lastSub[c.id] : secs[0]) : a.getAttribute("href").slice(1);
  if (id === view && scrollY > 10) {
    haptic(14);
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    return;
  }
  openFor(id);
  history.pushState(null, "", "#" + id);
});
window.addEventListener("popstate", () => {
  if (!$("recap").hidden) {
    stopRecap();
    return;
  }
  if (!$("slideshow").hidden) {
    stopShow();
    return;
  }
  if (!$("lightbox").hidden) {
    closePhoto();
    return;
  }
  if (popBacking) {
    popBacking = false;
    return;
  }
  if (openPops().length) {
    closePop(undefined, true);
    return;
  }
  openFor(location.hash.slice(1) || "today");
});
// 手機打字跳出鍵盤時自動藏起底部導覽列，避免被鍵盤頂起擋住畫面或誤觸
(() => {
  const isTextField = (el) => {
    if (!el) return false;
    if (el.tagName === "TEXTAREA") return true;
    if (el.tagName !== "INPUT") return false;
    return !/^(checkbox|radio|file|hidden|button|submit|reset|date|time|color|range)$/i.test(el.type || "text");
  };
  const isActiveTextField = () => {
    const el = document.activeElement;
    return isTextField(el) && el.isConnected && shownNow(el);
  };
  let kbTimer = 0;
  const syncKb = () => {
    clearTimeout(kbTimer);
    kbTimer = setTimeout(() => {
      if (!isActiveTextField()) document.documentElement.classList.remove("kb-open");
    }, 80);
  };
  document.addEventListener("focusin", (ev) => {
    if (!isTextField(ev.target)) return;
    clearTimeout(kbTimer);
    document.documentElement.classList.add("kb-open");
  });
  document.addEventListener("focusout", syncKb);
  document.addEventListener("submit", syncKb, true);
  window.addEventListener("blur", syncKb);
  window.addEventListener("hashchange", syncKb);
  window.addEventListener("popstate", syncKb);
  document.addEventListener("visibilitychange", syncKb);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", syncKb);
  // 鍵盤高度：手機鍵盤是蓋在畫面上（網頁本身不變矮），用看得到的範圍算出被蓋住多少，讓浮動卡片停在鍵盤上面
  const vv = window.visualViewport;
  const lift = () => {
    const kb = vv ? Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) : 0;
    R.style.setProperty("--kb", (kb > 60 ? kb : 0) + "px");
    R.classList.toggle("kb-up", kb > 60); // 真的有鍵盤才移版面（電腦點輸入框不會動）
  };
  if (vv) {
    vv.addEventListener("resize", lift);
    vv.addEventListener("scroll", lift);
  }
  // 在浮動卡片裡點輸入框：等鍵盤出來後，把卡片捲到看得到這一格和它的送出按鈕
  document.addEventListener("focusin", (ev) => {
    const card = isTextField(ev.target) && ev.target.closest(".pop-card, .gate");
    if (!card) return;
    setTimeout(() => {
      if (document.activeElement !== ev.target) return;
      lift();
      const btn = ev.target.form && ev.target.form.querySelector('[type="submit"]'),
        f = ev.target.getBoundingClientRect(),
        c = card.getBoundingClientRect();
      // 輸入框和送出按鈕一起放得下才捲到按鈕，不然只確保輸入框看得到
      const visH = Math.min(c.bottom, vv ? vv.height + vv.offsetTop : innerHeight) - Math.max(c.top, 0),
        both = btn && !btn.hidden && btn.getBoundingClientRect().bottom - f.top < visH - 24;
      (both ? btn : ev.target).scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 350);
  });
  document.addEventListener("focusout", () => setTimeout(lift, 120));
})();
function activateCat(cid, noScroll) {
  const c = CATS.find((x) => x.id === cid);
  if (!c) return;
  const secs = catSecs(c);
  if (!secs.length) return;
  if (CATS.find((x) => x.secs.includes(view)) === c) return;
  const id = secs.includes(lastSub[c.id]) ? lastSub[c.id] : secs[0];
  openFor(id, noScroll);
  history.replaceState(null, "", "#" + id);
}
// 拖曳選單時頁面是在手指移動中切換的，iPhone 只在手指放開時才允許震動，所以放開時補震一下
let dragFrom = null;
function dragEndTick() {
  sliderDragEndTick(dragFrom !== null && dragFrom !== view);
  dragFrom = null;
}
function bindNavDrag(navId, padPx, itemSel, itemAttr, propI, getItems, onHover, onEndExtra) {
  const nav = $(navId);
  let timer = 0,
    pending = null,
    rect = null,
    items = null,
    lastIdx = -1,
    raf = 0,
    curX = 0;
  nav.addEventListener(
    "touchstart",
    () => {
      dragFrom = view;
      rect = nav.getBoundingClientRect();
      items = getItems();
      lastIdx = -1;
    },
    { passive: true },
  );
  nav.addEventListener(
    "touchmove",
    (ev) => {
      const t = ev.touches[0];
      if (!t) return;
      ev.preventDefault();
      curX = t.clientX;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = rect || (rect = nav.getBoundingClientRect()),
          list = items || (items = getItems()),
          n = list.length || 1,
          w = (r.width - padPx * 2) / n,
          pos = Math.max(0, Math.min(n - 1, (curX - r.left - padPx - w / 2) / w)),
          idx = Math.max(0, Math.min(n - 1, Math.floor((curX - r.left - padPx) / w)));
        nav.classList.add("dragging");
        nav.style.setProperty(propI, pos.toFixed(3));
        if (idx !== lastIdx) {
          lastIdx = idx;
          const id = list[idx];
          if (id) {
            nav.querySelectorAll(itemSel).forEach((a) => a.setAttribute("aria-current", a.dataset[itemAttr] === id));
            if (pending !== id) {
              pending = id;
              clearTimeout(timer);
              timer = setTimeout(() => {
                timer = 0;
                if (pending) onHover(pending);
              }, 45);
            }
          }
        }
      });
    },
    { passive: false },
  );
  ["touchend", "touchcancel"].forEach((evName) =>
    nav.addEventListener(
      evName,
      () => {
        const moved = dragFrom !== null;
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        rect = null;
        items = null;
        lastIdx = -1;
        if (timer) {
          clearTimeout(timer);
          timer = 0;
        }
        if (pending) onHover(pending);
        pending = null;
        const changed = moved && dragFrom !== view;
        dragEndTick();
        if (nav.classList.contains("dragging")) {
          nav.classList.remove("dragging");
          renderNav();
        }
        if (onEndExtra) onEndExtra(changed);
      },
      { passive: true },
    ),
  );
}
bindNavDrag(
  "tabBar",
  5,
  "a[data-c]",
  "c",
  "--tab-i",
  () => CATS.filter((x) => catSecs(x).length).map((x) => x.id),
  (cid) => activateCat(cid, true),
);
bindNavDrag(
  "subNav",
  4,
  "a[data-sub]",
  "sub",
  "--sub-i",
  () => {
    const cur = CATS.find((c) => c.secs.includes(view));
    return cur ? catSecs(cur) : [];
  },
  (sid) => {
    if (sid !== view) {
      setView(sid);
      history.replaceState(null, "", "#" + sid);
    }
  },
);

// 所有 .filter 分段切換槽都支援滑塊動畫、手指／滑鼠左右拖曳切換與統一震動回饋
function syncFilterBar(el) {
  if (!el || el.classList.contains("dragging")) return;
  const btns = [...el.querySelectorAll("button")];
  const n = btns.length || 1;
  const idx = Math.max(
    0,
    btns.findIndex((b) => b.getAttribute("aria-pressed") === "true"),
  );
  el.style.setProperty("--fil-n", n);
  el.style.setProperty("--fil-i", idx);
}
(() => {
  const obs = new MutationObserver((list) => {
    const seen = new Set();
    for (const m of list) {
      const el = m.target.nodeType === 1 ? m.target.closest(".filter") : null;
      if (el && !seen.has(el)) {
        seen.add(el);
        syncFilterBar(el);
      }
    }
  });
  document.querySelectorAll(".filter").forEach((el) => {
    syncFilterBar(el);
    obs.observe(el, { attributes: true, childList: true, subtree: true, attributeFilter: ["aria-pressed"] });
    const isHapticSeg = el.id === "segHaptic" || el.id === "segHapticLv";
    let active = false,
      startIdx = -1,
      lastIdx = -1,
      dragChanged = false,
      fromDrag = false,
      clickWasPressed = false,
      dragTimer = 0,
      pendingBtn = null,
      filRect = null,
      filBtns = null,
      filRaf = 0,
      filX = 0;
    const fireDragClick = (b) => {
      fromDrag = true;
      try {
        b.click();
      } finally {
        fromDrag = false;
      }
    };
    const beginDrag = () => {
      active = true;
      filRect = el.getBoundingClientRect();
      filBtns = [...el.querySelectorAll("button")];
      startIdx = filBtns.findIndex((b) => b.getAttribute("aria-pressed") === "true");
      lastIdx = startIdx;
      dragChanged = false;
    };
    el.addEventListener(
      "click",
      (ev) => {
        const b = ev.target.closest("button");
        clickWasPressed = !!b && b.getAttribute("aria-pressed") === "true";
      },
      true,
    );
    el.addEventListener("click", (ev) => {
      if (!ev.target.closest("button")) return;
      if (fromDrag) {
        if (isHapticSeg) sliderTick(true);
        return;
      }
      if (!clickWasPressed) sliderTick(isHapticSeg);
    });
    const onMove = (clientX) => {
      filX = clientX;
      if (filRaf) return;
      filRaf = requestAnimationFrame(() => {
        filRaf = 0;
        const btns = filBtns || (filBtns = [...el.querySelectorAll("button")]);
        const n = btns.length;
        if (n < 2) return;
        const r = filRect || (filRect = el.getBoundingClientRect());
        const w = (r.width - 8) / n;
        const pos = Math.max(0, Math.min(n - 1, (filX - r.left - 4 - w / 2) / w));
        const idx = Math.max(0, Math.min(n - 1, Math.floor((filX - r.left - 4) / w)));
        el.classList.add("dragging");
        el.style.setProperty("--fil-n", n);
        el.style.setProperty("--fil-i", pos.toFixed(3));
        if (idx !== lastIdx) {
          lastIdx = idx;
          dragChanged = idx !== startIdx;
          if (!isHapticSeg) sliderTick();
          btns.forEach((b, i) => b.setAttribute("aria-pressed", String(i === idx)));
          pendingBtn = btns[idx];
          clearTimeout(dragTimer);
          dragTimer = setTimeout(() => {
            dragTimer = 0;
            if (pendingBtn) {
              const b = pendingBtn;
              pendingBtn = null;
              fireDragClick(b);
            }
          }, 40);
        }
      });
    };
    const onEnd = () => {
      if (!active && !el.classList.contains("dragging")) return;
      const changed = dragChanged;
      active = false;
      startIdx = -1;
      lastIdx = -1;
      dragChanged = false;
      if (filRaf) {
        cancelAnimationFrame(filRaf);
        filRaf = 0;
      }
      filRect = null;
      filBtns = null;
      if (dragTimer) {
        clearTimeout(dragTimer);
        dragTimer = 0;
      }
      if (pendingBtn) {
        const b = pendingBtn;
        pendingBtn = null;
        fireDragClick(b);
      }
      sliderDragEndTick(changed);
      if (el.classList.contains("dragging")) {
        el.classList.remove("dragging");
        syncFilterBar(el);
      }
    };
    el.addEventListener("touchstart", beginDrag, { passive: true });
    el.addEventListener(
      "touchmove",
      (ev) => {
        const t = ev.touches[0];
        if (!t) return;
        ev.preventDefault();
        onMove(t.clientX);
      },
      { passive: false },
    );
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onEnd, { passive: true });
    // 滑鼠：真的拖動超過 4px 才抓住滑鼠開始拖曳；只是點一下就照一般按鈕處理
    // （一按下就抓住的話，放開時的 click 會算在整排切換列上，按鈕收不到，電腦上點了沒反應）
    let mouseX0 = null,
      captured = false;
    el.addEventListener("pointerdown", (ev) => {
      if (ev.pointerType === "mouse" && ev.button === 0) {
        mouseX0 = ev.clientX;
        captured = false;
      }
    });
    el.addEventListener("pointermove", (ev) => {
      if (ev.pointerType !== "mouse" || mouseX0 === null) return;
      if (!captured) {
        if (Math.abs(ev.clientX - mouseX0) < 4) return;
        captured = true;
        beginDrag();
        el.setPointerCapture?.(ev.pointerId);
      }
      onMove(ev.clientX);
    });
    el.addEventListener("pointerup", (ev) => {
      if (ev.pointerType !== "mouse") return;
      mouseX0 = null;
      if (captured) onEnd();
      captured = false;
    });
    el.addEventListener("pointercancel", (ev) => {
      if (ev.pointerType !== "mouse") return;
      mouseX0 = null;
      if (captured) onEnd();
      captured = false;
    });
  });
})();
// 在頁面中間左右滑動切換頁面：滑得夠遠，或是短而快的一撥都算
// 手指放在可以左右捲動的區塊（例如一排照片）上時，只捲那一排，不換頁
// 正在打字（鍵盤打開）時不換頁；沒在打字的輸入框上照常可以左右滑
function typing() {
  const a = document.activeElement;
  return (
    !!a &&
    (a.tagName === "TEXTAREA" ||
      (a.tagName === "INPUT" && !/^(button|checkbox|radio|range|file|submit)$/.test(a.type)) ||
      a.isContentEditable)
  );
}
function inHScroll(el) {
  for (; el && el !== document.body; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
  }
  return false;
}
// 左右滑換分類頁：頁面跟著手指走，放開時滑得夠遠（或夠快）就換頁，不然彈回原位
const SWIPE_LOCK_X = 14,
  SWIPE_LOCK_Y = 12,
  SWIPE_RATIO = 1.8,
  SWIPE_PHOTO_RATIO = 2.5;
(() => {
  let sx = null,
    sy = 0,
    st = 0,
    onPhoto = false,
    mode = "", // ""：還沒判斷方向；"h"：左右滑（跟手）；"v"：上下捲（不管）
    sec = null,
    target = null,
    dx = 0;
  const neighbor = (d) => {
    const vis = CATS.filter((c) => catSecs(c).length),
      cur = CATS.find((c) => c.secs.includes(view));
    return vis[vis.indexOf(cur) + (d < 0 ? 1 : -1)] || null;
  };
  const clear = (el) => {
    if (!el) return;
    el.style.transition = el.style.transform = el.style.opacity = el.style.animation = "";
    // 拿掉 animation:none 時不要讓進場動畫重播一次
    el.classList.add("settled");
  };
  const snapBack = (el) => {
    el.style.transition = "transform .26s cubic-bezier(.22,1.22,.36,1),opacity .2s ease";
    el.style.transform = "translate3d(0,0,0)";
    el.style.opacity = "1";
    setTimeout(() => clear(el), 280);
  };
  document.addEventListener(
    "touchstart",
    (ev) => {
      sx = null;
      mode = "";
      if (
        ev.touches.length > 1 ||
        !$("lightbox").hidden ||
        !$("gate").hidden ||
        ev.target.closest(
          "select,input[type=range],#hearts,#subNav,#tabBar,.filter,.chart,.ph-stage,.swipe,.pop-wrap,#calGrid,.mood-chips,.sa-times,.se-stays,.sa-wishes,.cat-pick,.dc-menu,.tl-grip,.lay-grip,.stop-add,.stop-editor,.push-cats",
        ) ||
        typing() ||
        inHScroll(ev.target)
      )
        return;
      const tx = ev.touches[0].clientX;
      // 螢幕左右最邊緣留給手機系統手勢（例如 iPhone 返回上一頁），不要搶著換頁
      if (tx < 24 || tx > innerWidth - 24) return;
      sx = tx;
      sy = ev.touches[0].clientY;
      st = Date.now();
      dx = 0;
      onPhoto = !!ev.target.closest("img,[data-open],.ph-slot,.ph-big,.wall-grid,#wall,#todayPhotos");
      sec = document.querySelector(".wrap>section.current");
    },
    { passive: true },
  );
  document.addEventListener(
    "touchmove",
    (ev) => {
      if (sx === null || mode === "v") return;
      const t = ev.touches[0],
        mx = t.clientX - sx,
        my = t.clientY - sy;
      if (!mode) {
        if (Math.abs(mx) < SWIPE_LOCK_X && Math.abs(my) < SWIPE_LOCK_Y) return;
        // 斜向滑動優先當作上下捲動，水平比例夠高才進入左右換頁，減少誤觸
        mode = Math.abs(mx) > Math.abs(my) * (onPhoto ? SWIPE_PHOTO_RATIO : SWIPE_RATIO) ? "h" : "v";
        if (mode === "v") return;
        if (sec) {
          sec.style.animation = "none";
          sec.style.transition = "none";
        }
      }
      ev.preventDefault();
      dx = mx;
      target = neighbor(dx);
      if (!sec) return;
      // 這邊沒有下一頁：只讓它拉一點點，像橡皮筋
      const x = target ? dx : dx * 0.22;
      sec.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      sec.style.opacity = target ? String(Math.max(0.55, 1 - Math.abs(dx) / innerWidth / 1.5)) : "1";
    },
    { passive: false },
  );
  const end = () => {
    if (sx === null) return;
    sx = null;
    if (mode !== "h") return;
    mode = "";
    const el = sec,
      ax = Math.abs(dx),
      fast = ax >= 40 && ax / Math.max(1, Date.now() - st) > 0.45,
      go = target && (ax > innerWidth * (onPhoto ? 0.3 : 0.22) || fast);
    if (!el) return;
    if (!go) return snapBack(el);
    // 舊頁往手指的方向滑出去一小段，新頁從另一邊接著滑進來
    el.style.transition = "transform .12s ease-out,opacity .12s ease-out";
    el.style.transform = `translate3d(${(dx + (dx < 0 ? -1 : 1) * innerWidth * 0.12).toFixed(1)}px,0,0)`;
    // 不要淡到全透明：深色模式下會像整個畫面閃一下空白
    el.style.opacity = "0.4";
    const next = target;
    setTimeout(() => {
      clear(el);
      activateCat(next.id);
    }, 120);
  };
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener(
    "touchcancel",
    () => {
      if (mode === "h" && sec) snapBack(sec);
      sx = null;
      mode = "";
    },
    { passive: true },
  );
})();
