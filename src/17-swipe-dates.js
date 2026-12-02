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
