/* ===== 生活紀錄照片 =====
   photos/{日期_名字}：縮圖 th + 說明（列表用，檔案小）
   pics/{日期_名字}：原圖 img（點開才載入） */
let photos = [],
  photoLimit = 30,
  photoUnsub = null,
  photoErr = "",
  uploading = null,
  uploadingProg = "",
  pendingDate = null;
function photosOn(d) {
  return photos.filter((p) => p.date === d && !p.entry);
}
const DAY_PH_MAX = 9;
function myPhotos(d) {
  const main = d + "_" + myName();
  return photos
    .filter((p) => p.date === d && p.by === myName() && !p.entry)
    .sort((a, b) => (b.id === main) - (a.id === main) || String(a.at).localeCompare(String(b.at)));
}
function myPhoto(d) {
  return myPhotos(d)[0];
}
// 1：照片的回應數（表情＋回一句話），縮圖右下角顯示；每次重畫算一次
let phReplyN = null,
  phReplyVer = -1;
function photoReplies(id) {
  if (phReplyVer !== renderVer || !phReplyN) {
    phReplyVer = renderVer;
    phReplyN = new Map();
    store.replies.forEach((r) => phReplyN.set(r.entry, (phReplyN.get(r.entry) || 0) + 1));
  }
  return phReplyN.get(id) || 0;
}
function photoBtn(p, cls, editable = false, eager = false) {
  const editBadge = editable
    ? `<span class="ph-edit" role="button" tabindex="0" data-capedit="${esc(p.id)}" aria-label="${p.cap ? "修改這張照片的一句話" : "幫這張照片寫一句話"}" title="${p.cap ? "改這句話" : "寫一句話"}">${ico(p.cap ? "message" : "pencil")}</span>`
    : "";
  const favBadge = isFav("p", p.id) ? `<span class="ph-fav" aria-label="已珍藏">${ico("bookmark")}</span>` : "";
  return (
    `<button type="button" class="${cls}" data-open="${esc(p.id)}" aria-label="${esc(p.by)} 的照片${p.cap ? "：" + esc(p.cap) : ""}"><img src="${p.th}` +
    `" alt="" loading="${eager ? "eager" : "lazy"}" decoding="async">${favBadge}${photoReplies(p.id) ? `<span class="ph-rc">${ico("message")}${photoReplies(p.id)}</span>` : ""}<span class="nm">${NAMES.includes(p.by) ? face(p.by, { mood: "happy", deco: "" }) : ""}${esc(p.by)}${p.by === myName() ? '<span class="nm-me">（我）</span>' : ""}${!editable && p.cap ? ico("message") : ""}</span>${editBadge}</button>` // esc-ok: face() 只在名字是 NAMES 其中之一時才畫，裡面的名字已轉義
  );
}
// 今天的照片是大圖，縮圖（420 像素）放大會糊：先顯示縮圖，背景載網站上的清楚版本（pics，最長邊 1280）換上。
// 載過的記在 phSharp，重畫時直接用清楚的，不會又先閃一下糊的。
const phSharp = new Map();
// 40：直的照片（高比寬多 10% 以上）卡片就用直的，記住每一張，重畫時不會先橫再變直
const phTall = new Map();
document.addEventListener(
  "load",
  (ev) => {
    const img = ev.target;
    if (img.tagName !== "IMG" || !img.naturalWidth) return;
    const slot = img.closest(".ph-big .ph-slot.has");
    if (!slot) return;
    const t = img.naturalHeight > img.naturalWidth * 1.1;
    phTall.set(slot.dataset.open, t);
    slot.classList.toggle("tall", t);
    // 同一排有直的也有橫的：整排都用直的高度（橫的照片完整放在裡面），滑的時候卡片不會一高一低
    const row = slot.closest(".ph-big");
    if (row)
      row.classList.toggle(
        "mixed",
        !!row.querySelector(".ph-slot.has.tall") && !!row.querySelector(".ph-slot.has:not(.tall)"),
      );
  },
  true,
);
function sharpenToday(box) {
  box.querySelectorAll(".ph-big [data-open] img").forEach((img) => {
    const id = img.closest("[data-open]").dataset.open;
    if (phSharp.has(id)) return;
    fetchPicImg(id)
      .then((src) => {
        if (!src) return;
        if (phSharp.size >= 20) phSharp.delete(phSharp.keys().next().value);
        phSharp.set(id, src);
        // 先在背景解碼好再換，換的那一下不會閃
        const im = new Image();
        im.onload = () => img.isConnected && (img.src = src);
        im.src = src;
      })
      .catch(() => {});
  });
}
let phWho = "other"; // 今天的照片正在看誰的：other（對方，預設）／mine
let phSegI = 0; // 切換鈕膠囊上次停的位置，重畫時從那裡滑過去
// 看過哪些對方今天的照片：停在「我」的畫面時，對方傳了新的，切換鈕上會亮小紅點
const PH_SEEN_KEY = "love-base-ph-seen";
function phSeen(k) {
  const d = lsJson(PH_SEEN_KEY);
  return d && d.date === k && Array.isArray(d.ids) ? d.ids : [];
}
// 照片列：在第一張往右滑（prev）或最後一張往左滑（next）時呼叫 onEdge，用來換看另一個人
function bindStripEdgeSwipe(strip, onEdge) {
  let tx = null,
    ty = 0,
    tl = 0;
  strip.addEventListener(
    "touchstart",
    (ev) => {
      tx = ev.touches.length === 1 ? ev.touches[0].clientX : null;
      ty = tx === null ? 0 : ev.touches[0].clientY;
      tl = strip.scrollLeft;
    },
    { passive: true },
  );
  strip.addEventListener(
    "touchend",
    (ev) => {
      if (tx === null) return;
      const t = ev.changedTouches[0],
        dx = t.clientX - tx,
        dy = t.clientY - ty,
        max = strip.scrollWidth - strip.clientWidth;
      tx = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (dx < 0 && tl >= max - 4) onEdge("next");
      else if (dx > 0 && tl <= 4) onEdge("prev");
    },
    { passive: true },
  );
}
// 照片列下面的小圓點：捲到第幾張就亮第幾顆
function bindStripDots(strip, dots) {
  if (!dots.length) return;
  strip.onscroll = () => {
    const tile = strip.firstElementChild,
      step = tile ? tile.offsetWidth + 10 : 1,
      m = strip.scrollWidth - strip.clientWidth,
      i = strip.scrollLeft >= m - 4 ? dots.length - 1 : Math.round(strip.scrollLeft / step);
    dots.forEach((d, j) => d.classList.toggle("on", j === i));
  };
}
// 兩格的切換鈕（粉紅膠囊用 --i 定位）：點一下切換，也可以按住膠囊左右拖，拖過中間就換
function bindSegDrag(seg, tabs, curIdx, onPick) {
  let rect = null,
    idx = 0,
    dragged = 0;
  seg.addEventListener(
    "touchstart",
    () => {
      rect = seg.getBoundingClientRect();
      idx = curIdx();
    },
    { passive: true },
  );
  seg.addEventListener(
    "touchmove",
    (ev) => {
      const t = ev.touches[0];
      if (!t || !rect) return;
      ev.preventDefault();
      const w = (rect.width - 6) / 2,
        pos = Math.max(0, Math.min(1, (t.clientX - rect.left - 3 - w / 2) / w)),
        i = Math.round(pos);
      seg.classList.add("dragging");
      if (i !== idx) {
        idx = i;
        onPick(i);
      }
      seg.style.setProperty("--i", pos.toFixed(3)); // onPick 會把膠囊放到整數位置，拖曳中再放回手指的位置
    },
    { passive: false },
  );
  const end = () => {
    if (!rect) return;
    rect = null;
    if (!seg.classList.contains("dragging")) return;
    seg.classList.remove("dragging");
    dragged = Date.now();
    seg.style.setProperty("--i", idx);
  };
  seg.addEventListener("touchend", end, { passive: true });
  seg.addEventListener("touchcancel", end, { passive: true });
  // 拖完放開那一下不要再被當成點擊
  tabs.forEach((b, i) => (b.onclick = () => Date.now() - dragged >= 500 && onPick(i)));
}
let todayPhSig = "";
function renderTodayPhotos() {
  const t = today(),
    k = key(t),
    box = $("todayPhotos"),
    mineAll = myPhotos(k),
    mine = mineAll[0];
  if (capEditing && !mineAll.some((p) => p.id === capEditing)) capEditing = "";
  $("photoCapForm").hidden = !db || !!photoErr || !capEditing;
  if (!db) {
    todayPhSig = "";
    box.innerHTML = `<div class="ph-note">${ico("camera")}要連上伺服器才能上傳照片。</div>`;
    return;
  }
  if (photoErr === "rules") {
    todayPhSig = "";
    box.innerHTML = `<div class="ph-note">${ico("camera")}照片功能還沒開通：要先到 Firebase 更新一次「規則」。</div>`;
    return;
  }
  const others = photosOn(k).filter((p) => p.by !== myName()),
    up = uploading === k,
    upText = upHtml(uploadingProg);
  if (capEditing || up) phWho = "mine";
  const seen = phSeen(k),
    fresh = others.some((p) => !seen.includes(p.id));
  const sig = JSON.stringify([
    k,
    myName(),
    capEditing,
    up,
    uploadingProg,
    mineAll.map((p) => [p.id, p.cap || "", p.at || "", phSharp.has(p.id)]),
    others.map((p) => [p.id, p.cap || "", p.at || "", phSharp.has(p.id)]),
  ]);
  if (sig === todayPhSig && box.querySelector(".ph-who")) {
    const seg = box.querySelector(".ph-who"),
      tabs = [...seg.querySelectorAll("[data-who]")];
    const i = phWho === "mine" ? 1 : 0;
    box.dataset.showing = phWho;
    tabs.forEach((b, j) => b.setAttribute("aria-selected", String(i === j)));
    seg.style.setProperty("--i", i);
    phSegI = i;
    const otherTab = tabs[0];
    if (phWho === "other" && others.length && view === "quests" && !document.hidden) {
      lsSet(PH_SEEN_KEY, JSON.stringify({ date: k, ids: others.map((p) => p.id) }));
      if (otherTab) otherTab.classList.remove("fresh");
    } else if (otherTab) {
      otherTab.classList.toggle("fresh", fresh);
    }
    if (navigator.onLine) sharpenToday(box);
    return;
  }
  todayPhSig = sig;
  box.innerHTML = todayPhotosHtml(k, mineAll, others, up, upText, fresh);
  if (navigator.onLine) sharpenToday(box);
  bindTodayPhotosEvents(box, k, mineAll, others, up);
}
// 組裝「今天的照片」卡片 HTML（兩邊照片先同時畫好，切換只改 data-showing 不重畫）
function todayPhotosHtml(k, mineAll, others, up, upText, fresh) {
  const mine = mineAll[0],
    sharp = (p) => (phSharp.has(p.id) ? { ...p, th: phSharp.get(p.id) } : p),
    tall = (p) => (phTall.get(p.id) ? " tall" : ""),
    mineBtn = (p) => photoBtn(sharp(p), "ph-slot has" + tall(p) + (capEditing === p.id ? " editing" : ""), true, true),
    otherBtn = (p) => photoBtn(sharp(p), "ph-slot has" + tall(p), false, true),
    uploadBtn = (cls, label) =>
      `<button type="button" class="${cls}${up ? " uploading" : ""}" data-up="${k}" ${up ? "disabled" : ""}>${up ? upText : label}</button>`,
    partner = NAMES.find((n) => n !== myName()) || "對方",
    tab = (who, label, n) =>
      `<button type="button" role="tab" data-who="${who}"${who === "other" && fresh ? ' class="fresh"' : ""}>` +
      `${label}<span class="n">${n}</span></button>`,
    dotsOf = (list, who) =>
      list.length > 1
        ? `<div class="ph-dots" data-pane="${who}" aria-hidden="true">${list.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>`
        : "";
  let h =
    `<div class="ph-stage"><div class="ph-who" role="tablist" aria-label="看誰的照片">` +
    tab("other", esc(nameOf(partner)), others.length) +
    tab("mine", "我", mineAll.length) +
    `</div>` +
    `<div class="ph-big${others.length > 1 ? " multi" : ""}" data-pane="other">` +
    (others.length
      ? others.map(otherBtn).join("")
      : `<div class="ph-slot wait">${esc(nameOf(partner))}今天還沒上傳<br><small>${mine ? "你已經傳了，等等對方吧" : `先傳你的吧${ico("down")}`}</small></div>`) +
    `</div><div class="ph-big${mineAll.length > 1 ? " multi" : ""}" data-pane="mine">` +
    (mine
      ? mineAll.map(mineBtn).join("")
      : uploadBtn(
          "ph-slot",
          `<span class="ph-slot-ic">${ico("camera")}</span>上傳我的照片<br><small>可以一次選很多張</small>`,
        )) +
    `</div></div>` +
    dotsOf(others, "other") +
    dotsOf(mineAll, "mine");
  if (!mine) h += `<div class="row" data-pane="other">${uploadBtn("btn", ico("camera") + "上傳我的照片")}</div>`;
  else if (mineAll.length < DAY_PH_MAX)
    h += `<div class="row ph-acts" data-pane="mine">${uploadBtn("btn", ico("camera") + "再加照片")}</div>`;
  const allCaps = [...mineAll, ...others].filter((p) => p.cap);
  if (allCaps.length)
    h += allCaps
      .map((p) =>
        p.by === myName()
          ? `<button type="button" class="ph-note can-edit" data-capedit="${esc(p.id)}" title="點一下修改這句話"><span>${esc(nameOf(p.by))}：「${esc(p.cap)}」</span>${ico("pencil")}</button>`
          : `<div class="ph-note">${esc(nameOf(p.by))}：「${esc(p.cap)}」</div>`,
      )
      .join("");
  return h;
}
// 綁定「今天的照片」切換、邊緣滑換人、頁碼圓點與點字編輯
function bindTodayPhotosEvents(box, k, mineAll, others, up) {
  const seg = box.querySelector(".ph-who"),
    tabs = [...seg.querySelectorAll("[data-who]")],
    segSel = (i) => tabs.forEach((b, j) => b.setAttribute("aria-selected", String(i === j)));
  const show = (who, from) => {
    phWho = who;
    box.dataset.showing = who;
    const i = who === "mine" ? 1 : 0;
    segSel(i);
    seg.style.setProperty("--i", i);
    phSegI = i;
    if (who === "other" && others.length && view === "quests" && !document.hidden) {
      lsSet(PH_SEEN_KEY, JSON.stringify({ date: k, ids: others.map((p) => p.id) }));
      const f = seg.querySelector(".fresh");
      if (f) f.classList.remove("fresh");
    }
    if (from) {
      const nb = box.querySelector(`.ph-big[data-pane="${who}"]`);
      if (from === "end") nb.scrollLeft = nb.scrollWidth;
      nb.classList.remove("from-r", "from-l");
      void nb.offsetWidth;
      nb.classList.add(from === "end" ? "from-l" : "from-r");
    }
  };
  const wantI = phWho === "mine" ? 1 : 0;
  seg.style.setProperty("--i", phSegI);
  if (wantI !== phSegI) void seg.offsetWidth;
  show(phWho);
  const go = (who, from) => {
    if (who === phWho) return;
    sliderTick();
    show(who, from);
  };
  box.querySelectorAll(".ph-big").forEach((strip) => {
    const pane = strip.dataset.pane;
    bindStripEdgeSwipe(strip, (dir) => {
      if (capEditing || up) return;
      if (dir === "next" && pane === "other") go("mine", "start");
      else if (dir === "prev" && pane === "mine") go("other", "end");
    });
    bindStripDots(strip, box.querySelectorAll(`.ph-dots[data-pane="${pane}"] i`));
  });
  bindSegDrag(
    seg,
    tabs,
    () => (phWho === "mine" ? 1 : 0),
    (i) => go(i ? "mine" : "other"),
  );
  box.querySelectorAll("[data-capedit]").forEach((b) => {
    const toggle = (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
      const id = b.dataset.capedit,
        target = mineAll.find((p) => p.id === id);
      if (!target) return;
      capEditing = capEditing === id ? "" : id;
      renderTodayPhotos();
      if (capEditing) {
        const c = $("photoCap");
        c.value = target.cap || "";
        c.focus();
      }
    };
    b.onclick = toggle;
    b.onkeydown = (ev) => {
      if (ev.key === "Enter" || ev.key === " ") toggle(ev);
    };
  });
}
let wallHtml = "",
  phFilter = "all";
