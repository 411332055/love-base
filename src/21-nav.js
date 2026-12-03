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
// 開場動畫：預設一天播一次；選「每次打開」就每次打開網站都播（判斷寫在 index.html 開頭的小程式）
bindSeg(
  "segSplash",
  "love-base-splash-mode",
  () => (lsGet("love-base-splash-mode") === "always" ? "always" : "daily"),
  () => {},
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
    else iosHaptic();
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
  },
);
bindSeg(
  "segHaptic",
  HAPTIC_KEY,
  () => (hapticOn ? "on" : "off"),
  (v) => {
    hapticOn = v !== "off";
  },
);
applyLayout();
renderLayoutList();

// 一次只顯示一個區塊：底部分頁或側邊欄選分類，分類裡用上方的小標籤切換
// 每一頁記住滑到哪裡，切回來時停在原本的位置
const scrollPos = {};
// 真的在畫面上（不是藏起來的分頁裡）：沒在看的分頁現在是「先排好版、藏起來」，量得到位置但看不到
// 右下角圓鈕（.fab：想你愛心、挑一件）：往下滑時收起來，停下來 0.7 秒或往上滑再出來
// 換頁時網站自己捲動（回到那頁上次的位置）不算，所以換頁後 0.5 秒內不理（fabQuietUntil）
let fabY = scrollY,
  fabT = 0,
  fabQuietUntil = 0;
