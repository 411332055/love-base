/* ===== 回憶月曆與回顧 ===== */
let calFilter = "";
const CAL_FILTER_LABEL = { diary: "日記", photo: "照片", task: "一起完成", plan: "約會", miss: "想你" };
function renderCalendar() {
  loadCalPhotos(calMonth);
  $("diaryN").textContent = `${entries.length} 篇`;
  const [y, m] = calMonth.split("-").map(Number),
    t = today(),
    tk = key(t),
    cur = tk.slice(0, 7);
  const offset = dow(new Date(y, m - 1, 1)),
    count = new Date(y, m, 0).getDate(),
    ps = calAllPhotos(),
    diaryDays = new Set(entries.map((e) => e.date)),
    photoDays = new Set(ps.map((p) => p.date)),
    together = new Set(togetherDays());
  const earliest = [key(LOVE_START).slice(0, 7), ...entries.map((e) => String(e.date).slice(0, 7))].sort()[0];
  $("calTitle").textContent = `${y} 年 ${m} 月`;
  $("calToday").hidden = calMonth === cur && calDay === tk;
  $("calPrev").disabled = calMonth <= earliest;
  const lastPlanMonth = store.dates.reduce(
    (a, d) => (isDay(d.date) && d.date.slice(0, 7) > a ? d.date.slice(0, 7) : a),
    cur,
  );
  // 未來的月份也可以翻（最多到一年後），點還沒到的日子可以直接排約會
  const yearOut = key(addDays(today(), 365)).slice(0, 7),
    latest = lastPlanMonth > yearOut ? lastPlanMonth : yearOut;
  $("calNext").disabled = calMonth >= latest;
  // 點中間的年月直接跳到指定月份（清單範圍：最早有紀錄的月份～最晚可翻的月份）
  const sel = $("calMonthSel");
  if (sel) {
    const sig = earliest + "~" + latest;
    if (sel.dataset.sig !== sig) {
      sel.dataset.sig = sig;
      const opts = [];
      let [cy, cm] = earliest.split("-").map(Number);
      const [ey, em] = latest.split("-").map(Number);
      while (cy < ey || (cy === ey && cm <= em)) {
        const v = `${cy}-${pad(cm)}`;
        opts.push(`<option value="${v}">${cy} 年 ${cm} 月</option>`);
        cm++;
        if (cm > 12) {
          cm = 1;
          cy++;
        }
      }
      sel.innerHTML = opts.join(""); // esc-ok: 純數字年月選項
    }
    sel.value = calMonth;
    if (!sel.onchange)
      sel.onchange = () => {
        if (!sel.value || sel.value === calMonth) return;
        calMonth = sel.value;
        calDay = calMonth === key(today()).slice(0, 7) ? key(today()) : null;
        haptic(10);
        renderCalendar();
      };
  }
  const missMap = missDays(),
    happyMode = calHappy(),
    hp = new Map();
  // 2：幸福指數模式：每天兩個人日記幸福指數的平均（1～10）
  if (happyMode)
    entries.forEach((e) => {
      if (!e.happy || !String(e.date).startsWith(calMonth)) return;
      const v = hp.get(e.date) || [0, 0];
      v[0] += +e.happy;
      v[1]++;
      hp.set(e.date, v);
    });
  $("calGrid").classList.toggle("happy", happyMode);
  $("calGrid").parentElement.classList.toggle("happy-mode", happyMode);
  const fOn = !happyMode && !!calFilter;
  let h = "<span></span>".repeat(offset),
    fHits = 0;
  for (let d = 1; d <= count; d++) {
    const k = calMonth + "-" + pad(d),
      hv = hp.get(k),
      avg = hv ? hv[0] / hv[1] : 0;
    const marks = [
      [diaryDays.has(k), "diary", "日記"],
      [photoDays.has(k), "photo", "照片"],
      [together.has(k), "task", "一起完成"],
      [datesOn(k).length > 0, "plan", "約會"],
      [missMap.has(k), "miss", "想你"],
    ].filter((x) => x[0]);
    const hit = !fOn || marks.some((x) => x[1] === calFilter);
    if (fOn && hit) fHits++;
    const sp = calSpecial(k),
      isToday = k === tk,
      both = isToday && together.has(k),
      doneBy = isToday && !both ? [...whoDid(dayRecords().get(k) || { diary: [], photo: [] })] : [],
      half = doneBy.length > 0,
      who = (n) => (n === myName() ? "我" : n),
      halfText = half
        ? `，${doneBy.map(who).join("、")}已完成、等${NAMES.filter((n) => !doneBy.includes(n))
            .map(who)
            .join("、")}`
        : "";
    h +=
      `<button type="button" data-d="${k}" class="${marks.length ? "has" : ""} ${isToday ? "today" : ""}` +
      `${both ? " both" : ""}${half ? " half" : ""}${!isToday && together.has(k) ? " tg" : ""}${sp ? " special" : ""}${fOn ? (hit ? " cf-hit" : " cf-dim") : ""}" aria-pressed="${k === calDay}"` +
      ` aria-label="${isToday ? "今天，" : ""}${m} 月 ${d} 日${halfText}${sp ? "，" + esc(sp.text) : ""}` +
      `${marks.length ? "，有" + marks.map((x) => x[2]).join("、") : ""}" ${sp ? `title="${esc(sp.text)}"` : ""}` +
      `${k > tk && !datesOn(k).length ? ' data-later=""' : ""}` +
      `${avg ? ` style="--hp:${((avg - 1) / 9).toFixed(2)}" data-hp="${avg.toFixed(1)}"` : ""}>` +
      `${sp ? `<span class="cal-sp" aria-hidden="true">${emoIco(sp.emo)}</span>` : ""}${d}` +
      // 兩個人都完成的日子整格填滿粉紅（不畫愛心），點點照常畫，跟下面的圖例對得上
      `<span class="dots">${marks.map((x) => `<i class="d-${x[1]}"></i>`).join("")}</span>` +
      `</button>`;
  }
  const leg = $("calLegend"),
    fstat = $("calFilterStat");
  if (leg)
    leg
      .querySelectorAll("[data-cf]")
      .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cf === calFilter)));
  if (fstat) {
    fstat.hidden = !fOn;
    fstat.textContent = fOn
      ? fHits
        ? `這個月有 ${fHits} 天有${CAL_FILTER_LABEL[calFilter]}`
        : `這個月還沒有${CAL_FILTER_LABEL[calFilter]}紀錄`
      : "";
  }
  $("calGrid").innerHTML = h;
  $("calGrid")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          const same = calDay === b.dataset.d;
          calDay = same ? null : b.dataset.d;
          renderCalendar();
          if (same) $("diaryMore").open = true;
          else {
            const det = $("calDetail");
            if (det?.firstElementChild && det.getBoundingClientRect().top > innerHeight - 130) {
              det.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }
          }
        }),
    );
  renderCalDetail();
}
function renderCalDetail() {
  const box = $("calDetail"),
    k = calDay;
  if (!k) {
    if (replyTo && replyTo.where === "cal") closeReply();
    box.innerHTML = "";
    return;
  }
  // 3：幸福指數模式：點一天，最上面先寫兩個人當天的分數
  const hs = calHappy() ? entries.filter((e) => e.date === k && e.happy).sort(byAt) : [],
    // 兩個小角色並排，頭上頂著當天的分數，下面一條小長條（滿分 10）
    hpLine = hs.length
      ? `<div class="cal-hp">${NAMES.map((n) => {
          const v = hs.filter((e) => e.by === n).map((e) => +e.happy),
            sc = v.length ? Math.max(...v) : 0;
          return (
            `<div class="hp-pal${sc ? "" : " none"}"><b class="num">${sc ? esc(sc) : "–"}</b>${face(n, { mood: sc >= 8 ? "happy" : sc && sc <= 3 ? "sad" : "normal" })}` +
            `<span>${esc(n)}</span><i class="hp-bar"><i style="width:${sc * 10}%"></i></i></div>`
          );
        }).join("")}</div>`
      : "";
  box.innerHTML = hpLine + dayDetailHtml(k, "cal");
  bindEntryActs(box, "cal");
}
// 某一天的全部紀錄（月曆下面、「看這一天」的浮動卡片共用）：約會、一起做到的事、膠囊、照片、抽題、回顧、日記
function dayDetailHtml(k, where) {
  const dt = fromKey(k),
    label = `${dt.getMonth() + 1}/${dt.getDate()}（${"日一二三四五六"[dt.getDay()]}）`,
    tk = key(today());
  const es = entries.filter((e) => e.date === k).sort(byAt),
    ps = calAllPhotos().filter((p) => p.date === k && !p.entry),
    ws = store.wishes.filter((w) => w.done && w.doneDate === k),
    rs = store.rounds.filter((r) => roundDay(r) === k && pairOf(r.id).length >= need()).sort(byAt),
    revs = store.reviews.filter((r) => r.date === k).sort(byAt),
    caps = store.capsules.filter((c) => c.openDate === k && c.openDate <= tk),
    pls = datesOn(k),
    mo = missDays().get(k) || {},
    miss = Object.entries(mo).filter(([, c]) => c > 0);
  if (
    !es.length &&
    !ps.length &&
    !ws.length &&
    !rs.length &&
    !revs.length &&
    !caps.length &&
    !pls.length &&
    !miss.length
  )
    return k > tk
      ? `<div class="empty cal-future">${label} 還沒到<button class="btn" type="button" data-plandate="${esc(k)}">${ico("calendar")}在這天排約會</button></div>`
      : `<div class="empty">${label} 還沒有紀錄。</div>`;
  const head = pls.length || ws.length || caps.length || ps.length || miss.length;
  return (
    (head || where === "cal"
      ? `<article class="entry">${where === "cal" ? `<header><b>${label}</b></header>` : ""}` +
        `${pls.map((d) => `<div class="cal-date"><b>${d.done ? "約會" : "約好要約會"}${d.title ? "：" + esc(d.title) : ""}</b>${stopsHtml(d)}</div>`).join("")}` +
        `${ws.map((w) => `<div class="cal-tag cal-ok">${ico("check")}<span>一起做到了：${esc(w.text)}</span></div>`).join("")}` +
        `${caps.map((c) => `<div class="cal-tag cal-cap">${ico("hourglass")}<span>打開時光膠囊（${esc(nameOf(c.by))}）：${esc(c.text)}</span></div>`).join("")}` +
        `${miss.length ? `<div class="cal-miss">${miss.map(([n, c]) => `<span>${face(n, { mood: "love" })}${esc(n)}想${esc(NAMES.find((x) => x !== n) || "對方")} <b>${c}</b> 次</span>`).join("")}</div>` : ""}` +
        `${ps.length ? `<div class="wall-grid">${ps.map((p) => photoBtn(p, "")).join("")}</div>` : ""}</article>`
      : "") +
    rs
      .map(
        (r) =>
          `<article class="entry"><header><b>${esc(r.q)}</b></header>` +
          `<dl>${pairOf(r.id)
            .map((a) => `<dt>${esc(nameOf(a.by))}</dt><dd>${esc(a.text)}</dd>`)
            .join("")}</dl></article>`,
      )
      .join("") +
    (revs.length
      ? `<article class="entry"><header><b>這週回顧</b></header>` +
        `<dl>${revs.map((r) => `<dt>${esc(nameOf(r.by))}</dt><dd>${esc(r.text)}</dd>`).join("")}</dl></article>`
      : "") +
    es.map((e) => diaryCard(e, where)).join("")
  );
}
// 「看這一天」：不跳到月曆，直接在畫面正中間跳出那一天的紀錄
let dayPopKey = "";
function renderDayPop() {
  if (!dayPopKey) return;
  const dt = fromKey(dayPopKey),
    box = $("dayPopBody");
  $("dayPopT").textContent =
    `${dt.getFullYear() === today().getFullYear() ? "" : dt.getFullYear() + "/"}${dt.getMonth() + 1}/${dt.getDate()}（${"日一二三四五六"[dt.getDay()]}）`;
  const minK = key(LOVE_START),
    maxK = key(addDays(today(), 365));
  if ($("dayPrev")) $("dayPrev").disabled = dayPopKey <= minK;
  if ($("dayNext")) $("dayNext").disabled = dayPopKey >= maxK;
  box.innerHTML = dayDetailHtml(dayPopKey, "pop");
  bindEntryActs(box, "pop");
}
function stepDayPop(delta) {
  if (!dayPopKey) return;
  const minK = key(LOVE_START),
    maxK = key(addDays(today(), 365)),
    next = key(addDays(fromKey(dayPopKey), delta));
  if (next < minK || next > maxK) return;
  dayPopKey = next;
  sliderTick();
  renderDayPop();
  loadCalPhotos(next.slice(0, 7));
  const card = $("dayPop")?.querySelector(".pop-card");
  if (card) card.scrollTop = 0;
}
if ($("dayPrev")) $("dayPrev").onclick = () => stepDayPop(-1);
if ($("dayNext")) $("dayNext").onclick = () => stepDayPop(1);
function openDay(k) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(k || ""))) return;
  dayPopKey = k;
  renderDayPop();
  loadCalPhotos(k.slice(0, 7));
  openPop("dayPop");
  $("dayPop").querySelector(".pop-card").scrollTop = 0;
}
// 月曆顯示「紀錄」（點點）或「幸福指數」（每天依兩個人的平均上色）；記在這台手機
function calHappy() {
  return lsGet("love-base-cal-mode") === "happy";
}
function shiftCal(n) {
  const [y, m] = calMonth.split("-").map(Number);
  calMonth = key(new Date(y, m - 1 + n, 1)).slice(0, 7);
  calDay = calMonth === key(today()).slice(0, 7) ? key(today()) : null;
  renderCalendar();
}
bindSeg(
  "calMode",
  "love-base-cal-mode",
  () => (calHappy() ? "happy" : "rec"),
  () => setTimeout(renderCalendar),
);
$("calPrev").onclick = () => shiftCal(-1);
$("calNext").onclick = () => shiftCal(1);
$("calLegend")?.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-cf]");
  if (!b) return;
  const k = b.dataset.cf;
  calFilter = k && calFilter === k ? "" : k;
  sliderTick();
  renderCalendar();
});
// 在月曆格子上左右滑：換上／下個月（月曆跟著手指滑，放開滑出去、新的一個月從另一邊滑進來）
(() => {
  const g = $("calGrid");
  let x0 = null,
    y0 = 0,
    dx = 0,
    axis = "",
    t0 = 0;
  g.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return (x0 = null);
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      dx = 0;
      axis = "";
      t0 = Date.now();
      g.style.transition = "none";
    },
    { passive: true },
  );
  // 移動、放開聽在整個頁面上：滑到一半月曆格子剛好重畫（手指下的那格被換掉），手勢也不會斷掉
  addEventListener(
    "touchmove",
    (e) => {
      if (x0 === null) return;
      const mx = e.touches[0].clientX - x0,
        my = e.touches[0].clientY - y0;
      if (!axis) {
        if (Math.hypot(mx, my) < 10) return;
        axis = Math.abs(mx) > Math.abs(my) * 1.2 ? "x" : "y";
      }
      if (axis !== "x") return;
      e.preventDefault();
      const can = mx < 0 ? !$("calNext").disabled : !$("calPrev").disabled;
      dx = mx;
      g.style.transform = `translate3d(${(can ? mx : mx * 0.2).toFixed(1)}px,0,0)`;
      g.style.opacity = can ? String(Math.max(0.4, 1 - Math.abs(mx) / 500)) : "";
    },
    { passive: false },
  );
  const end = () => {
    if (x0 === null) return;
    x0 = null;
    if (axis !== "x") return;
    const dir = dx < 0 ? 1 : -1,
      can = dir > 0 ? !$("calNext").disabled : !$("calPrev").disabled,
      fast = Math.abs(dx) > 40 && Math.abs(dx) / Math.max(1, Date.now() - t0) > 0.4,
      go = can && (Math.abs(dx) > g.offsetWidth * 0.25 || fast);
    if (!go) {
      g.style.transition = "transform .25s cubic-bezier(.22,1.22,.36,1),opacity .2s";
      g.style.transform = g.style.opacity = "";
      return;
    }
    sliderTick();
    g.style.transition = "transform .14s ease-in,opacity .14s ease-in";
    g.style.transform = `translate3d(${-dir * g.offsetWidth * 0.5}px,0,0)`;
    g.style.opacity = "0";
    setTimeout(() => {
      shiftCal(dir);
      g.style.transition = "none";
      g.style.transform = `translate3d(${dir * g.offsetWidth * 0.4}px,0,0)`;
      void g.offsetWidth;
      g.style.transition = "transform .24s cubic-bezier(.22,1,.36,1),opacity .2s";
      g.style.transform = g.style.opacity = "";
    }, 140);
  };
  addEventListener("touchend", end, { passive: true });
  addEventListener("touchcancel", end, { passive: true });
})();
$("calToday").onclick = () => {
  const tk = key(today());
  calMonth = tk.slice(0, 7);
  calDay = tk;
  renderCalendar();
};