const wallDayHtml = new Map(); // 照片牆每一天那組目前畫的 HTML，用來判斷哪一天要重畫
$("phFilter").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-pf]");
  if (!b || b.dataset.pf === phFilter) return;
  phFilter = b.dataset.pf;
  $("phFilter")
    .querySelectorAll("[data-pf]")
    .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  haptic(12);
  renderWall();
  // 篩選後照片太少、底部就在眼前：接著載入更早的照片
  requestAnimationFrame(() => {
    const m = $("wallMore");
    if (!m.hidden && shownNow(m) && m.getBoundingClientRect().top < innerHeight + 800) loadMorePhotos();
  });
});
function renderWallMonthSel(days) {
  const sel = $("wallMonthSel");
  if (!sel) return;
  const ms = [...new Set((days || []).map((d) => String(d).slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m)))];
  sel.hidden = ms.length < 2;
  if (sel.hidden) return;
  const sig = ms.join(",");
  if (sel.dataset.sig === sig) return;
  sel.dataset.sig = sig;
  sel.innerHTML =
    '<option value="">月份</option>' +
    ms
      .map((m) => {
        const [y, mo] = m.split("-").map(Number);
        return `<option value="${esc(m)}">${y}年${mo}月</option>`;
      })
      .join("");
}
$("wallMonthSel")?.addEventListener("change", (ev) => {
  const m = ev.target.value;
  if (!m) return;
  const hit = $("wall")?.querySelector(`.wall-day[data-day^="${CSS.escape(m)}"]`);
  if (hit) {
    hit.scrollIntoView({ behavior: "smooth", block: "start" });
    haptic(10);
  }
  ev.target.value = "";
});
// 照片牆收合式搜尋：點放大鏡展開，收起時若裡面有字就一併清掉
$("phSearchBtn")?.addEventListener("click", () => {
  const wrap = $("phSearchWrap"),
    inp = $("phSearch"),
    btn = $("phSearchBtn");
  if (!wrap || !btn) return;
  const open = wrap.hidden;
  wrap.hidden = !open;
  btn.classList.toggle("on", open);
  btn.setAttribute("aria-expanded", String(open));
  haptic(10);
  if (open) inp?.focus({ preventScroll: true });
  else if (inp && inp.value) {
    inp.value = "";
    const clr = wrap.querySelector(".search-x");
    if (clr) clr.hidden = true;
    renderWall();
  }
});
// ===== 照片牆多選批次存圖／珍藏 =====
let wallSelMode = false;
const wallSel = new Set();
function syncWallSelUI() {
  const wall = $("wall"),
    btn = $("phSelBtn"),
    bar = $("wallSelBar");
  if (!wall || !btn || !bar) return;
  wall.classList.toggle("selecting", wallSelMode);
  btn.classList.toggle("on", wallSelMode);
  btn.setAttribute("aria-pressed", String(wallSelMode));
  bar.hidden = !wallSelMode;
  const shownBtns = [...wall.querySelectorAll("[data-open]")];
  shownBtns.forEach((b) => {
    const on = wallSelMode && wallSel.has(b.dataset.open);
    b.classList.toggle("sel", on);
    if (wallSelMode) b.setAttribute("aria-selected", String(on));
    else b.removeAttribute("aria-selected");
  });
  if (!wallSelMode) return;
  const shownIds = shownBtns.map((b) => b.dataset.open),
    pickedIds = [...wallSel].filter((id) => findPhoto(id)),
    n = pickedIds.length;
  $("wallSelN").textContent = `已選 ${n} 張`;
  const allOn = shownIds.length > 0 && shownIds.every((id) => wallSel.has(id));
  $("wallSelAll").textContent = allOn ? "取消全選" : "全選";
  $("wallSelAll").disabled = !shownIds.length;
  const favBtn = $("wallSelFav"),
    saveBtn = $("wallSelSave");
  favBtn.disabled = saveBtn.disabled = n === 0;
  const allFav = n > 0 && pickedIds.every((id) => isFav("p", id));
  favBtn.innerHTML = ico("bookmark") + (allFav ? "取消珍藏" : "珍藏");
  saveBtn.innerHTML = ico("download") + (n ? `存 ${n} 張` : "存圖");
  wall.querySelectorAll("[data-selday]").forEach((b) => {
    const dayIds = [...(b.closest(".wall-day")?.querySelectorAll("[data-open]") || [])].map((x) => x.dataset.open),
      on = dayIds.length > 0 && dayIds.every((id) => wallSel.has(id));
    b.setAttribute("aria-pressed", String(on));
    b.textContent = on ? "取消這天" : "選這天";
  });
  if (typeof syncPhTop === "function") syncPhTop();
}
function exitWallSel() {
  if (!wallSelMode && !wallSel.size) return;
  wallSelMode = false;
  wallSel.clear();
  syncWallSelUI();
}
$("wall")?.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-selday]");
  if (!b || !wallSelMode) return;
  const ids = [...(b.closest(".wall-day")?.querySelectorAll("[data-open]") || [])].map((x) => x.dataset.open);
  if (!ids.length) return;
  const allOn = ids.every((id) => wallSel.has(id));
  if (allOn) ids.forEach((id) => wallSel.delete(id));
  else ids.forEach((id) => wallSel.add(id));
  sliderTick();
  syncWallSelUI();
});
$("phSelBtn")?.addEventListener("click", () => {
  if (wallSelMode) {
    exitWallSel();
    return;
  }
  if (!photos.length) {
    toast("還沒有照片可以選");
    return;
  }
  wallSelMode = true;
  wallSel.clear();
  haptic(10);
  syncWallSelUI();
});
$("wallSelCancel")?.addEventListener("click", exitWallSel);
$("wallSelAll")?.addEventListener("click", () => {
  const ids = [...($("wall")?.querySelectorAll("[data-open]") || [])].map((b) => b.dataset.open);
  if (!ids.length) return;
  const allOn = ids.every((id) => wallSel.has(id));
  if (allOn) ids.forEach((id) => wallSel.delete(id));
  else ids.forEach((id) => wallSel.add(id));
  sliderTick();
  syncWallSelUI();
});
$("wallSelFav")?.addEventListener("click", () => {
  const ids = [...wallSel].filter((id) => findPhoto(id));
  if (!ids.length) return;
  const allFav = ids.every((id) => isFav("p", id)),
    me = myName(),
    at = nowIso(),
    writes = [];
  haptic(18);
  for (const id of ids) {
    const fid = "p_" + id;
    if (allFav) {
      store.favs = store.favs.filter((f) => f.id !== fid);
      if (db) writes.push(commit(xRef("favs", fid).delete()));
    } else if (!isFav("p", id)) {
      const item = { id: fid, kind: "p", target: id, by: me, at };
      store.favs = store.favs.concat([item]);
      if (db) writes.push(commit(xRef("favs", fid).set({ kind: "p", target: id, by: me, at })));
    }
  }
  if (!db) saveLocal();
  renderAll();
  toast(allFav ? `已取消珍藏 ${ids.length} 張` : `已珍藏 ${ids.length} 張照片`);
  exitWallSel();
  if (writes.length) Promise.all(writes).catch(() => toast(NOSAVE));
});
$("wallSelSave")?.addEventListener("click", () =>
  busyBtn($("wallSelSave"), async () => {
    const ids = [...wallSel].filter((id) => findPhoto(id));
    if (!ids.length) return;
    if (ids.length === 1) {
      try {
        const f = await photoFile(ids[0], true);
        if (!f) throw new Error("no photo");
        downloadBlob(f.name, f.blob);
        toast("下載好了 ⬇️");
        exitWallSel();
      } catch (e) {
        toast("下載不了，可以點開大圖再按「下載」試試");
      }
      return;
    }
    const files = [],
      seq = {};
    let miss = 0;
    for (let i = 0; i < ids.length; i++) {
      toast(`打包中 ${i + 1} / ${ids.length}…`, 2500);
      try {
        const f = await photoFile(ids[i], true);
        if (!f) {
          miss++;
          continue;
        }
        const k = `${f.p.date || key(today())}_${f.p.by || "照片"}`;
        seq[k] = (seq[k] || 0) + 1;
        const ext = (f.name.split(".").pop() || "jpg").toLowerCase();
        files.push({
          name: `${k}_${seq[k]}.${ext}`,
          date: isDay(f.p.date) ? f.p.date : key(today()),
          data: new Uint8Array(await f.blob.arrayBuffer()),
        });
      } catch (e) {
        miss++;
      }
    }
    if (!files.length) {
      toast("沒有下載到照片，請稍後再試");
      return;
    }
    const blob = makeZip(files);
    downloadBlob(`戀愛基地精選_${files.length}張_${key(today())}.zip`, blob);
    toast(miss ? `下載好了 ${files.length} 張（${miss} 張失敗）⬇️` : `下載好了（${files.length} 張）⬇️`);
    exitWallSel();
  }),
);
function renderWall() {
  const w = $("wall"),
    q = ($("phSearch")?.value || "").trim().toLowerCase(),
    sn = $("phSearchN");
  if (!db) {
    w.innerHTML = '<div class="empty">要連上伺服器才看得到照片。</div>';
    $("wallMore").hidden = true;
    if (sn) sn.textContent = "";
    renderWallMonthSel([]);
    if (wallSelMode) exitWallSel();
    return;
  }
  if (photoErr === "rules") {
    w.innerHTML = '<div class="empty">照片功能還沒開通：要先到 Firebase 更新一次「規則」。</div>';
    $("wallMore").hidden = true;
    if (sn) sn.textContent = "";
    renderWallMonthSel([]);
    if (wallSelMode) exitWallSel();
    return;
  }
  if (!photos.length) {
    w.innerHTML = '<div class="empty">還沒有照片，到「日記」頁上傳今天的第一張吧！</div>';
    $("wallMore").hidden = true;
    if (sn) sn.textContent = "";
    renderWallMonthSel([]);
    if (wallSelMode) exitWallSel();
    return;
  }
  // 照片牆篩選：全部／我的／對方的／有寫一句話的／珍藏＋文字或日期搜尋
  const hit = (p) =>
    !q ||
    [p.cap, p.date, shortDate(p.date), p.by].some((v) =>
      String(v || "")
        .toLowerCase()
        .includes(q),
    );
  const shown = photos.filter((p) => phPass(p, phFilter) && hit(p));
  if (sn) sn.textContent = q && shown.length ? `找到 ${shown.length} 張` : "";
  if (!shown.length) {
    w.innerHTML = `<div class="empty">${q ? `找不到「${esc(q)}」的照片。` : phFilter === "fav" ? "還沒有珍藏的照片，點開照片按書籤就能珍藏。" : phFilter === "cap" ? "還沒有寫了一句話的照片。" : phFilter === "me" ? "你還沒傳過照片。" : "對方還沒傳過照片。"}</div>`;
    wallHtml = "";
    $("wallMore").hidden = !photoHasMore;
    renderWallMonthSel([]);
    if (wallSelMode) {
      wallSel.clear();
      syncWallSelUI();
    }
    return;
  }
  const byDay = new Map();
  shown.forEach((p) => {
    if (!byDay.has(p.date)) byDay.set(p.date, []);
    byDay.get(p.date).push(p);
  });
  const days = [...byDay.keys()].sort().reverse();
  const wk = "日一二三四五六";
  const parts = days.map((d) => {
    const [y, m, dd] = d.split("-").map(Number);
    const dt = new Date(y, m - 1, dd);
    const head = shortDate(d) || `${m}/${dd}`;
    return [
      d,
      `<div class="wall-day" data-day="${esc(d)}"><div class="wall-day-head"><h3>${head}（${wk[dt.getDay()]}）</h3><button type="button" class="btn ghost small wall-day-sel" data-selday="${esc(d)}" aria-pressed="false">選這天</button></div>` +
        `<div class="wall-grid">${byDay
          .get(d)
          .map((p) => photoBtn(p, ""))
          .join("")}</div></div>`,
    ];
  });
  const html = parts.map((x) => x[1]).join("");
  if (wallHtml === html && w.firstElementChild?.classList.contains("wall-day")) {
    $("wallMore").hidden = !photoHasMore;
    renderWallMonthSel(days);
    if (wallSelMode) syncWallSelUI();
    return;
  }
  // 一天一組比對：沒變的日期整組留著（照片不用重新解碼，往下滑自動載入更早的照片時不會閃、不會頓），
  // 只有新的或有變動的日期才重畫
  const old = new Map();
  w.querySelectorAll(":scope > .wall-day").forEach((el) => old.set(el.dataset.day, el));
  if (!old.size) {
    w.innerHTML = "";
    wallDayHtml.clear();
  }
  const tpl = document.createElement("template");
  let at = w.firstChild;
  parts.forEach(([d, h]) => {
    let el = old.get(d);
    if (!el || wallDayHtml.get(d) !== h) {
      tpl.innerHTML = h; // esc-ok: h 是上面用 esc 和 photoBtn 組好的
      const fresh = tpl.content.firstElementChild;
      if (el) {
        el.replaceWith(fresh);
        if (at === el) at = fresh;
      }
      el = fresh;
    }
    old.delete(d);
    wallDayHtml.set(d, h);
    if (el !== at) w.insertBefore(el, at);
    at = el.nextSibling;
  });
  old.forEach((el, d) => {
    el.remove();
    wallDayHtml.delete(d);
  });
  while (at) {
    const nx = at.nextSibling;
    at.remove();
    at = nx;
  }
  wallHtml = html;
  $("wallMore").hidden = !photoHasMore;
  renderWallMonthSel(days);
  if (wallSelMode) syncWallSelUI();
}