addEventListener(
  "scroll",
  () => {
    const y = scrollY,
      root = document.documentElement;
    if (Date.now() < fabQuietUntil) {
      fabY = y;
      return;
    }
    if (y > fabY + 4 && y > 40) root.classList.add("fab-away");
    else if (y < fabY - 4) root.classList.remove("fab-away");
    fabY = y;
    clearTimeout(fabT);
    fabT = setTimeout(() => root.classList.remove("fab-away"), 700);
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
  if (booted && changed && view) scrollPos[view] = scrollY;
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
  fabQuietUntil = Date.now() + 500;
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
function openFor(id, noScroll) {
  closePop(undefined, true);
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
          "select,input[type=range],#hearts,#subNav,#tabBar,.filter,.chart,.ph-stage,.swipe,.pop-wrap,#calGrid",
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
        if (Math.abs(mx) < 10 && Math.abs(my) < 10) return;
        // 照片上要更水平才算左右滑，避免看照片時不小心換頁
        mode = Math.abs(mx) > Math.abs(my) * (onPhoto ? 2.5 : 1.2) ? "h" : "v";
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

// 今天的日記放在最前面；自己今天寫過就先收起表單，有草稿或正在編輯時一定打開
let diaryFormOpen = false;
function renderDiaryToday() {
  const tk = key(today()),
    me = myName(),
    list = entries.filter((e) => e.date === tk).sort(byAt),
    mine = list.some((e) => e.by === me);
  const draft = !!lsGet(DRAFT_KEY);
  $("diaryForm").hidden = !(!mine || diaryFormOpen || editId || draft);
  $("dNew").hidden = !mine || !!editId || draft;
  $("dNew").innerHTML = diaryFormOpen ? "收起" : ico("pencil") + "再寫一篇";
  $("diaryN").textContent = `${entries.length} 篇`;
  const box = $("diaryToday");
  box.innerHTML = list.map((e) => diaryCard(e, "today")).join("");
  const fresh = justIn && !justIn.popped && box.querySelector(".just-in");
  if (fresh) {
    justIn.popped = true;
    popFloat(fresh, "💌");
  }
  // 正在看日記頁時對方寫了新的：直接算看過，回到今天頁不會再提醒
  if (view === "quests" && !document.hidden && db && dataReady && partnerNew().diary.length) {
    markPartnerSeen("diary");
    renderNewNudge();
  }
  bindEntryActs(box, "today");
}
$("diaryMore").addEventListener("toggle", () => {
  if ($("diaryMore").open) renderEntries();
});
$("dNew").onclick = () => {
  diaryFormOpen = !diaryFormOpen;
  if (!diaryFormOpen) $("dDate").value = key(today());
  renderDiaryToday();
  if (diaryFormOpen) growAll();
};

// 照片壓縮尺寸：原圖最多約 300KB，放得下原本兩倍以上的張數
const PHOTO_MAX = 420000;
const shrinkFull = (im) => shrink(im, 1280, PHOTO_MAX, 0.76),
  shrinkThumb = (im) => shrink(im, 420, 60000, 0.72);

// 日記照片：一篇最多 9 張，每張存成 photos/pics 各一筆，用 entry 欄位指回日記
const DIARY_PH_MAX = 9;
let diaryUp = null,
  diaryUpProg = "",
  addTarget = null,
  _entryMeta = null;
function entryMetaMap() {
  if (_entryMeta) return _entryMeta;
  const repliesByEntry = new Map(),
    photosByEntry = new Map(),
    dailyPhotosByKey = new Map(),
    firstEntryIds = new Set(),
    seenFirst = new Set();
  [...store.replies].sort(byAt).forEach((r) => {
    if (!repliesByEntry.has(r.entry)) repliesByEntry.set(r.entry, []);
    repliesByEntry.get(r.entry).push(r);
  });
  calAllPhotos().forEach((p) => {
    if (p.trashed) return;
    if (p.entry) {
      if (!photosByEntry.has(p.entry)) photosByEntry.set(p.entry, []);
      photosByEntry.get(p.entry).push(p);
    } else if (p.date && p.by) {
      const k = p.date + "_" + p.by;
      if (!dailyPhotosByKey.has(k)) dailyPhotosByKey.set(k, []);
      dailyPhotosByKey.get(k).push(p);
    }
  });
  for (const list of photosByEntry.values()) list.sort(byAt);
  for (const [k, list] of dailyPhotosByKey) list.sort((a, b) => (b.id === k) - (a.id === k) || byAt(a, b));
  [...entries]
    .sort((a, b) => (String(a.date) + a.at).localeCompare(String(b.date) + b.at))
    .forEach((e) => {
      const k = e.date + "_" + e.by;
      if (!seenFirst.has(k)) {
        seenFirst.add(k);
        firstEntryIds.add(e.id);
      }
    });
  _entryMeta = { repliesByEntry, photosByEntry, dailyPhotosByKey, firstEntryIds };
  return _entryMeta;
}
const entryPhotos = (id) => entryMetaMap().photosByEntry.get(id) || [];
function pickFiles(files, max) {
  return [...files]
    .filter((f) => /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp|gif)$/i.test(f.name))
    .slice(0, Math.max(0, max));
}
$("dPhotoFile").addEventListener("change", async () => {
  const files = $("dPhotoFile").files,
    target = addTarget;
  addTarget = null;
  if (!files || !files.length || !target) return;
  const e = entries.find((x) => x.id === target);
  if (!e) return;
  const list = pickFiles(files, DIARY_PH_MAX - entryPhotos(e.id).length);
  if (list.length < files.length) toast(`一篇最多 ${DIARY_PH_MAX} 張，只放前 ${list.length} 張`);
  const n = await uploadQueue(
    e.id,
    e.date,
    list.map((f) => ({ file: f })),
  );
  if (n) {
    saveToast(`加了 ${n} 張照片 📷`, navigator.onLine);
    const targetHash = e.date === key(today()) ? "#quests" : "#calendar:" + e.date;
    notifyPartner("📷 日記新照片", `${myName()}在日記加了 ${n} 張照片`, targetHash, "dphoto-" + e.id, lastUploadWriteP);
  }
});
document.addEventListener("click", (ev) => {
  const a = ev.target.closest("[data-addph]");
  if (a && !a.disabled) {
    if (!navigator.onLine) {
      toast("沒有網路，連上後再加照片");
      return;
    }
    if (diaryUp) return;
    addTarget = a.dataset.addph;
    $("dPhotoFile").value = "";
    $("dPhotoFile").click();
  }
});
let lastUploadWriteP = Promise.resolve();
async function uploadQueue(entryId, date, list) {
  if (!db || !list.length) return 0;
  diaryUp = entryId;
  diaryUpProg = list.length > 1 ? `1 / ${list.length}` : "";
  renderAll();
  let ok = 0;
  const writePs = [],
    savedList = [];
  await withBusy(async () => {
    for (let i = 0; i < list.length; i++) {
      diaryUpProg = list.length > 1 ? `${i + 1} / ${list.length}` : "";
      document.querySelectorAll(`[data-addph="${entryId}"]`).forEach((b) => {
        b.classList.add("uploading");
        b.innerHTML = upHtml(diaryUpProg); // esc-ok: 自己畫的角色，進度在 upHtml 裡 esc
      });
      try {
        const saved = await savePhoto(list[i].file, date, { entry: entryId, deferOrig: true });
        writePs.push(saved._writeP);
        savedList.push(saved);
        ok++;
        if (i < list.length - 1) renderAll();
      } catch (e) {
        toast(e && e.message === "decode" ? "有一張照片讀不到，先跳過" : "有一張照片沒傳成功，可以之後再加");
      }
    }
  });
  if (ok) Promise.allSettled(savedList.map((x) => x._origP)).then(() => origFlush());
  (list || []).forEach((q) => q.url && URL.revokeObjectURL(q.url));
  lastUploadWriteP = Promise.all(writePs);
  // 沒存成功的照片可以在提示上按「再試一次」，用同一批照片重傳到同一篇日記
  settlePhotos(
    savedList,
    () => "有照片沒傳成功",
    (fs) =>
      entries.some((x) => x.id === entryId) && !diaryUp
        ? uploadQueue(
            entryId,
            date,
            fs.map((f) => ({ file: f })),
          ).then((n) => n && saveToast(`加了 ${n} 張照片 📷`, navigator.onLine))
        : null,
  );
  diaryUp = null;
  diaryUpProg = "";
  updateSyncStatus();
  renderAll();
  return ok;
}

// 回應日記：留言和表情貼圖都存成獨立資料，不佔日記本身的欄位
// 日記回應：資料照舊存表情符號，畫面上換成同一套線條圖示（按下去變成那個表情的顏色）
const REACTS = ["❤️", "😂", "😭"];
// 舊的表情併到相近的那一個（🥺 以前是第三個，現在算哭哭）
const REACT_ALIAS = { "🥺": "😭", "🥹": "😭", "🥰": "😍", "😘": "😍", "🫶": "🤗" };
const reN = (t) => REACT_ALIAS[t] || t;
const REACT_IC = {
  "❤️": ["heart", "var(--pink)", "愛心"],
  "😂": ["laughcry", "var(--gold)", "笑哭"],
  "😭": ["cry", "var(--ice)", "哭哭"],
  "😍": ["r-love", "var(--pink)", "好喜歡"],
  "🤗": ["r-hug", "var(--pink)", "抱抱"],
  "👏": ["r-clap", "var(--gold)", "拍手"],
  "🔥": ["r-fire", "#ff6b2c", "好棒"],
  "💯": ["r-star", "var(--gold)", "滿分"],
};
const reactLabel = (em) => (REACT_IC[em] || [, , em])[2];
const reactIco = (em) => (REACT_IC[em] ? ico(REACT_IC[em][0]) : esc(em));
const reactStyle = (em) => (REACT_IC[em] ? ` style="--rc:${REACT_IC[em][1]}"` : "");
// 按「＋」才跳出的更多表情（有人用過才會出現在那篇日記的表情列；🥰👏 是舊版常駐的，舊貼圖照樣顯示）
const MORE_REACTS = ["😍", "🤗", "👏", "🔥", "💯"];
let replyTo = null;
const replyFormEl = $("replyForm"),
  replyTextEl = $("replyText");
function entryExtras(e, where) {
  const me = myName(),
    meta = entryMetaMap(),
    rs = meta.repliesByEntry.get(e.id) || [],
    texts = rs.filter((r) => r.kind === "text"),
    emos = rs.filter((r) => r.kind === "emo"),
    first = meta.firstEntryIds.has(e.id);
  const own = meta.photosByEntry.get(e.id) || [],
    phs = [...(where === "list" && first ? meta.dailyPhotosByKey.get(e.date + "_" + e.by) || [] : []), ...own];
  const canAdd = db && !photoErr && e.by === me && own.length < DIARY_PH_MAX;
  const upLabel = upHtml(diaryUpProg);
  const addBtn = canAdd
    ? `<button type="button" class="btn ghost${diaryUp === e.id ? " uploading" : ""}" data-addph="${esc(e.id)}" ${diaryUp === e.id ? "disabled" : ""}` +
      `>${diaryUp === e.id ? upLabel : ico("camera") + "加照片"}</button>`
    : "";
  const reactBtns = [...new Set([...REACTS, ...emos.map((r) => reN(r.text)).filter((t) => MORE_REACTS.includes(t))])]
    .map((em) => {
      const who = [
          ...new Set(
            emos
              .filter((r) => reN(r.text) === em)
              .map((r) => r.by)
              .filter(Boolean),
          ),
        ],
        mine = who.includes(me);
      return (
        `<button type="button" class="react-btn${who.length ? " has" : ""}${mine ? " on" : ""}" data-react="${esc(e.id)}" data-em="${em}"${reactStyle(em)} ` +
        `aria-pressed="${mine}" aria-label="${reactLabel(em)}" title="${who.length ? esc(who.join("、")) : reactLabel(em)}">${reactIco(em)}` +
        `${who.length ? `<small>${who.map((n) => avatar(n)).join("")}</small>` : ""}</button>`
      );
    })
    .join("");
  return (
    `${phs.length ? `<div class="wall-grid">${phs.map((p) => photoBtn(p, "")).join("")}</div>` : ""}` +
    `${texts.length ? `<div class="replies">${texts.map((r) => replyHtml(r, me)).join("")}</div>` : ""}` +
    `<div class="reply-bar"><div class="react-bar">${reactBtns}<button type="button" class="react-btn react-more" ` +
    `data-reactmore="${esc(e.id)}" aria-label="更多表情" aria-haspopup="menu">${ico("plus")}</button></div><button type="button" class="btn ghost" data-reply="${esc(e.id)}" data-where="${where}` +
    `">${ico("message")}回應</button></div>${addBtn ? `<div class="entry-acts">${addBtn}</div>` : ""}<div data-replyslot="${where}:${esc(e.id)}"></div>`
  );
}
function closeReply() {
  replyTo = null;
  replyFormEl.hidden = true;
  document.body.append(replyFormEl);
}
$("replyClose").onclick = closeReply;
function attachReply(where) {
  if (!replyTo || replyTo.where !== where) return;
  const slot = document.querySelector(`[data-replyslot="${where}:${replyTo.entry}"]`);
  if (!slot) {
    closeReply();
    return;
  }
  replyFormEl.hidden = false;
  slot.append(replyFormEl);
  replyTextEl.focus({ preventScroll: true });
}
function bindEntryActs(box, where) {
  attachReply(where);
  box.querySelectorAll(".edit").forEach((b) => (b.onclick = () => startEdit(b.dataset.id)));
  armDelete(box, "diary", delEntry, "確定刪除？再按一次");
}
// 6：自己的回應往左滑出刪除鈕（跟其他清單一樣）；電腦用滑鼠時旁邊才有小 ✕
function replyHtml(r, me) {
  const body = `<b>${esc(r.by)}</b> ${escLink(r.text)}`;
  if (r.by !== me) return `<div class="reply">${body}</div>`;
  return (
    `<div class="swipe reply-sw"><button class="swipe-del" type="button" data-replyswipe="${esc(r.id)}" tabindex="-1">${ico("trash")}刪除</button>` +
    `<div class="reply me">${body} <button type="button" class="reply-del" data-replydel="${esc(r.id)}" aria-label="刪除這則回應">${ico("x")}</button></div></div>`
  );
}
async function dropReply(id) {
  const item = store.replies.find((r) => r.id === id);
  if (!item) return;
  store.replies = store.replies.filter((r) => r.id !== id);
  renderAll();
  try {
    db ? await commit(xRef("replies", id).delete()) : saveLocal();
  } catch (e) {
    if (!store.replies.some((r) => r.id === id)) store.replies.push(item);
    renderAll();
    toast("刪除失敗");
  }
}
document.addEventListener("click", (ev) => {
  const stp = ev.target.closest("[data-stpick]");
  if (stp) {
    openStatePop();
    return;
  }
  const fv = ev.target.closest("[data-fav]");
  if (fv) {
    toggleFav(fv.dataset.fav, fv.dataset.favid, fv);
    return;
  }
  const em = ev.target.closest("[data-emore]");
  if (em) {
    const m = em.closest(".entry")?.querySelector(".entry-menu");
    if (m) {
      m.hidden = !m.hidden;
      em.setAttribute("aria-expanded", String(!m.hidden));
    }
    return;
  }
  const rc = ev.target.closest("[data-react]");
  if (rc) {
    const entry = rc.dataset.react,
      text = rc.dataset.em,
      me = myName(),
      hit = store.replies.find((r) => r.entry === entry && r.kind === "emo" && reN(r.text) === text && r.by === me);
    if (hit) {
      dropReply(hit.id);
    } else {
      popFloat(rc, text);
      const eDate = entries.find((e) => e.id === entry)?.date,
        ans = !eDate && store.answers.find((x) => x.id === entry),
        ph = !eDate && !ans && calAllPhotos().find((x) => x.id === entry);
      const target = ans
        ? "#draw"
        : ph
          ? "#calendar:" + ph.date
          : !eDate || eDate === key(today())
            ? "#quests"
            : "#calendar:" + eDate;
      addDoc("replies", { entry, kind: "emo", text, by: me, at: nowIso() })
        .then(() =>
          notifyPartner(
            ans ? "💗 抽題回應" : ph ? "💗 照片回應" : "💗 日記回應",
            `${me}對${ans ? "你的回答" : ph ? "照片" : "日記"}按了「${reactLabel(text)}」`,
            target,
            "react-" + entry,
          ),
        )
        .catch(() => toast(NOSAVE));
    }
    return;
  }
  const r = ev.target.closest("[data-reply]");
  if (r) {
    if (replyTo && replyTo.entry === r.dataset.reply && replyTo.where === r.dataset.where) {
      closeReply();
      return;
    }
    replyTo = { entry: r.dataset.reply, where: r.dataset.where };
    attachReply(replyTo.where);
    return;
  }
  const sw = ev.target.closest("[data-replyswipe]");
  if (sw) {
    closeSwipe();
    dropReply(sw.dataset.replyswipe);
    return;
  }
  const d = ev.target.closest("[data-replydel]");
  if (d && confirmTap(d, "確定刪除？")) dropReply(d.dataset.replydel);
});
// 表情列最後的「＋」：跳出更多表情，點一下就送出
(() => {
  const pick = document.createElement("div");
  pick.className = "react-pick";
  pick.hidden = true;
  pick.setAttribute("role", "menu");
  pick.setAttribute("aria-label", "選一個表情");
  document.body.append(pick);
  let from = null;
  const close = () => {
    pick.hidden = true;
    from = null;
  };
  document.addEventListener("click", (ev) => {
    const more = ev.target.closest("[data-reactmore]");
    if (more) {
      if (from === more) {
        close();
        return;
      }
      const id = more.dataset.reactmore;
      pick.innerHTML = [...REACTS, ...MORE_REACTS]
        .map(
          (em) =>
            `<button type="button" class="react-btn" data-react="${esc(id)}" data-em="${em}"${reactStyle(em)} aria-label="${reactLabel(em)}">${reactIco(em)}</button>`,
        )
        .join("");
      pick.hidden = false;
      from = more;
      const r = more.getBoundingClientRect(),
        w = pick.offsetWidth,
        h = pick.offsetHeight;
      pick.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
      pick.style.top = (r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8) + "px";
      return;
    }
    if (!pick.hidden && (ev.target.closest(".react-pick [data-react]") || !ev.target.closest(".react-pick"))) {
      setTimeout(close, 0);
    }
  });
  window.addEventListener("scroll", () => !pick.hidden && close(), { passive: true });
})();
bindForm(
  "replyForm",
  "replySend",
  () => {
    const text = replyTextEl.value.trim();
    return (
      text && replyTo && { c: "replies", doc: { entry: replyTo.entry, kind: "text", text, by: myName(), at: nowIso() } }
    );
  },
  () => {
    const txt = replyTextEl.value.trim(),
      eid = replyTo ? replyTo.entry : "",
      eDate = entries.find((e) => e.id === eid)?.date,
      target = !eDate || eDate === key(today()) ? "#quests" : "#calendar:" + eDate;
    replyTextEl.value = "";
    closeReply();
    saveToast("回應送出了 💬");
    notifyPartner("💬 日記新回應", `${myName()}回應了日記：「${txt.slice(0, 30)}」`, target, "reply-" + eid);
  },
);

// 首頁提醒列共用產生器（時光膠囊到期、備份提醒、照片空間提醒）
// 「對方今天寫了日記」那則提醒：前面放對方的小頭像
const nudgePal = () => {
  try {
    return face(NAMES.find((n) => n !== myName()) || NAMES[1], { mood: "happy" });
  } catch (e) {
    return ico("heart");
  }
};
function setNudge(id, show, text, href, goLabel, laterLabel, onLater, onGo) {
  const box = $(id);
  if (!box) return;
  if (!show) {
    box.hidden = true;
    syncNotices();
    return;
  }
  // 每一種提醒有自己的線條圖示，文字前面的表情符號拿掉
  const NUDGE_IC = {
    newNudge: "heart",
    remindNudge: "gift",
    planNudge: "calendar",
    iosNudge: "mobile",
    pushNudge: "bell",
    capNudge: "hourglass",
    bkNudge: "cloud",
    picNudge: "photo",
    giftNudge: "gift",
  };
  const body = emoIco(String(text).replace(/^(?:\p{Extended_Pictographic}\uFE0F?\u200d?)+\s*/u, ""));
  // 一則提醒一整行：點整行就前往（右邊小箭頭）；「之後再說／知道了」往左滑出來（電腦上滑鼠移過去才出現 ✕）
  box.innerHTML =
    `<div class="swipe nudge-swipe"><button class="swipe-del nudge-later" type="button" tabindex="-1">${laterLabel}</button>` +
    `<a class="nudge-row swipe-card" href="#${href}" aria-label="${esc(String(text).replace(/^(?:\p{Extended_Pictographic}\uFE0F?\u200d?)+\s*/u, ""))}，${goLabel}">` +
    `<span class="nudge-t">${id === "newNudge" ? nudgePal() : NUDGE_IC[id] ? ico(NUDGE_IC[id]) : ""}${body}</span><span class="nudge-go">${goLabel}${ico("chevR")}</span></a>` +
    `<button class="nudge-x" type="button" aria-label="${laterLabel}">${ico("x")}</button></div>`;
  box.hidden = false;
  syncNotices();
  if (onGo) box.querySelector("a").onclick = onGo;
  box.querySelectorAll(".nudge-later,.nudge-x").forEach((b) => (b.onclick = onLater));
  bindSwipeRows(box);
}
const CAP_SEEN_KEY = "love-base-cap-seen";
function seenCaps() {
  return lsJson(CAP_SEEN_KEY, []);
}
function markCapsSeen(ids) {
  if (!ids.length) return;
  lsSet(CAP_SEEN_KEY, JSON.stringify([...new Set([...seenCaps(), ...ids])]));
}
function renderCapNudge() {
  const tk = key(today()),
    seen = new Set(seenCaps()),
    ready = store.capsules.filter((c) => c.openDate <= tk && !seen.has(c.id)),
    show = !!(db && dataReady && ready.length && !layout.hidden.includes("memories")),
    ack = () => {
      markCapsSeen(ready.map((c) => c.id));
      renderCapNudge();
    };
  setNudge(
    "capNudge",
    show,
    `💌 有 ${ready.length} 顆時光膠囊到時間打開了！`,
    "capsule",
    "去看膠囊",
    "知道了",
    ack,
    ack,
  );
  if (!db || !dataReady) return;
  renderCapNudge.sent = renderCapNudge.sent || new Set();
  const unsent = store.capsules.filter(
    (c) => c.openDate <= tk && !renderCapNudge.sent.has(c.id) && !store.remind.some((r) => r.id === "cap-" + c.id),
  );
  if (!unsent.length) return;
  unsent.forEach((c) => renderCapNudge.sent.add(c.id));
  Promise.all(
    unsent.map((c) => commit(xRef("remind", "cap-" + c.id).set({ date: c.openDate, by: myName(), at: nowIso() }))),
  )
    .then(() =>
      sendPush(
        {
          title: "💌 時光膠囊到時間打開了！",
          body: `有 ${unsent.length} 顆時光膠囊已經可以打開囉，快來看看當時寫了什麼`,
          url: "./#capsule",
          tag: "cap-" + tk,
        },
        "all",
      ),
    )
    .catch(() => {});
}

// 紀念日前一天提醒：首頁顯示「明天是…」；當天第一個打開基地的人會順便推播給兩個人（done 裡記一筆 remind，不重複發）
const REMIND_SEEN = "love-base-remind-seen";
function renderRemind() {
  const t = today(),
    tmr = key(new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)),
    sp = specialOf(tmr);
  let seen = lsGet(REMIND_SEEN);
  const [, m, d] = tmr.split("-").map(Number),
    text = sp ? `${sp.emo} 明天 ${m}/${d} 是${sp.text}` : "";
  setNudge("remindNudge", !!(sp && dataReady && seen !== tmr), text, "calendar", "看月曆", "知道了", () => {
    lsSet(REMIND_SEEN, tmr);
    renderRemind();
  });
  if (!sp || !db || !dataReady || renderRemind.sent === tmr || store.remind.some((r) => r.id === tmr)) return;
  renderRemind.sent = tmr;
  commit(xRef("remind", tmr).set({ date: tmr, by: myName(), at: nowIso() }))
    .then(() =>
      sendPush({ title: `${sp.emo} 明天是${sp.text}`, body: text, url: "./#calendar", tag: "remind-" + tmr }, "all"),
    )
    .catch(() => {});
}
// 約會提醒：明天有約會就提醒（也推播，跟每晚的自動提醒共用同一筆紀錄，不會重複）；過了日期還沒變成回憶也提醒
const PLAN_SEEN = "love-base-plan-seen";
function renderPlanNudge() {
  const t = today(),
    tk = key(t),
    tmr = key(addDays(t, 1)),
    tm = datesOn(tmr).filter((d) => !d.done),
    // 過了日期還沒按「變成回憶」的約會
    late = store.dates
      .filter((d) => !d.done && isDay(d.date) && d.date < tk)
      .sort((a, b) => b.date.localeCompare(a.date)),
    nm = (d) => (d.title ? `「${String(d.title).slice(0, 16)}」` : ""),
    n = (d) => ((d.stops || []).length ? `，${d.stops.length} 站` : "，行程還沒排"),
    // 今天有約會、已經傍晚 6 點後：提醒把今天的照片傳上去、變成回憶
    tonight = new Date().getHours() >= 18 ? datesOn(tk).filter((d) => !d.done) : [],
    text = tm.length
      ? `🗓️ 明天 ${mdw(tmr)} 要約會${tm.map((d) => nm(d) + n(d)).join("、")}`
      : tonight.length
        ? `💞 今天的約會${nm(tonight[0])}開心嗎？傳幾張照片，再按「變成回憶」收進月曆`
        : late.length
          ? `💞 ${mdw(late[0].date)} 的約會${nm(late[0])}結束了嗎？去按「變成回憶」，排進去的願望會一起完成`
          : "",
    tag =
      (tm.length ? tmr : tonight.length ? "tonight" : "late") +
      ":" +
      [...tm, ...(tm.length ? [] : tonight), ...late].map((d) => d.id).join(","),
    goDate = !tm.length && (tonight[0] || late[0]);
  setNudge(
    "planNudge",
    !!(text && dataReady && lsGet(PLAN_SEEN) !== tag),
    text,
    "wishes",
    tonight.length && !tm.length ? "去看看" : "看約會",
    "知道了",
    () => {
      lsSet(PLAN_SEEN, tag);
      renderPlanNudge();
    },
    // 點了直接捲到那張約會卡（會閃一下）
    goDate ? () => setTimeout(() => scrollToDate(goDate.id), 450) : undefined,
  );
  const rid = "plan-" + tmr;
  if (!tm.length || !db || !dataReady || renderPlanNudge.sent === rid || store.remind.some((r) => r.id === rid)) return;
  renderPlanNudge.sent = rid;
  commit(xRef("remind", rid).set({ date: tmr, by: myName(), at: nowIso() }))
    .then(() =>
      sendPush(
        {
          title: "🗓️ 明天要約會！",
          body: `明天 ${mdw(tmr)} 要約會${tm.map((d) => nm(d) + n(d)).join("、")}`,
          url: "./#wishes",
          tag: rid,
        },
        "all",
      ),
    )
    .catch(() => {});
}
// iPhone 用 Safari 直接開時收不到推播和紅點，教她加到主畫面（按「之後再說」隔 7 天）
const IOS_SNOOZE = "love-base-ios-snooze";
function renderIosNudge() {
  let snooze = +lsGet(IOS_SNOOZE) || 0;
  setNudge(
    "iosNudge",
    !!(isIOS && !isStandalone() && Date.now() >= snooze),
    "📱 用 Safari 開收不到通知和紅點：按下方「分享」→「加入主畫面」，之後從桌面的基地圖示打開（第一次要再輸入一次暗號）",
    "installText",
    "看說明",
    "之後再說",
    () => {
      lsSet(IOS_SNOOZE, Date.now() + 7 * 864e5);
      renderIosNudge();
    },
  );
}
// 備份提醒：任何一人備份過都算，超過 30 天才提醒，按「之後再說」隔 7 天
const BK_SNOOZE = "love-base-backup-snooze";
let dataReady = false;
function renderBackupNudge() {
  let snooze = +lsGet(BK_SNOOZE) || 0;
  const lastAuto = store.backups
    .filter((b) => b.by === "自動備份")
    .reduce((a, b) => (String(b.at) > a ? String(b.at) : a), "");
  if ($("bkAutoSt"))
    $("bkAutoSt").textContent = lastAuto
      ? `上次 ${new Date(lastAuto).getMonth() + 1}/${new Date(lastAuto).getDate()}`
      : "";
  const last = store.backups.reduce((a, b) => (String(b.at) > a ? String(b.at) : a), ""),
    days = last ? Math.floor((Date.now() - new Date(last).getTime()) / 864e5) : null,
    started = entries.reduce((a, e) => Math.min(a, new Date(e.at).getTime() || a), Date.now()),
    show = !!(
      db &&
      dataReady &&
      entries.length &&
      (days === null ? Date.now() - started >= 7 * 864e5 : days >= 30) &&
      Date.now() >= snooze
    );
  setNudge(
    "bkNudge",
    show,
    `💾 ${days === null ? "你們的日記還沒備份過" : `已經 ${days} 天沒備份了`}`,
    "bkBox",
    "去備份",
    "之後再說",
    () => {
      lsSet(BK_SNOOZE, Date.now() + 7 * 864e5);
      renderBackupNudge();
    },
  );
}

// 照片空間提醒：每半年（180 天）提醒一次，按「之後再說」隔 14 天
const PIC_SCAN_KEY = "love-base-last-pic-scan",
  PIC_SNOOZE = "love-base-pic-snooze";
// 5：禮物點子小本子：存在共用的資料裡，但網站只顯示自己寫的（不是加密，只是對方的畫面不會出現）
function myGifts() {
  return store.gifts
    .filter((g) => g.by === myName())
    .sort((a, b) => !!a.done - !!b.done || String(b.at).localeCompare(String(a.at)));
}
function renderGifts() {
  const box = $("giftList");
  if (!box) return;
  const list = myGifts(),
    open = list.filter((g) => !g.done).length;
  $("giftN").textContent = list.length ? `${open} 個` : "";
  const html = list.length
    ? list
        .map(
          (g) =>
            `<div class="swipe"><button class="swipe-del" type="button" data-giftdel="${esc(g.id)}" tabindex="-1">${ico("trash")}刪除</button>` +
            `<div class="swipe-card gift-item${g.done ? " done" : ""}"><button type="button" class="gift-chk" data-gifttick="${esc(g.id)}" aria-pressed="${!!g.done}" aria-label="${g.done ? "改回還沒送" : "標成送過了"}">${ico("check")}</button>` +
            `<span>${escLink(g.text)}</span><small>${esc(shortDate(dayOf(g.at)))}</small>` +
            `<button type="button" class="wish-del" data-giftdel="${esc(g.id)}" aria-label="刪除">${ico("trash")}</button></div></div>`,
        )
        .join("")
    : '<div class="empty">還沒有記下任何點子。</div>';
  if (box._html === html) return;
  box._html = html;
  box.innerHTML = html;
  box.querySelectorAll("[data-gifttick]").forEach((b) => {
    b.onclick = () => {
      const g = store.gifts.find((x) => x.id === b.dataset.gifttick);
      if (g) updDoc("gifts", g.id, { done: !g.done });
    };
  });
  box.querySelectorAll("[data-giftdel]").forEach((b) => (b.onclick = () => giftDel(b.dataset.giftdel)));
  bindSwipeRows(box);
}
$("giftForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const t = $("giftText").value.trim();
  if (!t) return;
  if (!db) return toast("要先連上雲端才能記");
  $("giftText").value = "";
  try {
    await addDoc("gifts", { text: t, by: myName(), at: nowIso() });
    toast("記下來了，只有你看得到 🎁");
  } catch (e) {
    $("giftText").value = t;
    toast(NOSAVE);
  }
});
// 禮物點子在今天頁的「功能表」裡（浮動卡片）
function openGifts() {
  renderGifts();
  openPop("giftPop");
}
$("giftBtn").onclick = openGifts;
// 禮物點子不放垃圾桶（垃圾桶兩個人都看得到）：直接刪，提示裡可以「復原」
async function giftDel(id) {
  const g = store.gifts.find((x) => x.id === id);
  if (!g) return;
  closeSwipe();
  store.gifts = store.gifts.filter((x) => x.id !== id);
  renderAll();
  try {
    await commit(xRef("gifts", id).delete());
    const { id: _, ...doc } = g;
    toast("刪掉了", 6000, {
      label: "復原",
      icon: "undo",
      fn: () => {
        store.gifts.push(g);
        renderAll();
        commit(xRef("gifts", id).set(doc)).catch(() => toast(NOSAVE));
      },
    });
  } catch (e) {
    store.gifts.push(g);
    renderAll();
    toast(NOSAVE);
  }
}
// 對方生日或週年前 7 天內：今天頁提醒翻禮物點子（有記才提醒；按「知道了」這一次就不再出現）
function renderGiftNudge() {
  const t = today(),
    other = NAMES.find((n) => n !== myName()),
    ideas = myGifts().filter((g) => !g.done),
    ev = [];
  const b = bdayOf(other);
  if (b && b.m && b.d) {
    let nx = new Date(t.getFullYear(), b.m - 1, b.d);
    if (nx < t) nx = new Date(t.getFullYear() + 1, b.m - 1, b.d);
    ev.push([nx, `${nameOf(other)}的生日`]);
  }
  ev.push([nextAnniv(), "週年紀念日"]);
  const near = ev
      .map(([d, l]) => [Math.round((d - t) / 864e5), l, key(d)])
      .filter(([n]) => n >= 0 && n <= 7)
      .sort((a, b) => a[0] - b[0])[0],
    tag = near ? near[2] + near[1] : "",
    show = !!(db && dataReady && near && ideas.length && lsGet("love-base-gift-seen") !== tag);
  setNudge(
    "giftNudge",
    show,
    near ? `${near[1]}${near[0] ? `還有 ${near[0]} 天` : "就是今天"}，翻翻你的 ${ideas.length} 個禮物點子` : "",
    "today",
    "去看看",
    "知道了",
    () => {
      lsSet("love-base-gift-seen", tag);
      renderGiftNudge();
    },
    (ev) => {
      // 不要讓「換頁」的連結處理接著跑（它會把浮動卡片全部關掉）
      ev.preventDefault();
      ev.stopPropagation();
      openGifts();
    },
  );
}
function renderPicNudge() {
  const last = +lsGet(PIC_SCAN_KEY) || 0,
    snooze = +lsGet(PIC_SNOOZE) || 0;
  const started = [...store.bonus, ...photos].reduce(
      (a, p) => Math.min(a, new Date(p.at || p.date).getTime() || a),
      Date.now(),
    ),
    show = !!(
      db &&
      dataReady &&
      (photos.length || store.bonus.length) &&
      Date.now() - (last || started) >= 180 * 864e5 &&
      Date.now() >= snooze
    );
  setNudge("picNudge", show, "🗜️ 已經半年沒檢查照片空間囉", "picBox", "去檢查", "之後再說", () => {
    lsSet(PIC_SNOOZE, Date.now() + 14 * 864e5);
    renderPicNudge();
  });
}
