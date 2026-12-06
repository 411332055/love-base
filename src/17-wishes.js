// 願望清單
/* ===== 願望清單 ===== */
// 願望分類：存在願望的 cat 欄位，舊願望沒有這個欄位就算「其他」
// 約會計畫（done/x~dates~id）：哪一天、行程一站一站（stops），結束後按「變成回憶」done=true
const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ""));
const datesOn = (k) => store.dates.filter((d) => d.date === k);
const upcomingDates = () =>
  store.dates.filter((d) => !d.done && isDay(d.date)).sort((a, b) => a.date.localeCompare(b.date) || byAt(a, b));
const mdw = (k) => {
  const d = fromKey(k);
  return `${d.getMonth() + 1}/${d.getDate()}（${"日一二三四五六"[d.getDay()]}）`;
};
let wishDoneOpen = false;
// 想做的事的分類（cat 欄位，舊資料沒有就算「其他」）：線條圖示＋顏色
const WCAT = {
  eat: ["想吃", "food", "var(--cat-eat)"],
  go: ["想去", "pin", "var(--cat-go)"],
  do: ["想做", "sparkles", "var(--cat-do)"],
};
// 記下來時不用選分類：一開始是「未分類」，之後在清單上點左邊的圖示慢慢分（舊資料的空分類也算未分類）
const catOf = (w) => WCAT[w.cat] || null;
const PLUS = '<path d="M12 5l0 14"/><path d="M5 12l14 0"/>';
const catIco = (w) =>
  catOf(w)
    ? `<span class="idea-ic" style="--ic:${catOf(w)[2]}">${ico(catOf(w)[1])}</span>`
    : `<span class="idea-ic none"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${PLUS}</svg></span>`;
let wFilter = ""; // 清單上方的分類篩選（空的＝全部）
let catOpen = null; // 正在選分類的那一件
let wishDateOpen = null; // 正在選要排進哪次約會的那一件（清單重畫時不會自己收起來）
let wishPicked = null; // 「幫我們挑一件」剛挑到的那一件：閃一下框
// 從某一件按地圖鈕出去找地方：記著是哪一件（30 分鐘內回來，那一件下面問「找到地方了嗎？」）
const MAP_BACK_KEY = "love-base-map-wish",
  MAP_BACK_MS = 30 * 60 * 1000;
const wishMapPlace = {}; // 貼上的地點，還沒選要排進哪次約會：{ 想做的事 id: "想做的事｜店名 連結" }
function mapBackId() {
  try {
    const v = JSON.parse(sessionStorage.getItem(MAP_BACK_KEY) || "null");
    return v && Date.now() - v.at < MAP_BACK_MS ? v.id : null;
  } catch (e) {
    return null;
  }
}
function setMapBack(id) {
  try {
    if (id) sessionStorage.setItem(MAP_BACK_KEY, JSON.stringify({ id, at: Date.now() }));
    else sessionStorage.removeItem(MAP_BACK_KEY);
  } catch (e) {}
}
// 貼上地圖連結 → 變成「想做的事｜店名」：已經排進約會就直接改那一站，還沒排就問要排進哪一次
async function wishPasteMap(w) {
  const r = await readMapClip();
  if (!r) return;
  setMapBack(null);
  const text = `${w.text}${r.name && r.name !== w.text ? "｜" + r.name : ""} ${r.url}`;
  const d = wishDates(w.id)[0];
  if (d) {
    mutateStops(d, (cur) => cur.map((st) => (st.wish === w.id ? { ...st, text } : st)));
    toast(`📍 ${mdw(d.date)} 那一站換成你找的地方了`);
    renderWishes();
    return;
  }
  wishMapPlace[w.id] = text;
  wishDateOpen = w.id;
  catOpen = null;
  renderWishes();
}
function renderWCatPick() {
  const box = $("wCatPick"),
    open = store.wishes.filter((w) => !w.done);
  box.hidden = !open.some((w) => catOf(w));
  if (box.hidden) {
    wFilter = "";
    return;
  }
  const n = (k) => open.filter((w) => (k ? w.cat === k : true)).length;
  box.innerHTML =
    `<button type="button" data-wf="" aria-pressed="${!wFilter}">全部 ${n("")}</button>` +
    Object.entries(WCAT)
      .map(
        ([k, [l, i, c]]) =>
          `<button type="button" data-wf="${k}" aria-pressed="${wFilter === k}" style="--ic:${c}">${ico(i)}${l} ${n(k)}</button>`,
      )
      .join("");
  box.querySelectorAll("button").forEach(
    (b) =>
      (b.onclick = () => {
        wFilter = wFilter === b.dataset.wf ? "" : b.dataset.wf;
        renderWishes();
      }),
  );
}
// 地圖鈕要搜什麼（每一件都有，做什麼都需要一個地方）：想去的搜地點；想吃的搜吃的（「吃鬆餅」→「鬆餅」）；
// 想做的搜要做的事（「一起拼拼圖」→「拼拼圖」，Google 地圖會找附近能做的店）。回傳 [要搜的字, 當成哪一類]（按鈕顏色跟著那一類）
function mapQuery(w) {
  const t = String(w.text || "")
    .replace(/https?:\/\/\S+/g, "")
    .trim();
  const eat = /^(一起)?(去)?(吃|喝)/;
  // 還沒分類的也看字猜：「吃…」「喝…」當想吃，「去…」當想去
  const cat = WCAT[w.cat] ? w.cat : eat.test(t) ? "eat" : /^(一起)?去/.test(t) ? "go" : "";
  if (cat === "eat") return [t.replace(/^(一起)?(去)?(吃|喝)(個|一下|一頓)?/, "").trim() || t, cat];
  if (cat === "do") return [t.replace(/^(一起)?(去)?/, "").trim() || t, cat];
  return [t, cat];
}
// 想一起做的事（以前叫願望，資料還是 x~wishes~）：很簡單的一張清單，排約會時從這裡挑；
// 約會「變成回憶」時排進去的那幾件會自動標成去過了
const WISH_SEARCH_MIN = 10,
  WISH_MAP_BACK_MS = 400,
  WISH_PICK_MS = 1500;