// 加到主畫面
let installEvt = null;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function renderInstall() {
  $("installBtn").hidden = !installEvt || isStandalone();
  $("installText").textContent = isStandalone()
    ? "已經在主畫面上了"
    : installEvt
      ? "按下面的按鈕，手機桌面就會多一個基地圖示。"
      : isIOS
        ? "用 Safari 打開這個網址，按分享按鈕，選「加入主畫面」。第一次從主畫面打開時，要再輸入一次暗號和名字。"
        : "打開瀏覽器的選單，選「加到主畫面」或「安裝應用程式」。";
  if ($("installState"))
    $("installState").textContent = isStandalone() ? "已在主畫面" : installEvt ? "可安裝" : "看步驟";
}
window.addEventListener("beforeinstallprompt", (ev) => {
  ev.preventDefault();
  installEvt = ev;
  renderInstall();
});
window.addEventListener("appinstalled", () => {
  installEvt = null;
  renderInstall();
  toast("加好了 📱");
});
$("installBtn").onclick = async () => {
  const e = installEvt;
  if (!e) return;
  installEvt = null;
  e.prompt();
  try {
    await e.userChoice;
  } catch (err) {}
  renderInstall();
};

// 備份：匯出整個房間；補回時只新增目前沒有的資料，不改動現有內容
const BK_COLLS = ["done", "diary", "pics", "photos"],
  BK_KEY = "love-base-last-backup";