function loadImg(file) {
  return new Promise((res, rej) => {
    if (typeof createImageBitmap === "function") {
      createImageBitmap(file)
        .then((bm) => res({ im: bm, url: "", close: () => bm.close && bm.close() }))
        .catch(() => loadImgTag(file).then(res, rej));
      return;
    }
    loadImgTag(file).then(res, rej);
  });
}
function loadImgTag(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => res({ im, url, close: () => URL.revokeObjectURL(url) });
    im.onerror = () => {
      URL.revokeObjectURL(url);
      rej(new Error("decode"));
    };
    im.src = url;
  });
}
// 讓出一個畫面更新時機，避免連續處理多張照片時畫面短暫凍住（背景分頁時最多等 32ms）
function yieldFrame() {
  return new Promise((res) => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      res();
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(go);
    setTimeout(go, 32);
  });
}
// 優先用非同步 toBlob 讓瀏覽器在背景執行緒壓縮，不支援時再退回 toDataURL
// 會存 WebP 的手機（Android Chrome）存 WebP：一樣清楚、檔案小約兩成；存不了的（iPhone Safari 會偷偷變成 PNG）照舊存 JPEG
let webpOk = null;
function canvasToDataUrl(c, q) {
  if (typeof c.toBlob !== "function") return Promise.resolve(c.toDataURL("image/jpeg", q));
  const type = webpOk === false ? "image/jpeg" : "image/webp";
  return new Promise((res) => {
    c.toBlob(
      (blob) => {
        if (type === "image/webp" && (!blob || blob.type !== "image/webp")) {
          webpOk = false;
          return canvasToDataUrl(c, q).then(res);
        }
        if (type === "image/webp") webpOk = true;
        if (!blob) {
          res(c.toDataURL("image/jpeg", q));
          return;
        }
        const r = new FileReader();
        r.onload = () => res(typeof r.result === "string" ? r.result : c.toDataURL("image/jpeg", q));
        r.onerror = () => res(c.toDataURL("image/jpeg", q));
        r.readAsDataURL(blob);
      },
      type,
      q,
    );
  });
}
// 照片檔案的副檔名（以前的照片都是 JPEG，新的可能是 WebP）
const imgExt = (t) => ({ "image/png": "png", "image/webp": "webp" })[String(t).replace(/^data:|;.*$/g, "")] || "jpg";
async function shrink(im, side, maxLen, q) {
  const iw = im.naturalWidth || im.width,
    ih = im.naturalHeight || im.height;
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d");
  let out = "",
    lastW = 0,
    lastH = 0;
  for (let n = 0; n < 10; n++) {
    const s = Math.min(1, side / Math.max(iw, ih));
    const w = Math.max(1, Math.round(iw * s)),
      h = Math.max(1, Math.round(ih * s));
    if (w !== lastW || h !== lastH) {
      c.width = lastW = w;
      c.height = lastH = h;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(im, 0, 0, w, h);
    }
    out = await canvasToDataUrl(c, q);
    if (out.length <= maxLen) break;
    if (q > 0.55) q -= 0.1;
    else side *= 0.8;
    await yieldFrame();
  }
  c.width = c.height = 0;
  return out;
}
// 照片牆往下滑到快到底就自動載入更早的 30 張（不用按按鈕）；按鈕留著當備用，載入中圖示轉圈
// 只對最新 30 張開即時監聽，更早的照片改用一次性的游標分頁往下追加，滑很深也不會讓監聽越來越肥
let wallLoading = false;
async function loadMorePhotos(quiet) {
  if (wallLoading || !photoHasMore || !db) return;
  if (!photoCursor) {
    photoHasMore = false;
    $("wallMore").hidden = true;
    return;
  }
  wallLoading = true;
  $("wallMore").classList.add("busy");
  try {
    const s = await db.collection("photos").orderBy("date", "desc").startAfter(photoCursor).limit(30).get();
    if (s.docs.length) photoCursor = s.docs[s.docs.length - 1];
    photoHasMore = s.docs.length >= 30;
    const seen = new Set(photoOlder.map((p) => p.id));
    s.docs.forEach((d) => {
      const p = { id: d.id, ...d.data() };
      if (!p.trashed && !seen.has(p.id)) {
        seen.add(p.id);
        photoOlder.push(p);
      }
    });
    mergePhotos();
    renderAll();
    if (!photoHasMore) savePhCounts();
  } catch (e) {
    if (!quiet) toast("載入更早的照片失敗，請稍後再試");
  } finally {
    requestAnimationFrame(wallLoaded);
  }
}
function wallLoaded() {
  if (!wallLoading) return;
  wallLoading = false;
  $("wallMore").classList.remove("busy");
  // 載入的照片不夠把頁面撐長、底部還在眼前時，接著再載一批（IntersectionObserver 不會再通知一次）
  requestAnimationFrame(() => {
    const m = $("wallMore");
    if (!m.hidden && shownNow(m) && m.getBoundingClientRect().top < innerHeight + 800) loadMorePhotos();
  });
}
$("wallMore").onclick = loadMorePhotos;
if ("IntersectionObserver" in window)
  new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && shownNow($("wallMore")) && loadMorePhotos(), {
    rootMargin: "0px 0px 800px 0px",
  }).observe($("wallMore"));