function shortWishDone(d) {
  const v = String(d || "");
  return v.slice(0, 4) === String(new Date().getFullYear()) && v.length >= 10
    ? `${+v.slice(5, 7)}/${+v.slice(8, 10)}`
    : v;
}
// 畫單一筆想一起做的事（分類圖示｜內容與小字｜地圖｜排進約會｜展開列）
function wishRowHtml(w, back) {
  const pd = !w.done && wishDates(w.id)[0],
    [place, mapCat] = mapQuery(w);
  return (
    `<div class="swipe"><button class="swipe-del del" type="button" data-id="${esc(w.id)}" tabindex="-1">${ico("trash")}刪除</button>` +
    `<div class="wish${w.done ? " done" : pd ? " planned" : ""}${wishPicked === w.id ? " picked" : ""}">` +
    `<button type="button" class="idea-cat" data-cat="${esc(w.id)}" aria-expanded="${catOpen === w.id}" aria-label="分類：${catOf(w)?.[0] || "未分類"}，點一下選分類、改字、刪除">${catIco(w)}</button>` +
    `<span class="t"><b>${escLink(w.text)}</b><span class="w-sub">${avatar(w.by)}${esc(w.by || "")}` + // esc-ok: avatar() 只畫兩個人的小角色，名字有 esc
    (w.done
      ? ` · <span class="nw">${esc(shortWishDone(w.doneDate))} ${w.doneBy ? "約會去過了" : "完成"}</span>`
      : pd
        ? `<a class="plan-pill on" href="#wishes" data-gotodate="${esc(pd.id)}">${ico("calendar")}${esc(mdw(pd.date))}${pd.date === key(today()) ? " 就是今天" : " 約會"}</a>`
        : "") +
    `</span></span>` +
    (place && !w.done
      ? `<a class="w-act w-map" data-wc="${mapCat}" data-wmap="${esc(w.id)}" href="https://www.google.com/maps/search/?api=1&query=${esc(encodeURIComponent(place))}" target="_blank" rel="noopener noreferrer" aria-label="在 Google 地圖找「${esc(place)}」">${ico("pin")}</a>`
      : "") +
    (w.done
      ? isDay(w.doneDate)
        ? `<button type="button" class="w-act" data-wday="${esc(w.doneDate)}" aria-label="看那天">${ico("chevR")}</button>`
        : ""
      : `<button type="button" class="w-act w-plan" data-todate="${esc(w.id)}" aria-label="排進約會"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.5 21h-6.5a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v5"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/><path d="M16 19h6"/><path d="M19 16v6"/></svg></button>`) +
    `<div class="wish-extra">` +
    (back === w.id && !w.done && catOpen !== w.id && wishDateOpen !== w.id
      ? `<div class="map-back">${ico("pin")}<span>找到地方了嗎？在 Google 地圖按「分享」→「複製連結」</span>` +
        `<button type="button" class="btn small" data-wpaste="${esc(w.id)}">貼上</button>` +
        `<button type="button" class="btn ghost small" data-wnoback>不用了</button></div>`
      : "") +
    (catOpen === w.id
      ? `<div class="idea-cats cat-pick">${Object.entries(WCAT)
          .map(
            ([k, [l, i, c]]) =>
              `<button type="button" data-setcat="${k}" data-wid="${esc(w.id)}" aria-pressed="${w.cat === k}" style="--ic:${c}">${ico(i)}${l}</button>`,
          )
          .join(
            "",
          )}<button type="button" data-wedit="${esc(w.id)}">${ico("pencil")}改字</button><button type="button" class="del" data-id="${esc(w.id)}">${ico("trash")}刪除</button></div>`
      : "") +
    `</div></div></div>`
  );
}
// 打開想一起做的事「改字」行內表單
function openWishEdit(card, w) {
  const pick = card.querySelector(".cat-pick");
  if (pick) pick.remove();
  catOpen = null; // 之後重畫也不要再把分類那排打開
  if (card.querySelector(".inline-edit")) return;
  const f = document.createElement("form");
  f.className = "inline-edit";
  f.innerHTML = `<input maxlength="120" required aria-label="修改想一起做的事"><button class="btn small" type="submit">存檔</button><button class="btn ghost small" type="button" data-cancel>取消</button>`;
  const inp = f.querySelector("input");
  inp.value = String(w.text || "");
  card.querySelector(".wish-extra").append(f); // 放在下面那一整行，不要擠進一行一件的格子裡
  inp.focus();
  inp.setSelectionRange(inp.value.length, inp.value.length);
  f.querySelector("[data-cancel]").onclick = () => {
    catOpen = null;
    renderWishes();
  };
  f.onsubmit = (ev) => {
    ev.preventDefault();
    const text = inp.value.trim();
    if (!text) return;
    inp.blur(); // 離開輸入框，清單才會重畫
    catOpen = null;
    if (text !== w.text) updDoc("wishes", w.id, { text });
    else renderWishes();
  };
}
// 綁定想一起做的事清單上的所有按鈕與互動
function bindWishEvents(box, free, q) {
  box.querySelectorAll("[data-wday]").forEach((b) => (b.onclick = () => openDay(b.dataset.wday)));
  box.querySelectorAll("[data-todate]").forEach(
    (b) =>
      (b.onclick = () => {
        wishDateOpen = wishDateOpen === b.dataset.todate ? null : b.dataset.todate;
        if (!wishDateOpen) delete wishMapPlace[b.dataset.todate];
        catOpen = null;
        renderWishes();
      }),
  );
  box.querySelectorAll("[data-wmap]").forEach((a) =>
    a.addEventListener("click", () => {
      setMapBack(a.dataset.wmap);
      setTimeout(renderWishes, WISH_MAP_BACK_MS); // 回來時那一件下面就有「貼上」
    }),
  );
  box.querySelectorAll("[data-wpaste]").forEach(
    (b) =>
      (b.onclick = () => {
        const w = store.wishes.find((x) => x.id === b.dataset.wpaste);
        if (w) wishPasteMap(w);
      }),
  );
  box.querySelectorAll("[data-wnoback]").forEach(
    (b) =>
      (b.onclick = () => {
        setMapBack(null);
        renderWishes();
      }),
  );
  if (wishDateOpen) {
    const b = box.querySelector(`[data-todate="${CSS.escape(wishDateOpen)}"]`);
    if (b) fillDatePicker(b);
    else wishDateOpen = null; // 那一件已經刪掉或做過了
  }
  // 右下角的圓鈕「挑一件」（.pick-fab，在 index.html）：還沒排的有兩件以上才出現
  const wp = $("wPick");
  wp.hidden = free.length < 2 || !!q;
  syncFabDodge();
  wp.onclick = () => {
    const w = free[Math.floor(Math.random() * free.length)];
    haptic(20);
    wp.classList.remove("roll");
    void wp.offsetWidth; // 連按也要重新轉一次
    wp.classList.add("roll");
    wishDateOpen = wishPicked = w.id;
    catOpen = null;
    renderWishes();
    setTimeout(() => (wishPicked = null), WISH_PICK_MS);
    const row = box.querySelector(`[data-todate="${CSS.escape(w.id)}"]`)?.closest(".wish");
    if (row) row.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  box.querySelectorAll("[data-gotodate]").forEach(
    (a) =>
      (a.onclick = (ev) => {
        ev.preventDefault();
        scrollToDate(a.dataset.gotodate);
      }),
  );
  box.querySelectorAll("[data-cat]").forEach(
    (b) =>
      (b.onclick = () => {
        catOpen = catOpen === b.dataset.cat ? null : b.dataset.cat;
        wishDateOpen = null;
        renderWishes();
      }),
  );
  box.querySelectorAll("[data-setcat]").forEach(
    (b) =>
      (b.onclick = () => {
        const w = store.wishes.find((x) => x.id === b.dataset.wid);
        catOpen = null;
        if (w && w.cat !== b.dataset.setcat) updDoc("wishes", w.id, { cat: b.dataset.setcat });
        else renderWishes();
      }),
  );
  box.querySelectorAll("[data-wedit]").forEach(
    (b) =>
      (b.onclick = () => {
        const w = store.wishes.find((x) => x.id === b.dataset.wedit);
        if (w) openWishEdit(b.closest(".wish"), w);
      }),
  );
}
function renderWishes() {
  const box = $("wishList"),
    q = $("wSearch").value.trim().toLowerCase();
  // 正在改字（輸入框還在打）：先不重畫，不然打到一半的字和鍵盤會不見；存檔或取消後會再畫
  if (document.activeElement?.matches?.("#wishList .inline-edit input")) return;
  $("wSearch").parentNode.hidden = store.wishes.length < WISH_SEARCH_MIN && !q;
  $("wPick").hidden = true; // 下面確定還沒排的有兩件以上才打開
  if (!store.wishes.length) {
    $("wSearchN").textContent = "";
    box.innerHTML = '<div class="empty">想到想去的地方、想吃的店、想一起做的事，就記在這裡。</div>';
    return;
  }
  renderWCatPick();
  const wishes = store.wishes.filter(
    (w) =>
      (!wFilter || w.cat === wFilter) &&
      (!q ||
        [w.text, w.by, w.doneDate, catOf(w)?.[0] || "未分類"].some((v) =>
          String(v || "")
            .toLowerCase()
            .includes(q),
        )),
  );
  $("wSearchN").textContent = q && wishes.length ? `找到 ${wishes.length} 件` : "";
  if (!wishes.length) {
    box.innerHTML = `<div class="empty">找不到「${esc(q)}」。</div>`;
    return;
  }
  // 還沒排進約會的在前面（新的在上面），排進去的放後面（照約會日期）：一眼就知道哪些還沒安排
  const inDate = (w) => wishDates(w.id)[0]?.date || "";
  const open = wishes
    .filter((w) => !w.done)
    .sort((a, b) =>
      inDate(a) && inDate(b) ? inDate(a).localeCompare(inDate(b)) : inDate(a) ? 1 : inDate(b) ? -1 : byAt(b, a),
    );
  const closed = wishes.filter((w) => w.done).sort((a, b) => String(b.doneDate).localeCompare(String(a.doneDate)));
  const back = CAN_PASTE ? mapBackId() : null;
  const free = open.filter((w) => !inDate(w));
  box.innerHTML =
    open.map((w) => wishRowHtml(w, back)).join("") +
    (closed.length
      ? `<details class="month" id="wishDoneBox" ${wishDoneOpen || q || !open.length ? "open" : ""}>` +
        `<summary>一起做過了<span>${closed.length} 件</span></summary>` +
        `<div class="month-body">${closed.map((w) => wishRowHtml(w, back)).join("")}</div></details>`
      : "");
  const doneBox = $("wishDoneBox");
  if (doneBox)
    doneBox.addEventListener("toggle", () => {
      if (!q && open.length) wishDoneOpen = doneBox.open;
    });
  bindWishEvents(box, free, q);
  if (q) markHits(box, q, ".wish .t b");
  armDelete(box, "wishes");
  // 往左滑露出紅色的「刪除」，點下去就刪（刪掉的可以從設定的垃圾桶復原），跟 iPhone 一樣
  box.querySelectorAll(".swipe-del").forEach((b) => (b.onclick = () => delDoc("wishes", b.dataset.id)));
  bindSwipeRows(box);
  if (wishJustIn) {
    wishJustIn = false;
    const first = box.querySelector(".wish");
    if (first) first.classList.add("just-in");
  }
}
// 清單往左滑出刪除鈕：一次只開一列，點別的地方就收起來
const SWIPE_W = 88;
let swipeOpen = null;
function closeSwipe(except) {
  if (swipeOpen && swipeOpen !== except) {
    swipeOpen.classList.remove("open");
    swipeOpen.querySelector(".wish,.swipe-card,.reply").style.transform = "";
  }
  if (swipeOpen !== except) swipeOpen = null;
}
document.addEventListener(
  "touchstart",
  (ev) => {
    if (swipeOpen && !ev.target.closest(".swipe.open")) closeSwipe();
  },
  { passive: true },
);
function bindSwipeRows(box) {
  box.querySelectorAll(".swipe").forEach(bindSwipeRow);
}
// 回應這種到處都會畫出來的列：第一次被摸到時才綁手勢
document.addEventListener(
  "touchstart",
  (ev) => {
    const row = ev.target.closest && ev.target.closest(".swipe");
    if (row && !row._sw) bindSwipeRow(row);
  },
  { passive: true, capture: true },
);
function bindSwipeRow(row) {
  if (row._sw) return;
  row._sw = 1;
  const card = row.querySelector(".wish,.swipe-card,.reply");
  let x0 = null,
    y0 = 0,
    mode = "",
    dx = 0;
  row.addEventListener(
    "touchstart",
    (ev) => {
      if (ev.touches.length > 1 || ev.target.closest(".swipe-del")) return;
      x0 = ev.touches[0].clientX;
      y0 = ev.touches[0].clientY;
      mode = "";
      dx = 0;
    },
    { passive: true },
  );
  row.addEventListener(
    "touchmove",
    (ev) => {
      if (x0 === null || mode === "v") return;
      const mx = ev.touches[0].clientX - x0,
        my = ev.touches[0].clientY - y0;
      if (!mode) {
        if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
        mode = Math.abs(mx) > Math.abs(my) * 1.2 ? "h" : "v";
        if (mode === "v") return;
        closeSwipe(row);
        card.style.transition = "none";
      }
      ev.preventDefault();
      const base = row.classList.contains("open") ? -SWIPE_W : 0;
      dx = Math.min(0, base + mx);
      // 拉超過刪除鈕的寬度時像橡皮筋一樣變慢
      const x = dx < -SWIPE_W ? -SWIPE_W + (dx + SWIPE_W) * 0.3 : dx;
      card.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    },
    { passive: false },
  );
  const end = () => {
    if (x0 === null) return;
    x0 = null;
    if (mode !== "h") return;
    card.style.transition = "";
    const open = dx < -SWIPE_W * 0.45;
    row.classList.toggle("open", open);
    card.style.transform = open ? `translate3d(${-SWIPE_W}px,0,0)` : "";
    if (open) {
      swipeOpen = row;
      haptic(12);
    } else if (swipeOpen === row) swipeOpen = null;
  };
  row.addEventListener("touchend", end, { passive: true });
  row.addEventListener("touchcancel", end, { passive: true });
}
let wishJustIn = false;
// 「想一起做的事」新增區：平常收合成一顆按鈕，要記新點子再展開
function showWishNew(on) {
  if (!$("wishForm") || !$("wishOpen")) return;
  $("wishForm").hidden = !on;
  $("wishOpen").hidden = on;
  $("wishOpen").setAttribute("aria-expanded", String(on));
  if (on) $("wText").focus({ preventScroll: true });
}
$("wishOpen")?.addEventListener("click", () => showWishNew(true));
$("wishCancel")?.addEventListener("click", () => showWishNew(false));
// 貼入 Google 地圖分享文字時自動整理成乾淨店名（不留長網址在清單上）
$("wText").addEventListener("paste", (ev) => {
  const raw = ev.clipboardData?.getData("text");
  if (!raw || !MAPS_RE.test(raw)) return;
  const r = mapFromShare(raw);
  if (!r?.name) return;
  ev.preventDefault();
  $("wText").value = r.name;
  haptic(10);
  toast(`已自動整理店名「${r.name}」`, 2200);
});
bindForm(
  "wishForm",
  "wSave",
  () => {
    let text = $("wText").value.trim();
    if (MAPS_RE.test(text)) {
      const r = mapFromShare(text);
      if (r?.name) text = r.name;
    }
    if (text) wishJustIn = true;
    return text && { c: "wishes", doc: { text, done: false, doneDate: null, by: myName(), at: nowIso() } };
  },
  () => {
    const text = $("wText").value.trim();
    $("wText").value = "";
    showWishNew(false);
    popFloat($("wSave"), "💡");
    saveToast("記下來了 💡");
    notifyPartner(
      "💡 想一起做的事",
      `${myName()}記了一件想一起做的事：「${text.slice(0, 28)}」`,
      "#wishes",
      "wish-new",
    );
  },
);