let bkPending = [];
const bkMsg = (t) => ($("bkMsg").textContent = t);
// 備份檔是一個 HTML：打開是排好版的日記，裡面同時藏著還原用的完整資料
const BK_TAG = '<script type="application/json" id="love-base-backup">';
function backupPayload(t) {
  const i = t.indexOf(BK_TAG);
  if (i < 0) return t;
  const a = i + BK_TAG.length;
  return t.slice(a, t.indexOf("<" + "/script>", a));
}
function backupHtml(b) {
  // 版面是 book.js 的 memoryBook（跟 Google 雲端每月自動備份同一套）；最後藏著還原用的完整資料
  const json = JSON.stringify(b).replace(/</g, "\\u003c");
  return memoryBook(b.data, {
    names: NAMES,
    start: key(LOVE_START),
    today: key(today()),
    full: true,
    tail: `${BK_TAG}${json}<${"/"}script>`,
  });
}
// 做某個月（YYYY-MM）或某一年（YYYY，年度回憶冊）的回憶冊：照片用縮圖，手機的雲端硬碟也打得開
async function buildBook(m) {
  const isYear = m.length === 4,
    start = isYear ? m + "-01-01" : m + "-01",
    end = isYear ? m + "-12-31" : m + "-31";
  const data = { done: {}, diary: {}, photos: {} };
  for (const [k, list] of Object.entries(store))
    list.forEach((x) => {
      if (x && x.id) data.done[`x~${k}~${x.id}`] = x;
    });
  entries.forEach((e) => {
    if (e && e.id) data.diary[e.id] = e;
  });
  photos.forEach((p) => {
    if (p && p.id && p.date >= start && p.date <= end) data.photos[p.id] = p;
  });
  if (db) {
    try {
      const s = await db.collection("photos").where("date", ">=", start).where("date", "<=", end).get();
      s.docs.forEach((d) => (data.photos[d.id] = d.data()));
    } catch {
      if (!Object.keys(data.photos).length && !navigator.onLine) toast("目前離線，只顯示手機裡已載入的照片");
    }
  }
  const o = { names: NAMES, start: key(LOVE_START), today: key(today()) };
  o[isYear ? "year" : "month"] = m;
  return memoryBook(data, o);
}
const bookName = (m) => (m.length === 4 ? `戀愛基地年度回憶冊_${m}.html` : `戀愛基地回憶冊_${m}.html`);
// 在網站裡直接翻回憶冊（從下面滑上來），裡面可以下載或存成 PDF
let bookNow = { m: "", html: "", url: "" };
async function openBook(m) {
  const html = await buildBook(m);
  if (!html) return;
  if (bookNow.url) URL.revokeObjectURL(bookNow.url);
  bookNow = { m, html, url: URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" })) };
  $("bookPopT").textContent = m.length === 4 ? `${m} 年度回憶冊` : `${+m.slice(0, 4)} 年 ${+m.slice(5)} 月回憶冊`;
  frameGo($("bookFrame"), bookNow.url);
  openPop("bookPop");
}
// 換 iframe 裡的頁面但「不留在上一頁紀錄裡」：直接改 src 會多一筆紀錄，
// 手機按返回／從邊緣滑回時會先把 iframe 退回空白頁（整片變白），要再按一次才關掉
function frameGo(f, url) {
  if (!f) return;
  try {
    f.contentWindow.location.replace(url);
  } catch (e) {
    f.src = url;
  }
}
// 存成 PDF：把回憶冊放進目前這一頁、列印時只印它（手機的列印畫面選「存成 PDF」）
// 回憶冊的樣式加上 #printBook 前綴，不會影響網站本身
function scopeCss(css, pre) {
  let out = "",
    i = 0;
  while (i < css.length) {
    const ob = css.indexOf("{", i);
    if (ob < 0) break;
    const sel = css.slice(i, ob).trim();
    if (sel[0] === "@") {
      let d = 1,
        j = ob + 1;
      for (; d && j < css.length; j++) d += css[j] === "{" ? 1 : css[j] === "}" ? -1 : 0;
      out += sel + "{" + scopeCss(css.slice(ob + 1, j - 1), pre) + "}";
      i = j;
    } else {
      const cb = css.indexOf("}", ob);
      out +=
        sel
          .split(",")
          .map((x) => ((x = x.trim()), /^(:root|html|body)$/.test(x) ? pre : `${pre} ${x}`))
          .join(",") + css.slice(ob, cb + 1);
      i = cb + 1;
    }
  }
  return out;
}
async function printBook(html) {
  if (typeof window.print !== "function") return toast("這個瀏覽器不能存 PDF，先下載回憶冊再用分享 → 列印");
  const css = html.slice(html.indexOf("<style>") + 7, html.indexOf("</style>")),
    body = html.slice(html.indexOf("<body>") + 6, html.lastIndexOf("</body>")).replace(/ loading="lazy"/g, "");
  let box = $("printBook");
  if (!box) {
    box = document.createElement("div");
    box.id = "printBook";
    document.body.append(box);
  }
  box.innerHTML =
    "<style>#printBook{display:none}@media print{html,body{overflow:visible!important;height:auto!important;background:#fff!important}" +
    "body>*:not(#printBook){display:none!important}#printBook{display:block!important}}" +
    scopeCss(css, "#printBook") +
    "</style>" +
    body;
  await Promise.all([...box.querySelectorAll("img")].map((im) => (im.decode ? im.decode().catch(() => {}) : 0)));
  const clearPrint = () => {
    if (box) box.innerHTML = "";
  };
  const fallback = setTimeout(clearPrint, 60000);
  window.addEventListener(
    "afterprint",
    () => {
      clearTimeout(fallback);
      clearPrint();
    },
    { once: true },
  );
  window.print();
}
// 讓瀏覽器下載一個檔案（備份、照片、照片壓縮檔都用這個）
function downloadBlob(name, blob) {
  const a = document.createElement("a"),
    url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function saveFile(name, text) {
  downloadBlob(name, new Blob([text], { type: "text/html;charset=utf-8" }));
}
function showLastBackup(force) {
  let v = lsGet(BK_KEY);
  const cur = $("bkMsg")?.textContent || "";
  if (force || !cur || cur.startsWith("這台裝置")) bkMsg(v ? `這台裝置上次備份：${v}` : "這台裝置還沒備份過。");
  if ($("bkState")) {
    const cloud =
      (store.backups || [])
        .map((b) => dayOf(b.at))
        .filter(Boolean)
        .sort()
        .pop() || "";
    const latest = [v || "", cloud].filter(Boolean).sort().pop();
    if (latest) {
      const d = fromKey(latest);
      $("bkState").textContent = `上次 ${d.getMonth() + 1}/${d.getDate()}`;
    } else $("bkState").textContent = "還沒備份";
  }
}