// 長按照片（約半秒）直接存原圖到手機，不用先點開大圖；手指移動、放開或開始滑動（pointercancel）就取消
let lpTimer = 0,
  lpXY = null,
  lpFired = 0;
const lpCancel = () => {
  clearTimeout(lpTimer);
  lpTimer = 0;
  lpXY = null;
};
document.addEventListener("pointerdown", (ev) => {
  // 只給手機觸控用：電腦上按住滑鼠不要下載
  const o = ev.pointerType !== "mouse" && ev.button === 0 && ev.target.closest("[data-open]");
  lpCancel();
  if (!o || ev.target.closest("[data-capedit]") || (wallSelMode && o.closest("#wall"))) return;
  lpXY = [ev.clientX, ev.clientY];
  lpTimer = setTimeout(async () => {
    lpTimer = 0;
    lpFired = Date.now();
    if (navigator.vibrate) navigator.vibrate(15);
    o.classList.add("saving");
    toast("存照片中…", 1500);
    try {
      const f = await photoFile(o.dataset.open);
      if (!f) throw new Error("no photo");
      downloadBlob(f.name, f.blob);
      toast("存好了 ⬇️");
    } catch (e) {
      toast("存不了，點開大圖再按「下載」試試");
    } finally {
      o.classList.remove("saving");
    }
  }, 550);
});
document.addEventListener("pointermove", (ev) => {
  if (lpXY && Math.hypot(ev.clientX - lpXY[0], ev.clientY - lpXY[1]) > 10) lpCancel();
});
["pointerup", "pointercancel"].forEach((t) => document.addEventListener(t, lpCancel, true));
// 長按存完照片後放開手指，不要又順便打開大圖
document.addEventListener(
  "click",
  (ev) => {
    if (lpFired && Date.now() - lpFired < 800 && ev.target.closest("[data-open]")) {
      lpFired = 0;
      ev.stopPropagation();
      ev.preventDefault();
    }
  },
  true,
);
// 照片上不要跳出瀏覽器自己的長按選單（那個只會存到小縮圖）
document.addEventListener("contextmenu", (ev) => {
  if (ev.target.closest("[data-open]")) ev.preventDefault();
});
document.addEventListener("click", (ev) => {
  const u = ev.target.closest("[data-up]");
  if (u && !u.disabled) {
    if (!db || photoErr || uploading) return;
    pendingDate = u.dataset.up;
    $("photoFile").multiple = true;
    $("photoFile").value = "";
    $("photoFile").click();
    return;
  }
  const o = ev.target.closest("[data-open]");
  if (o) {
    if (wallSelMode && o.closest("#wall") && !ev.target.closest("[data-capedit]")) {
      const pid = o.dataset.open;
      if (wallSel.has(pid)) wallSel.delete(pid);
      else wallSel.add(pid);
      haptic(8);
      syncWallSelUI();
      return;
    }
    lbOriginEl = o; // 大圖從這張縮圖的位置長出來
    const box = o.closest("#wall") || o.closest(".wall-grid,.ph-big") || o.parentElement;
    lbSrcBox = box;
    openPhoto(
      o.dataset.open,
      [...box.querySelectorAll("[data-open]")].map((x) => x.dataset.open),
    );
  }
});
// 上傳中：兩個小人一起扛著一張照片走路（一左一右輪流跳），旁邊寫進度
let carryArt = "";
function upHtml(prog) {
  if (!carryArt)
    carryArt =
      `<span class="carry" aria-hidden="true"><span class="cr-p a">${face(NAMES[0], { mood: "excited" })}</span>` +
      `<span class="cr-ph">${ico("photo")}</span><span class="cr-p b">${face(NAMES[1], { mood: "excited" })}</span></span>`;
  return carryArt + `<span>${prog ? `上傳中 ${esc(prog)}` : "上傳中"}…</span>`;
}
// 上傳一張照片（每日照片和日記照片共用）：壓縮後存原圖到 pics、縮圖和說明到 photos
// opt.id 不給就用「日期_名字_亂數」；opt.entry 是所屬日記
const newPhotoId = (date) => `${date}_${myName()}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
async function savePhoto(file, date, opt = {}) {
  const { im, url, close } = await loadImg(file);
  let img, th;
  try {
    img = await shrinkFull(im);
    await yieldFrame();
    th = await shrinkThumb(im);
  } finally {
    if (close) close();
    else if (url) URL.revokeObjectURL(url);
  }
  const id = opt.id || newPhotoId(date);
  const meta = { date, by: myName(), th, cap: "", at: nowIso() };
  if (opt.entry) meta.entry = opt.entry;
  // 同時寫入原圖、縮圖與每日打卡紀錄，確保弱網下 0.2 秒內全部鎖進本機離線佇列
  const pPic = db.collection("pics").doc(id).set({ img, date, by: myName() });
  const pMeta = db.collection("photos").doc(id).set(meta);
  picCache.set(id, img);
  if (phSharp.size >= 20 && !phSharp.has(id)) phSharp.delete(phSharp.keys().next().value);
  phSharp.set(id, img);
  const item = { id, ...meta };
  Object.defineProperty(item, "_file", { value: file }); // 上傳失敗時「再試一次」用同一個檔案，不用重新選
  if (isCapPhoto(item)) {
    putCapPhotos([item]);
  } else {
    photos = photos.filter((p) => p.id !== id).concat([item]);
    calPhotos = calPhotos.filter((p) => p.id !== id).concat([item]);
  }
  const writeP = Promise.all([pPic, pMeta]);
  // 照片已經在畫面上了，不等伺服器回覆；呼叫的地方用 _commit 在背景確認有沒有存到
  item._writeP = writeP;
  item._commit = commit(writeP, 5000);
  item._origP = origEnqueue(id, file, !opt.deferOrig);
  return item;
}
// 背景確認一批照片有沒有存到：沒存成功的從畫面拿掉並提示，存在手機還沒上傳的提醒一下
// retry：給了就在失敗的提示上加「再試一次」，用剛剛那幾個檔案重傳
function settlePhotos(items, errMsg, retry) {
  return Promise.all(
    items.map((it) =>
      it._commit.then(
        (synced) => ({ it, synced }),
        (e) => ({ it, e }),
      ),
    ),
  ).then((rs) => {
    const bad = rs.filter((r) => r.e);
    if (bad.length) {
      const ids = new Set(bad.map((r) => r.it.id));
      photos = photos.filter((p) => !ids.has(p.id));
      calPhotos = calPhotos.filter((p) => !ids.has(p.id));
      capPhotos = capPhotos.filter((p) => !ids.has(p.id));
      ids.forEach(dropPicCache);
      const files = bad.map((r) => r.it._file).filter(Boolean),
        denied = bad.some((r) => r.e && r.e.code === "permission-denied");
      if (retry && files.length && !denied)
        toast(errMsg(bad[0].e).replace(/，請再試一次$/, ""), 8000, {
          label: "再試一次",
          icon: "refresh",
          fn: () => retry(files),
        });
      else toast(errMsg(bad[0].e));
      renderAll();
    } else if (rs.some((r) => !r.synced) && navigator.onLine) toast(QUEUED_HINT, 4500);
    updateSyncStatus();
    return rs.length - bad.length;
  });
}
function photoErrMsg(e) {
  if (e && e.code === "permission-denied") return "照片功能還沒開通，要先更新 Firebase 規則";
  if (e && e.message === "decode") return "有照片讀不到，換一張試試";
  return "有照片上傳失敗，請再試一次";
}
$("photoFile").addEventListener("change", () => {
  const date = pendingDate,
    files = pickFiles($("photoFile").files || [], 99);
  if (files.length && date) uploadDayPhotos(files, date);
});
// 傳今天（或某一天）的照片；失敗時提示上的「再試一次」也是呼叫這裡
async function uploadDayPhotos(files, date) {
  if (uploading) return;
  if (!myName()) {
    toast("請先登出再選你是誰");
    return;
  }
  const mainId = date + "_" + myName(),
    hasMain = myPhotos(date).some((p) => p.id === mainId);
  const room = DAY_PH_MAX - myPhotos(date).length;
  if (files.length > room) {
    files = files.slice(0, Math.max(0, room));
    toast(`一天最多 ${DAY_PH_MAX} 張，只放前 ${files.length} 張`);
  }
  if (!files.length) return;
  uploading = date;
  uploadingProg = files.length > 1 ? `1 / ${files.length}` : "";
  renderAll();
  const earned = !store.bonus.some((b) => b.id === mainId),
    partner = store.bonus.some((b) => b.date === date && b.by !== myName());
  let bonusSaved = false,
    ok = 0,
    msg = "";
  const writePs = [],
    savedList = [];
  await withBusy(async () => {
    for (let i = 0; i < files.length; i++) {
      if (files.length > 1) {
        uploadingProg = `${i + 1} / ${files.length}`;
        renderTodayPhotos();
      }
      try {
        // 第一張用固定的 id（日期_名字），其他張加亂數；原圖等整批壓完再統一送，省記憶體
        const saved = await savePhoto(files[i], date, {
          ...(!hasMain && ok === 0 ? { id: mainId } : {}),
          deferOrig: true,
        });
        if (earned && !bonusSaved) {
          bonusSaved = true;
          const doc = { date, xp: PHOTO_BONUS, by: myName(), at: nowIso() };
          store.bonus.push({ id: mainId, ...doc });
          xRef("bonus", mainId)
            .set(doc)
            .catch(() => {});
        }
        writePs.push(saved._writeP);
        savedList.push(saved);
        ok++;
        if (i < files.length - 1) renderAll();
      } catch (e) {
        msg = photoErrMsg(e);
      }
    }
  });
  if (ok) Promise.allSettled(savedList.map((x) => x._origP)).then(() => origFlush());
  uploading = null;
  uploadingProg = "";
  updateSyncStatus();
  if (ok) {
    const n = ok > 1 ? `${ok} 張照片` : "照片";
    const okMsg =
      msg ||
      (earned && partner
        ? `兩個人都傳了！+${PHOTO_BONUS} XP 📸`
        : earned
          ? `${n}上傳好了 📸 等對方也傳就 +${PHOTO_BONUS} XP`
          : `${n}上傳好了 📸`);
    lastCommitSynced = navigator.onLine;
    saveToast(okMsg);
    settlePhotos(savedList, photoErrMsg, (fs) => uploadDayPhotos(fs, date));
    notifyPartner(
      "📷 今日照片",
      `${myName()}傳了${ok > 1 ? ` ${ok} 張` : ""}今天的照片`,
      "#quests",
      "photo-" + date,
      Promise.all(writePs),
    );
  } else if (msg) toast(msg);
  renderAll();
}
let lbId = null,
  lbList = [],
  lbFull = "",
  lbBaseCount = "",
  lbSlowTimer = 0;
const picCache = new Map();
const picInFlight = new Map();
// 照片換過（同一個 id 新的圖）：記憶體和手機裡存的舊圖都不能再用，下次一定從雲端拿新的
const picStale = new Set();
function dropPicCache(id) {
  picCache.delete(id);
  phSharp.delete(id);
  picInFlight.delete(id);
  picStale.add(id);
  caches
    .open(PIC_KEEP)
    .then((c) => c.delete(picKeepUrl(id)))
    .catch(() => {});
}
// ===== 沒網路也能看最近的照片 =====
// 最近 40 張照片的大圖另外存在手機的快取（love-base-pics-1，大約 10～15MB）：沒訊號時大圖、輪播照樣打得開
// 存的時機：看過的大圖順便存；打開網站一陣子後在背景把最近的補齊（省數據、確定是行動網路時不補）
const PIC_KEEP = "love-base-pics-1",
  PIC_KEEP_N = 40;
const picKeepUrl = (id) => "/pic/" + encodeURIComponent(id);
async function picKept(id) {
  try {
    const r = await (await caches.open(PIC_KEEP)).match(picKeepUrl(id));
    return r ? await r.text() : "";
  } catch (e) {
    return "";
  }
}
async function picKeep(id, img) {
  try {
    const c = await caches.open(PIC_KEEP);
    await c.put(picKeepUrl(id), new Response(img, { headers: { "Content-Type": "text/plain" } }));
  } catch (e) {}
}
// 只留最近的 PIC_KEEP_N 張（照日期排），其他的刪掉
async function picKeepTrim() {
  try {
    const keep = new Set(recentPhotoIds().map(picKeepUrl)),
      c = await caches.open(PIC_KEEP);
    for (const k of await c.keys()) if (!keep.has(new URL(k.url).pathname)) await c.delete(k);
  } catch (e) {}
}
const recentPhotoIds = () =>
  photos
    .filter((p) => p.id && !p.trashed)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.at).localeCompare(String(a.at)))
    .slice(0, PIC_KEEP_N)
    .map((p) => p.id);
let picPreBusy = false;
async function prefetchRecentPics() {
  const c = navigator.connection;
  if (picPreBusy || !db || !navigator.onLine || document.hidden || !("caches" in window)) return;
  if (c && (c.saveData || c.type === "cellular")) return;
  if (Date.now() - (prefetchRecentPics.at || 0) < 600000) return;
  prefetchRecentPics.at = Date.now();
  picPreBusy = true;
  try {
    for (const id of recentPhotoIds()) {
      // 正在看大圖或輪播時先讓出網路
      if (document.hidden || !navigator.onLine || lbId || show) {
        prefetchRecentPics.at = 0;
        break;
      }
      if (await picKept(id)) continue;
      await fetchPicImg(id).catch(() => {});
    }
    await picKeepTrim();
  } finally {
    picPreBusy = false;
  }
}
function fetchPicImg(id) {
  if (picCache.has(id)) return Promise.resolve(picCache.get(id));
  if (!db) return Promise.resolve("");
  if (picInFlight.has(id)) return picInFlight.get(id);
  const remember = (img) => {
    if (img) {
      if (picCache.size >= 24) picCache.delete(picCache.keys().next().value);
      picCache.set(id, img);
    }
    return img;
  };
  // 手機裡存過的（最近的照片）直接拿，比再從雲端抓快很多；沒存過才上網抓
  const stale = picStale.has(id) && navigator.onLine;
  const p = (stale ? Promise.resolve("") : picKept(id).catch(() => ""))
    .then(
      (kept) =>
        kept ||
        db
          .collection("pics")
          .doc(id)
          .get()
          .then((s) => {
            const img = (s.exists && s.data()?.img) || "";
            picStale.delete(id);
            // 最近的照片才存進手機（太舊的看一下就好，不佔空間）
            if (img && recentPhotoIds().includes(id)) picKeep(id, img);
            return img;
          })
          .catch((e) => picKept(id).then((k) => k || Promise.reject(e))),
    )
    .then(remember)
    .finally(() => picInFlight.delete(id));
  picInFlight.set(id, p);
  return p;
}
