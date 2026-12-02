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
// 想一起做的事（以前叫願望，資料還是 x~wishes~）：很簡單的一張清單，排約會時從這裡挑；
// 約會「變成回憶」時排進去的那幾件會自動標成去過了
function renderWishes() {
  const box = $("wishList"),
    q = $("wSearch").value.trim().toLowerCase();
  $("wSearch").parentNode.hidden = store.wishes.length < 10 && !q;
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
  const inDate = (w) => wishDates(w.id)[0]?.date || "";
  const open = wishes
    .filter((w) => !w.done)
    .sort((a, b) =>
      inDate(a) && inDate(b) ? inDate(a).localeCompare(inDate(b)) : inDate(a) ? -1 : inDate(b) ? 1 : byAt(b, a),
    );
  const closed = wishes.filter((w) => w.done).sort((a, b) => String(b.doneDate).localeCompare(String(a.doneDate)));
  const shortDone = (d) => {
    const v = String(d || "");
    return v.slice(0, 4) === String(new Date().getFullYear()) && v.length >= 10
      ? `${+v.slice(5, 7)}/${+v.slice(8, 10)}`
      : v;
  };
  // 排進去的約會用膠囊顯示，點一下跳到那個約會
  const planPill = (w) =>
    wishDates(w.id)
      .map(
        (d) =>
          `<a class="plan-pill on" href="#wishes" data-gotodate="${esc(d.id)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/></svg>${esc(mdw(d.date))}${d.date === key(today()) ? " 就是今天" : ""}</a>`,
      )
      .join("") + `<button type="button" class="plan-pill" data-todate="${esc(w.id)}">＋ 排進約會</button>`;
  const item = (w) =>
    `<div class="swipe"><button class="swipe-del del" type="button" data-id="${esc(w.id)}" tabindex="-1">${ico("trash")}刪除</button>` +
    `<div class="wish${w.done ? " done" : wishDates(w.id).length ? " planned" : ""}"><div class="t">` +
    `<button type="button" class="idea-cat" data-cat="${esc(w.id)}" aria-expanded="${catOpen === w.id}" aria-label="分類：${catOf(w)?.[0] || "未分類"}，點一下選分類">${catIco(w)}</button>` +
    `<b>${escLink(w.text)}</b></div>` +
    (catOpen === w.id
      ? `<div class="idea-cats cat-pick">${Object.entries(WCAT)
          .map(
            ([k, [l, i, c]]) =>
              `<button type="button" data-setcat="${k}" data-wid="${esc(w.id)}" aria-pressed="${w.cat === k}" style="--ic:${c}">${ico(i)}${l}</button>`,
          )
          .join("")}<button type="button" data-wedit="${esc(w.id)}">${ico("pencil")}改字</button></div>`
      : "") +
    `<div class="wish-extra"><span class="wish-by">${esc(w.by || "")}${
      w.done ? ` · <span class="nw">${esc(shortDone(w.doneDate))} ${w.doneBy ? "約會去過了" : "完成"}</span>` : ""
    }</span>${
      w.done
        ? isDay(w.doneDate)
          ? `<button type="button" class="btn ghost small" data-wday="${esc(w.doneDate)}">看那天${ico("chevR")}</button>`
          : ""
        : planPill(w)
    }<button class="btn ghost del wish-del" type="button" data-id="${esc(w.id)}" aria-label="刪除">${ico("trash")}</button></div></div></div>`;
  box.innerHTML =
    open.map(item).join("") +
    (closed.length
      ? `<details class="month" id="wishDoneBox" ${wishDoneOpen || q || !open.length ? "open" : ""}>` +
        `<summary>一起做過了<span>${closed.length} 件</span></summary>` +
        `<div class="month-body">${closed.map(item).join("")}</div></details>`
      : "");
  const doneBox = $("wishDoneBox");
  if (doneBox)
    doneBox.addEventListener("toggle", () => {
      if (!q && open.length) wishDoneOpen = doneBox.open;
    });
  box.querySelectorAll("[data-wday]").forEach(
    (b) =>
      (b.onclick = () => {
        openDay(b.dataset.wday);
      }),
  );
  box.querySelectorAll("[data-todate]").forEach((b) => (b.onclick = () => openDatePicker(b)));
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
        if (!w) return;
        const card = b.closest(".wish"),
          pick = card.querySelector(".cat-pick");
        if (pick) pick.remove();
        if (card.querySelector(".inline-edit")) return;
        const f = document.createElement("form");
        f.className = "inline-edit";
        f.innerHTML = `<input maxlength="120" required aria-label="修改想一起做的事"><button class="btn small" type="submit">存檔</button><button class="btn ghost small" type="button" data-cancel>取消</button>`;
        const inp = f.querySelector("input");
        inp.value = String(w.text || "");
        card.querySelector(".t").after(f);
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
          catOpen = null;
          if (text !== w.text) updDoc("wishes", w.id, { text });
          else renderWishes();
        };
      }),
  );
  if (q) markHits(box, q, ".wish .t b");
  armDelete(box, "wishes");
  // 往左滑露出紅色的「刪除」，點下去就刪（刪掉的可以從設定的垃圾桶復原），跟 iPhone 一樣
  box.querySelectorAll(".swipe-del").forEach((b) => (b.onclick = () => delDoc("wishes", b.dataset.id)));
  bindSwipeRows(box);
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
bindForm(
  "wishForm",
  "wSave",
  () => {
    const text = $("wText").value.trim();
    return text && { c: "wishes", doc: { text, done: false, doneDate: null, by: myName(), at: nowIso() } };
  },
  () => {
    const text = $("wText").value.trim();
    $("wText").value = "";
    saveToast("記下來了 💡");
    notifyPartner(
      "💡 想一起做的事",
      `${myName()}記了一件想一起做的事：「${text.slice(0, 28)}」`,
      "#wishes",
      "wish-new",
    );
  },
);
