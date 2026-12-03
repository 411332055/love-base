/* ===== 約會計畫 ===== */
// 一次約會 = 一個日期 + 一站一站的行程（時間可不填）。「想一起做的事」可以按「＋ 排進約會」放進來，約會變成回憶時自動完成。每一站可以選「從上一站怎麼去」（機車、開車、大眾運輸、走路），
// 按住右邊的把手拖曳排序。約會當天卡片最上面是「下一站」：倒數、一鍵從現在的位置導航過去、到了按「到了」。
// 約會結束按「變成回憶」，月曆那天也看得到行程。
const newStopId = () => Math.random().toString(36).slice(2, 8);
// Google 地圖：每一站可以直接開地圖搜尋；貼 Google 地圖的分享連結也認得（直接開那個地點）。
// 整個約會可以開「路線」：第一站到最後一站，中間的當經過點。不用金鑰，手機會直接開 Google 地圖 App。
const MAPS_RE = /https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|(?:www\.)?google\.[a-z.]+\/maps)\S*/i;
const placeOf = (st) =>
  String(st.text || "")
    .replace(/https?:\/\/\S+/g, "")
    .trim();
// 路線、導航要找的地點：「吃鬆餅｜Hazel 鬆餅屋」只拿店名那段（整句丟給 Google 地圖常常找不到那間店）
const whereOf = (st) => placeOf(st).split("｜").pop().trim();
function mapOf(st) {
  const m = String(st.text || "").match(MAPS_RE);
  if (m) return m[0];
  const p = placeOf(st);
  return p ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p) : "";
}
// 從 Google 地圖「分享」或「複製連結」拿到的文字裡找出連結和店名
// （Android 分享出來是「店名\n地址\n連結」，只複製連結就只有網址，店名就空著）
function mapFromShare(raw) {
  const s = String(raw || ""),
    m = s.match(MAPS_RE);
  if (!m) return null;
  const name =
    s
      .split(/\n/)
      .map((l) => l.replace(MAPS_RE, "").trim())
      .find((l) => l && !/^[\d★☆·.,\s]+$/.test(l)) || "";
  return { url: m[0], name: name.slice(0, 40) };
}
// 「貼上地圖」：讀剪貼簿裡的 Google 地圖連結（iPhone 會先跳一個「貼上」讓人按）；沒有就說怎麼做
async function readMapClip() {
  let raw = "";
  try {
    raw = await navigator.clipboard.readText();
  } catch (e) {
    toast("沒辦法讀剪貼簿：長按輸入框，選「貼上」也可以", 3500);
    return null;
  }
  const r = mapFromShare(raw);
  if (!r) toast("剪貼簿裡沒有地圖連結：在 Google 地圖按「分享」→「複製連結」再回來", 3500);
  return r;
}
const CAN_PASTE = !!navigator.clipboard?.readText;
const PASTE_MAP_IC =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 5h2a2 2 0 0 1 2 2v2"/><path d="M9 3m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M17 21.5l-2.8 -2.8a3.5 3.5 0 1 1 5.6 0z"/></svg>';
function routeOf(stops) {
  const ss = (stops || []).filter(whereOf).slice(0, 10),
    ps = ss.map(whereOf);
  if (ps.length < 2) return "";
  const u = new URLSearchParams({ api: "1", origin: ps[0], destination: ps[ps.length - 1] });
  if (ps.length > 2) u.set("waypoints", ps.slice(1, -1).join("|"));
  // 每一段都選了同一種交通方式，整天的路線就用那個方式算
  const modes = new Set(ss.slice(1).map((st) => st.go || ""));
  if (modes.size === 1 && GO[[...modes][0]]) u.set("travelmode", GO[[...modes][0]][1]);
  return "https://www.google.com/maps/dir/?" + u.toString();
}
// 交通方式：每一站記「從上一站怎麼去」（st.go），開 Google 地圖時就用那個方式算路線（機車是 Google 地圖的機車路線）
const GO = {
  moto: [
    "機車",
    "two-wheeler",
    '<path d="M18 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M6 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M8 17h5a6 6 0 0 1 5 -5v-5a2 2 0 0 0 -2 -2h-1"/>',
  ],
  car: [
    "開車",
    "driving",
    '<path d="M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M5 17h-2v-6l2 -5h9l4 5h1a2 2 0 0 1 2 2v4h-2m-4 0h-6m-6 -6h15m-6 0v-5"/>',
  ],
  transit: [
    "大眾運輸",
    "transit",
    '<path d="M6 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M18 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M4 17h-2v-11a1 1 0 0 1 1 -1h14a5 7 0 0 1 5 7v5h-2m-4 0h-8"/><path d="M16 5l1.5 7l4.5 0"/><path d="M2 10l15 0"/><path d="M7 5l0 5"/><path d="M12 5l0 5"/>',
  ],
  walk: [
    "走路",
    "walking",
    '<path d="M13 4m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M7 21l3 -4"/><path d="M16 21l-2 -4l-3 -3l1 -6"/><path d="M6 12l2 -3l4 -1l3 3l3 1"/>',
  ],
};
const goIco = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${GO[k][2]}</svg>`;
const NAV_IC =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 18.5l7.27 2.46a.55 .55 0 0 0 .7 -.69l-7.97 -17.27l-7.97 17.27a.55 .55 0 0 0 .7 .69z"/></svg>';
// 導航到這一站：給 from 就是「從上一站到這一站」的路線；不給就是從手機現在的位置出發，直接開始導航
function navTo(st, from) {
  const to = whereOf(st),
    link = String(st.text || "").match(MAPS_RE);
  if (!to) return link ? link[0] : ""; // 只貼了地圖連結：打開那個地點，再按 Google 地圖的「路線」
  const u = new URLSearchParams({ api: "1", destination: to });
  if (from && whereOf(from)) u.set("origin", whereOf(from));
  if (GO[st.go]) u.set("travelmode", GO[st.go][1]);
  if (!from) u.set("dir_action", "navigate");
  return "https://www.google.com/maps/dir/?" + u.toString();
}
// 這一站上面那一小段：怎麼從上一站過來（編輯中可以點開選；看的時候只顯示選好的）
// 交通方式（st.go）和路上要多久（st.goMin 分鐘，自己選）都可以不填；填了路上多久，推算下一站時間時會加進去
const minText = (m) => (m < 60 ? `${m} 分` : m % 60 ? `${Math.floor(m / 60)} 小時 ${m % 60} 分` : `${m / 60} 小時`);
// 時間長度自己打：「□ 小時 □ 分」兩格（待多久、路上要多久共用），存成分鐘
const durHtml = (name, min, label) => {
  const m = +min > 0 ? +min : 0,
    box = (unit, v, max) =>
      `<input type="number" inputmode="numeric" min="0" max="${max}" step="1" data-dur="${name}" data-unit="${unit}" value="${v || ""}" aria-label="${label}（${unit === "h" ? "小時" : "分"}）">`;
  return `<span class="dur">${box("h", Math.floor(m / 60), 23)}<span>小時</span>${box("m", m % 60, 59)}<span>分</span></span>`;
};
const readDur = (root, name) => {
  const v = (u) => Math.max(0, Math.floor(+root.querySelector(`[data-dur="${name}"][data-unit="${u}"]`)?.value || 0));
  return Math.min(24 * 60, v("h") * 60 + v("m"));
};
let openLeg = null; // 正在選交通的那一段（選了一個，選單不會馬上收起來，可以接著選要多久）
const legLabel = (st) => {
  const g = GO[st.go],
    m = +st.goMin > 0 ? minText(+st.goMin) : "";
  if (g) return goIco(st.go) + g[0] + (m ? ` · ${m}` : "");
  return m ? `${ico("hourglass")}路上 ${m}` : "";
};
const legHtml = (st, prev, edit) => {
  const lab = legLabel(st),
    nav = navTo(st, prev),
    open = openLeg === st.id;
  if (!edit) return lab ? `<span class="tl-leg ro">${lab}</span>` : "";
  return (
    `<span class="tl-leg"><button type="button" class="leg-btn${lab ? " on" : ""}" data-leg aria-expanded="${open}" aria-label="從上一站怎麼去${lab ? "：" + esc(GO[st.go]?.[0] || "") + " " + esc(+st.goMin > 0 ? minText(+st.goMin) : "") : ""}">` +
    `${lab || "＋ 怎麼去"}</button>` +
    (nav
      ? `<a class="leg-nav" href="${esc(nav)}" target="_blank" rel="noopener noreferrer" aria-label="從上一站到這一站的路線">${NAV_IC}路線</a>`
      : "") +
    `<span class="leg-pick"${open ? "" : " hidden"}>` +
    `<span class="leg-row">${Object.keys(GO)
      .map(
        (k) => `<button type="button" data-gomode="${k}" aria-pressed="${st.go === k}">${goIco(k)}${GO[k][0]}</button>`,
      )
      .join("")}</span>` +
    `<span class="leg-sub">路上要多久（可不填）</span><span class="leg-row">${durHtml("goMin", st.goMin, "路上要多久")}</span>` +
    `</span></span>`
  );
};
// 約會當天：下一站（第一個還沒按「到了」的）、倒數、導航過去、到了
function cdText(t) {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number),
    now = new Date(),
    mins = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m) - now) / 6e4);
  if (mins <= 0) return `${t}，時間到了`;
  return `${t}，還有 ${mins >= 60 ? Math.floor(mins / 60) + " 小時" + (mins % 60 ? " " + (mins % 60) + " 分" : "") : mins + " 分鐘"}`;
}
function nowBanner(d) {
  const stops = d.stops || [];
  if (!stops.length) return "";
  const nx = stops.find((st) => !st.ok),
    n = stops.filter((st) => st.ok).length;
  if (!nx)
    return `<div class="dc-now all">${ico("check")}<b>行程都走完了！</b><span>回家後記得按「變成回憶」</span></div>`;
  const nav = navTo(nx);
  return (
    `<div class="dc-now"><span class="dn-k">${n ? `下一站 · 第 ${n + 1}／${stops.length} 站` : "第一站"}</span>` +
    `<b class="dn-x">${GO[nx.go] ? goIco(nx.go) : ""}${esc(stopName(nx))}</b>` +
    noteHtml(nx, "dn-note") +
    (nx.t ? `<span class="dn-cd" data-cd="${esc(nx.t)}">${esc(cdText(nx.t))}</span>` : "") +
    `<span class="dn-acts">${nav ? `<a class="btn small" href="${esc(nav)}" target="_blank" rel="noopener noreferrer">${NAV_IC}導航過去</a>` : ""}` +
    `<button type="button" class="btn ghost small" data-arrive="${esc(nx.id)}" data-did="${esc(d.id)}">${ico("check")}到了</button></span></div>`
  );
}
// 倒數每 30 秒更新一次（只改那幾個字，不重畫）
setInterval(() => {
  document.querySelectorAll("[data-cd]").forEach((el) => {
    const t = cdText(el.dataset.cd);
    if (el.textContent !== t) el.textContent = t;
  });
}, 30000);
// 「到了」：再按一次取消（按錯的時候）
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-arrive]");
  if (!b) return;
  const d = store.dates.find((x) => x.id === b.dataset.did),
    sid = b.dataset.arrive;
  if (!d) return;
  haptic(18);
  const was = (d.stops || []).find((x) => x.id === sid)?.ok;
  mutateStops(d, (cur) => cur.map((x) => (x.id === sid ? { ...x, ok: x.ok ? null : nowIso() } : x)));
  if (!was) popFloat(b, "💞");
});
// 顯示的時候把地圖連結藏起來（用 📍 按鈕開），只留店名
const stopName = (st) => (MAPS_RE.test(String(st.text || "")) ? placeOf(st) || "地圖上的地點" : String(st.text || ""));
const mapBtn = (st) =>
  mapOf(st)
    ? `<a class="stop-map" href="${esc(mapOf(st))}" target="_blank" rel="noopener noreferrer" aria-label="在 Google 地圖打開「${esc(stopName(st))}」"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z"/></svg></a>`
    : "";
const routeBtn = (d) =>
  routeOf(d.stops)
    ? `<a class="btn ghost small" href="${esc(routeOf(d.stops))}" target="_blank" rel="noopener noreferrer"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/><path d="M19 7a2 2 0 1 0 0 -4a2 2 0 0 0 0 4z"/><path d="M11 19h5.5a3.5 3.5 0 0 0 0 -7h-8a3.5 3.5 0 0 1 0 -7h4.5"/></svg>路線</a>`
    : "";
const wishDates = (wid) => upcomingDates().filter((d) => (d.stops || []).some((st) => st.wish === wid));
let pendingWish = null; // 按「排進約會」但還沒有約會時，先記著，開好約會就自動放進去
function dateWhen(k) {
  const n = Math.round((fromKey(k) - today()) / 864e5);
  return n === 0 ? "就是今天" : n === 1 ? "明天" : n > 1 ? `還有 ${n} 天` : "已經過了";
}
// 依時間插進去：有時間的放在第一個比它晚的那站前面，沒時間的放最後
function insertStop(stops, st) {
  const out = stops.slice();
  const i = st.t ? out.findIndex((x) => x.t && x.t > st.t) : -1;
  if (i < 0) out.push(st);
  else out.splice(i, 0, st);
  return out;
}
// 兩個人同時排同一場約會時，連線中用 transaction 讀最新 stops 再套用改動，避免互蓋對方剛加的那一站
function mutateStops(d, fn) {
  const localNext = fn(d.stops || []);
  const prev = d.stops;
  d.stops = localNext;
  renderAll();
  const fs = db && window.firebase && firebase.firestore ? firebase.firestore() : null;
  if (!db || !navigator.onLine || !fs || typeof fs.runTransaction !== "function") {
    d.stops = prev;
    updDoc("dates", d.id, { stops: localNext });
    return;
  }
  const ref = xRef("dates", d.id);
  fs.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return;
    const cur = (snap.data() && snap.data().stops) || [];
    tx.update(ref, { stops: fn(cur) });
  }).catch(() => {
    d.stops = prev;
    updDoc("dates", d.id, { stops: localNext });
  });
}
// text：從地圖找到地方時是「想做的事｜店名 連結」，不給就是想做的事本身
function addWishToDate(d, w, text) {
  if ((d.stops || []).some((st) => st.wish === w.id)) return toast("這個願望已經在行程裡了");
  const item = { id: newStopId(), t: "", text: text || String(w.text || ""), wish: w.id };
  mutateStops(d, (cur) => (cur.some((st) => st.wish === w.id) ? cur : insertStop(cur, item)));
  toast(`🗓️ 排進 ${mdw(d.date)} 的約會了`);
}
function scrollToDate(id) {
  const el = document.querySelector(`.date-card[data-did="${CSS.escape(id)}"]`);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}
// 願望旁的「排進約會」：在那一件下面列出還沒到的約會讓她選；沒有約會就請她先開一個
// （打開哪一件記在 wishDateOpen，清單每次重畫都會再呼叫這裡畫回來）
function fillDatePicker(b) {
  const w = store.wishes.find((x) => x.id === b.dataset.todate);
  if (!w) return;
  const wrap = b.closest(".wish").querySelector(".wish-extra");
  const ds = upcomingDates();
  const box = document.createElement("div");
  box.className = "date-choose";
  box.innerHTML =
    (ds.length
      ? `<span>${wishMapPlace[w.id] ? `「${esc(placeOf({ text: wishMapPlace[w.id] }).slice(0, 24))}」` : ""}排進哪一次？</span>`
      : "") +
    ds
      .map(
        (d) =>
          `<button type="button" class="btn ghost small" data-did="${esc(d.id)}">${esc(mdw(d.date))}` +
          `${d.title ? " " + esc(String(d.title).slice(0, 10)) : ""}</button>`,
      )
      .join("") +
    `<button type="button" class="btn ghost small" data-new>＋ 新約會</button>`;
  wrap.append(box);
  box.querySelectorAll("[data-did]").forEach(
    (x) =>
      (x.onclick = () => {
        const d = store.dates.find((y) => y.id === x.dataset.did),
          text = wishMapPlace[w.id];
        wishDateOpen = null;
        delete wishMapPlace[w.id];
        if (d) addWishToDate(d, w, text);
      }),
  );
  box.querySelector("[data-new]").onclick = () => {
    wishDateOpen = null;
    showDateNew(true);
    pendingWish = w.id;
    $("dnHint").hidden = false;
    $("dnHint").textContent = `選好日期按「＋ 新約會」，「${String(w.text).slice(0, 20)}」會自動排進去`;
    $("dates").scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => $("dnDate").showPicker?.(), 350);
  };
}
// 「＋ 新約會」：平常只有一個按鈕，按下去才展開選日期、取名字
function showDateNew(on) {
  $("dateNew").hidden = !on;
  $("dnOpen").hidden = on;
  $("dnOpen").setAttribute("aria-expanded", String(on));
  if (!on) {
    pendingWish = null;
    $("dnHint").hidden = true;
  }
}
$("dnOpen").onclick = () => {
  showDateNew(true);
  $("dnDate").min = key(today());
  try {
    $("dnDate").showPicker(); // 支援的手機直接跳出日曆，不支援的就點「選日期」
  } catch (e) {}
};
$("dnCancel").onclick = () => showDateNew(false);
function syncDnDay() {
  const v = $("dnDate").value;
  $("dnDay").textContent = isDay(v) ? mdw(v) : "選日期";
}
// 7：月曆點還沒到的日子 →「在這天排約會」：跳到約會、日期先填好，直接輸入名字
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-plandate]");
  if (!b) return;
  const d = b.dataset.plandate;
  document.querySelectorAll(".pop-wrap:not([hidden])").forEach((p) => closePop(p.id));
  setView("wishes");
  showDateNew(true);
  $("dnDate").value = d;
  syncDnDay();
  setTimeout(() => {
    $("dates").scrollIntoView({ behavior: "smooth", block: "start" });
    $("dnTitle").focus({ preventScroll: true });
  }, 60);
});
$("dnDate").addEventListener("change", syncDnDay);
$("dnDate").addEventListener("focus", () => ($("dnDate").min = key(today())));
bindForm(
  "dateNew",
  "dnSave",
  () => {
    const date = $("dnDate").value;
    if (!isDay(date)) {
      toast("先選約會日期");
      return null;
    }
    const w = pendingWish && store.wishes.find((x) => x.id === pendingWish);
    const stops = w ? [{ id: newStopId(), t: "", text: wishMapPlace[w.id] || String(w.text || ""), wish: w.id }] : [];
    if (w) delete wishMapPlace[w.id];
    return {
      c: "dates",
      doc: { date, title: $("dnTitle").value.trim(), stops, done: false, by: myName(), at: nowIso() },
    };
  },
  () => {
    const date = $("dnDate").value,
      title = $("dnTitle").value.trim();
    $("dnDate").value = "";
    $("dnTitle").value = "";
    syncDnDay();
    showDateNew(false);
    saveToast(`🗓️ ${mdw(date)} 的約會開好了，一起排行程吧`);
    notifyPartner(
      "🗓️ 約會！",
      `${myName()}約了 ${mdw(date)}${title ? "「" + title.slice(0, 16) + "」" : ""}，一起來排行程`,
      "#wishes",
      "date-new",
    );
  },
);
["dateNew"].forEach((f) =>
  $(f).addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && (ev.isComposing || ev.keyCode === 229)) ev.preventDefault();
  }),
);
// 4：約會回憶卡：那天的封面照、名稱和日期、行程時間軸、照片、兩個人那天的日記各一句
let memId = "";
function renderMemCard() {
  const d = store.dates.find((x) => x.id === memId),
    box = $("memBody");
  if (!d || !box) return;
  const ps = calAllPhotos()
      .filter((p) => p.date === d.date && !p.trashed)
      .sort(byAt),
    es = entries.filter((e) => e.date === d.date).sort(byAt),
    line = (e) => e.say || e.mood || e.funny || e.food || e.s1 || e.s2 || "",
    cover = ps.find((p) => p.cap) || ps[0],
    n = Math.round((fromKey(d.date) - LOVE_START) / 864e5) + 1;
  box.innerHTML =
    `<div class="mem-cover"${cover ? "" : ' data-empty=""'}>` +
    (cover ? `<img src="${esc(picCache.get(cover.id) || cover.th)}" alt="">` : `<i>${ico("heart")}</i>`) +
    `<div class="mem-title"><b>${esc(d.title || "約會")}</b><span>${esc(fullDate(d.date))}・在一起第 ${n} 天</span></div></div>` +
    (stopsHtml(d) ? `<h4 class="mem-h">${ico("pin")}行程</h4>${stopsHtml(d)}` : "") +
    (ps.length
      ? `<h4 class="mem-h">${ico("camera")}照片 ${ps.length} 張</h4><div class="wall-grid">${ps.map((p) => photoBtn(p, "")).join("")}</div>`
      : "") +
    (es.length
      ? `<h4 class="mem-h">${ico("notebook")}那天的日記</h4>` +
        es
          .filter((e) => line(e))
          .map(
            (e) =>
              `<div class="rv-b ${e.by === NAMES[0] ? "ice" : e.by === NAMES[1] ? "leaf" : ""}"><div class="rv-who">${avatar(e.by)}${esc(nameOf(e.by))}` + // esc-ok: avatar() 只依名字挑圖示
              `${e.happy ? `<span class="otd-h">${ico("star")}${esc(e.happy)}/10</span>` : ""}</div><p class="otd-p">${escLink(line(e))}</p></div>`,
          )
          .join("")
      : "") +
    (!ps.length && !es.length ? `<p class="sub mem-hint">那天傳的照片、寫的日記都會出現在這裡。</p>` : "") +
    `<div class="row mem-acts"><button type="button" class="btn ghost" data-memsave>${ico("download")}存成圖片</button></div>`;
  box.querySelector("[data-memsave]").onclick = (ev) => busyBtn(ev.currentTarget, () => saveMemImage(memId));
}
function openMemCard(id) {
  memId = id;
  renderMemCard();
  openPop("memPop");
  $("memPop").querySelector(".pop-card").scrollTop = 0;
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-memcard]");
  if (b) openMemCard(b.dataset.memcard);
});
function dateMemory(d) {
  const day = d.date;
  updDoc("dates", d.id, { done: true, doneAt: nowIso() });
  // 排進這次約會的「想一起做的事」自動完成（完成日就是約會那天）
  const ws = (d.stops || [])
    .map((st) => st.wish && store.wishes.find((w) => w.id === st.wish && !w.done))
    .filter(Boolean);
  ws.forEach((w) => updDoc("wishes", w.id, { done: true, doneDate: day, doneBy: d.id }));
  toast(`💞 變成回憶了，月曆 ${mdw(day)} 看得到`);
  setTimeout(() => openMemCard(d.id), 500);
  notifyPartner(
    "💞 約會變成回憶了",
    `${mdw(day)} 的約會${d.title ? "「" + String(d.title).slice(0, 16) + "」" : ""}`,
    "#calendar:" + day,
    "date-done-" + d.id,
  );
}
// 行程用時間軸顯示：左邊時間、中間圓點連成一條線、右邊地點，📍 開 Google 地圖
// 每一站待多久（分鐘，「編輯」裡選，存在 st.stay）：下一站沒填時間，就從這一站往後推「預計幾點」
const toMin = (t) => {
  const [h, m] = String(t).split(":").map(Number);
  return h * 60 + m;
};
const fromMin = (n) => `${pad(Math.floor(n / 60) % 24)}:${pad(n % 60)}`;
// 每一站要顯示的時間：有填就用填的；沒填但上一站有時間、又填了待多久 → 上一站時間＋待多久＋路上多久（est: true，畫面上淡一點）
function stopTimes(stops) {
  let next = null;
  return (stops || []).map((st) => {
    const r = st.t
      ? { t: st.t, est: false }
      : next != null
        ? { t: fromMin(next + (+st.goMin > 0 ? +st.goMin : 0)), est: true } // 上一站結束＋路上要多久
        : { t: "", est: false };
    next = r.t && +st.stay > 0 ? toMin(r.t) + +st.stay : null;
    return r;
  });
}
// 整個約會幾點到幾點：第一站的時間～最後一站時間＋待多久（最後一站沒填待多久就不寫結束）
function dateSpan(stops) {
  const tm = stopTimes(stops),
    first = tm.find((x) => x.t),
    lastSt = (stops || [])[tm.length - 1],
    last = tm[tm.length - 1];
  if (!first || !last?.t || !(+lastSt.stay > 0)) return "";
  return `${first.t}–${fromMin(toMin(last.t) + +lastSt.stay)}`;
}
// 一站的備註（「編輯」裡寫的：訂位、要帶什麼、預算…），可以多行，網址可以點
const STOP_NOTE_MAX = 500;
const noteHtml = (st, cls) => (st.note ? `<span class="${cls}">${escLink(String(st.note))}</span>` : "");
// tm：stopTimes() 算出來的這一站時間（推出來的會淡一點，前面加「約」給讀螢幕的人）
const stopRow = (st, inner = "", leg = "", tm = { t: st.t || "", est: false }) =>
  `${leg}<span class="tl-t${tm.est ? " est" : ""}"${tm.est ? ` aria-label="預計 ${esc(tm.t)}"` : ""}>${esc(tm.t)}</span>` +
  `<span class="stop-x">${escLink(stopName(st))}` +
  (+st.stay > 0 ? `<span class="stop-stay">${ico("hourglass")}待 ${minText(+st.stay)}</span>` : "") +
  `${noteHtml(st, "stop-note")}</span>${mapBtn(st)}${inner}`;
const stopsHtml = (d) =>
  (d.stops || []).length
    ? `<ol class="stops tl${stopTimes(d.stops).some((x) => x.t) ? "" : " no-t"}">${d.stops
        .map((st, i, all) => {
          const leg = i ? legHtml(st, d.stops[i - 1], false) : "";
          return `<li class="${[leg ? "has-leg" : "", st.ok ? "ok" : ""].join(" ").trim()}">${stopRow(st, "", leg, stopTimes(all)[i])}</li>`;
        })
        .join("")}</ol>`
    : "";
// 約會卡左上角的日期：像 iPhone 日曆圖示，上面小小的星期（粉紅），中間大日期，下面月份
const dayBlock = (k, input = "") => {
  const d = fromKey(k);
  return `<label class="dc-day"><span class="dc-w">週${"日一二三四五六"[d.getDay()]}</span><b>${d.getDate()}</b><span class="dc-m">${d.getMonth() + 1} 月</span>${input}</label>`;
};
let openStop = null; // 點開編輯的那一站（重畫後維持打開）
let datesSig = "",
  datesDoneOpen = false;
function renderDates() {
  const box = $("dateList"),
    tk = key(today());
  // 正在打一站的編輯、路上要多久：先不重畫（對方剛好改了別的也一樣），存檔或離開輸入框後會再畫
  if (document.activeElement?.matches?.("#dateList .stop-editor :is(input,textarea), #dateList .tl-leg .dur input"))
    return;
  const open = upcomingDates(),
    past = store.dates.filter((d) => d.done).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  // 內容沒變就不重畫，正在打字的行程才不會被清掉
  const sig =
    tk + JSON.stringify([open, past.map((d) => d.id + d.date), store.wishes.map((w) => w.id + !!w.done + w.text)]);
  if (sig === datesSig && box.children.length) return;
  datesSig = sig;
  const keep = {};
  box.querySelectorAll(".stop-add").forEach((f) => {
    const t = f.querySelector("[name=t]").value,
      x = f.querySelector("[name=x]").value;
    if (t || x) keep[f.dataset.did] = { t, x, focus: f.contains(document.activeElement) };
  });
  const card = (d) => {
    const stops = d.stops || [],
      late = d.date < tk,
      tms = stopTimes(stops),
      span = dateSpan(stops);
    return (
      `<article class="date-card${d.date === tk ? " is-today" : ""}" data-did="${esc(d.id)}">` +
      `<header class="dc-head">${dayBlock(d.date, `<input type="date" data-ddate value="${esc(d.date)}" aria-label="改約會日期">`)}` +
      `<div class="dc-title"><b>${esc(d.title || "約會")}</b><span class="date-when${late ? " late" : ""}">${dateWhen(d.date)}` +
      `${stops.length ? ` · ${stops.length} 站` : ""}${span ? ` · ${span}` : ""}</span></div>` +
      `<button type="button" class="dc-more" data-more aria-label="更多" aria-expanded="false"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M19 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/></svg></button></header>` +
      `<div class="dc-menu" hidden><span class="sub">${esc(d.by || "")} 開的</span><button class="btn ghost small" type="button" data-dtitle="${esc(d.id)}">改名稱</button><button class="btn ghost del" type="button" data-id="${esc(d.id)}">刪除這個約會</button></div>` +
      (d.date === tk ? nowBanner(d) : "") +
      (stops.length
        ? `<ol class="stops tl edit${tms.some((x) => x.t) ? "" : " no-t"}">${stops
            .map(
              (st, i) =>
                `<li data-sid="${esc(st.id)}" class="${[openStop === st.id ? "open" : "", i ? "has-leg" : "", st.ok ? "ok" : ""].join(" ").trim()}">` +
                `<button type="button" class="tl-hit" data-open aria-expanded="${openStop === st.id}" aria-label="編輯「${esc(stopName(st))}」"></button>` +
                stopRow(
                  st,
                  `<button type="button" class="tl-grip" aria-label="按住拖曳排序：${esc(stopName(st))}">${ico("grip")}</button>` +
                    `<div class="tl-edit"><label class="stop-t pick${st.t ? "" : " empty-t"}">${st.t ? "改時間" : "＋時間"}` +
                    `<input type="time" value="${esc(st.t || "")}" aria-label="第 ${i + 1} 站的時間"></label>` +
                    `<button type="button" class="btn ghost small" data-sedit>${ico("pencil")}編輯</button>` +
                    (d.date === tk
                      ? `<button type="button" class="btn ghost small" data-arrive="${esc(st.id)}" data-did="${esc(d.id)}">${st.ok ? "還沒到" : "到了"}</button>`
                      : "") +
                    `<button type="button" class="btn ghost small" data-rm>刪除</button></div>`,
                  i ? legHtml(st, stops[i - 1], true) : "",
                  tms[i],
                ) +
                `</li>`,
            )
            .join("")}</ol>`
        : `<p class="dc-empty">還沒有行程，從下面加第一站。可以打地點、要做的事，或貼 Google 地圖的分享連結。</p>`) +
      `<form class="stop-add" data-did="${esc(d.id)}" autocomplete="off">` +
      `<input name="x" maxlength="120" required placeholder="加一站：地點、要做的事" aria-label="下一站（地點、要做的事，或 Google 地圖連結）">` +
      `<label class="stop-t pick empty-t"><span>＋時間</span><input type="time" name="t" aria-label="時間（可不填）"></label>` +
      (CAN_PASTE
        ? `<button type="button" class="stop-paste" data-pastemap aria-label="貼上 Google 地圖連結">${PASTE_MAP_IC}</button>`
        : "") +
      `<button class="btn small" type="submit">加入</button></form>` +
      `<div class="date-foot">${routeBtn(d)}<button type="button" class="btn ghost small" data-addcal>${ico("calendar")}加到行事曆</button>` +
      `${d.date <= tk ? `<button type="button" class="btn small" data-memo>${ico("heart")}變成回憶</button>` : ""}</div>` +
      `</article>`
    );
  };
  box.innerHTML =
    (open.length ? "" : `<div class="empty">還沒有約會。選一天，開始排行程吧${ico("heart")}</div>`) +
    open.map(card).join("") +
    (past.length
      ? `<details class="month" id="dateDoneBox" ${datesDoneOpen ? "open" : ""}><summary>變成回憶的約會<span>${past.length} 次</span></summary>` +
        `<div class="month-body">${past
          .map(
            (d) =>
              `<article class="date-card done" data-did="${esc(d.id)}"><header class="dc-head">${dayBlock(d.date)}` +
              `<div class="dc-title"><b>${esc(d.title || "約會")}</b><span class="date-when late">${(d.stops || []).length} 站</span></div></header>${stopsHtml(d)}` +
              `<div class="date-foot"><button type="button" class="btn small" data-memcard="${esc(d.id)}">${ico("photo")}回憶卡</button>${routeBtn(d)}` +
              `<button type="button" class="btn ghost small" data-undo>還沒結束</button></div></article>`,
          )
          .join("")}</div></details>`
      : "");
  $("dateDoneBox")?.addEventListener("toggle", (ev) => (datesDoneOpen = ev.target.open));
  const dOf = (el) => store.dates.find((d) => d.id === el.closest(".date-card").dataset.did);
  box.querySelectorAll("input[data-ddate]").forEach((inp) =>
    inp.addEventListener("change", () => {
      const d = dOf(inp);
      if (d && isDay(inp.value) && inp.value !== d.date) {
        updDoc("dates", d.id, { date: inp.value });
        toast(`📅 改到 ${mdw(inp.value)} 了`);
        notifyPartner("🗓️ 約會改日期", `${myName()}把約會改到 ${mdw(inp.value)}`, "#wishes", "date-move-" + d.id);
      }
    }),
  );
  box.querySelectorAll(".stops input[type=time]").forEach((inp) =>
    inp.addEventListener("change", () => {
      const d = dOf(inp),
        sid = inp.closest("li").dataset.sid,
        val = inp.value;
      if (!d) return;
      const st = d.stops.find((x) => x.id === sid);
      if (!st || st.t === val) return;
      // 改了時間就照時間重新排（沒填時間的那幾站留在原本的位置後面）
      mutateStops(d, (cur) => {
        const hit = cur.find((x) => x.id === sid);
        return hit
          ? insertStop(
              cur.filter((x) => x.id !== sid),
              { ...hit, t: val },
            )
          : cur;
      });
    }),
  );
  box.querySelectorAll("[data-dtitle]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (!d) return;
        const card = b.closest(".date-card"),
          menu = card.querySelector(".dc-menu");
        if (menu) menu.hidden = true;
        if (card.querySelector(".dc-title-edit")) return;
        const f = document.createElement("form");
        f.className = "inline-edit dc-title-edit";
        f.innerHTML = `<input maxlength="40" placeholder="約會名稱" aria-label="修改約會名稱"><button class="btn small" type="submit">存檔</button><button class="btn ghost small" type="button" data-cancel>取消</button>`;
        const inp = f.querySelector("input");
        inp.value = String(d.title || "");
        card.querySelector(".dc-head").after(f);
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
        f.querySelector("[data-cancel]").onclick = () => f.remove();
        f.onsubmit = (ev) => {
          ev.preventDefault();
          const title = inp.value.trim();
          f.remove();
          if (title !== String(d.title || "")) updDoc("dates", d.id, { title });
        };
      }),
  );
  box.querySelectorAll("[data-sedit]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          li = b.closest("li"),
          sid = li.dataset.sid;
        if (!d) return;
        const st = (d.stops || []).find((x) => x.id === sid);
        if (!st || li.querySelector(".stop-editor")) return;
        // 編輯一站：內容＋備註（多行：訂位、要帶什麼、預算…）
        const f = document.createElement("form");
        f.className = "stop-editor";
        f.innerHTML =
          `<label>內容<input name="x" maxlength="120" required placeholder="地點、要做的事，或地圖連結"></label>` +
          `<div class="se-dur"><span>待多久</span>${durHtml("stay", st.stay, "待多久")}</div>` +
          `<label>備註<textarea name="note" rows="3" maxlength="${STOP_NOTE_MAX}" placeholder="例：訂位 18:30 王小姐、記得帶外套、預算 500"></textarea></label>` +
          `<div class="se-acts"><button class="btn small" type="submit">存檔</button><button class="btn ghost small" type="button" data-cancel>取消</button></div>`;
        const inp = f.elements.x,
          note = f.elements.note;
        inp.value = String(st.text || "");
        note.value = String(st.note || "");
        li.querySelector(".tl-edit").after(f);
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
        f.querySelector("[data-cancel]").onclick = () => f.remove();
        f.onsubmit = (ev) => {
          ev.preventDefault();
          const text = inp.value.trim(),
            nt = note.value.trim().slice(0, STOP_NOTE_MAX),
            stay = readDur(f, "stay");
          if (!text) return;
          f.remove();
          if (text === st.text && nt === (st.note || "") && stay === (+st.stay || 0)) return;
          mutateStops(d, (cur) =>
            cur.map((x) => {
              if (x.id !== sid) return x;
              const y = { ...x, text };
              if (nt) y.note = nt;
              else delete y.note; // 清空備註就不留空欄位
              if (stay) y.stay = stay;
              else delete y.stay;
              return y;
            }),
          );
        };
      }),
  );
  box.querySelectorAll("[data-open]").forEach(
    (b) =>
      (b.onclick = () => {
        const li = b.closest("li"),
          on = !li.classList.contains("open");
        li.parentNode.querySelectorAll("li.open").forEach((x) => {
          x.classList.remove("open");
          x.querySelector("[data-open]").setAttribute("aria-expanded", "false");
        });
        li.classList.toggle("open", on);
        b.setAttribute("aria-expanded", String(on));
        openStop = on ? li.dataset.sid : null;
      }),
  );
  box.querySelectorAll("[data-more]").forEach(
    (b) =>
      (b.onclick = () => {
        const m = b.closest(".date-card").querySelector(".dc-menu");
        m.hidden = !m.hidden;
        b.setAttribute("aria-expanded", String(!m.hidden));
      }),
  );
  // 交通：點「＋ 怎麼去」展開，選交通方式、路上要多久，選了就存（再點一次同一個＝取消）；選單開著直到再點一次那顆
  box.querySelectorAll("[data-leg]").forEach(
    (b) =>
      (b.onclick = () => {
        const pick = b.parentNode.querySelector(".leg-pick"),
          on = pick.hidden;
        box.querySelectorAll(".leg-pick").forEach((p) => (p.hidden = true));
        box.querySelectorAll("[data-leg]").forEach((x) => x.setAttribute("aria-expanded", "false"));
        pick.hidden = !on;
        b.setAttribute("aria-expanded", String(on));
        openLeg = on ? b.closest("li").dataset.sid : null;
      }),
  );
  const setLeg = (b, field, val) => {
    const d = dOf(b),
      sid = b.closest("li").dataset.sid;
    if (!d) return;
    haptic(12);
    openLeg = sid;
    mutateStops(d, (cur) =>
      cur.map((x) => {
        if (x.id !== sid) return x;
        const y = { ...x };
        if (y[field] === val) delete y[field];
        else y[field] = val;
        return y;
      }),
    );
  };
  box.querySelectorAll("[data-gomode]").forEach((b) => (b.onclick = () => setLeg(b, "go", b.dataset.gomode)));
  // 路上要多久：兩格都打完、離開這兩格（或按 Enter）才存，0 或空白＝不填（在兩格之間換不會存，不然畫面重畫會打斷）
  box.querySelectorAll(".tl-leg .dur").forEach((dur) => {
    dur.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") ev.target.blur();
    });
    dur.addEventListener("focusout", (ev) => {
      if (dur.contains(ev.relatedTarget)) return;
      const d = dOf(dur),
        sid = dur.closest("li").dataset.sid,
        min = readDur(dur, "goMin"),
        st = d && (d.stops || []).find((x) => x.id === sid);
      if (!st || min === (+st.goMin || 0)) return;
      openLeg = sid;
      mutateStops(d, (cur) =>
        cur.map((x) => {
          if (x.id !== sid) return x;
          const y = { ...x };
          if (min) y.goMin = min;
          else delete y.goMin;
          return y;
        }),
      );
    });
  });
  // 按住右邊的把手上下拖：換順序（有填時間的不會自動重排，照你拖的順序）
  box.querySelectorAll(".tl-grip").forEach(
    (g) =>
      (g.onpointerdown = (ev) => {
        const ol = g.closest("ol"),
          d = dOf(g);
        if (!d) return;
        dragSort(ev, ol, "li", g.closest("li"), (from, to) => {
          const ids = [...ol.children].map((li) => li.dataset.sid);
          ids.splice(to, 0, ids.splice(from, 1)[0]);
          mutateStops(d, (cur) => {
            const rank = (x) => {
              const r = ids.indexOf(x.id);
              return r < 0 ? 1e9 : r;
            };
            return cur.slice().sort((a, b) => rank(a) - rank(b));
          });
        });
      }),
  );
  box.querySelectorAll("[data-rm]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          sid = b.closest("li").dataset.sid;
        if (d && confirmTap(b, "確定刪除？", "刪除")) mutateStops(d, (cur) => cur.filter((x) => x.id !== sid));
      }),
  );
  box.querySelectorAll(".stop-add").forEach((f) => {
    const k = keep[f.dataset.did];
    const tIn = f.querySelector("[name=t]"),
      tLab = tIn.previousElementSibling,
      showT = () => {
        tLab.textContent = tIn.value || "＋時間";
        tIn.parentNode.classList.toggle("empty-t", !tIn.value);
      };
    tIn.addEventListener("change", showT);
    if (k) {
      f.querySelector("[name=t]").value = k.t;
      showT();
      f.querySelector("[name=x]").value = k.x;
      if (k.focus) f.querySelector("[name=x]").focus({ preventScroll: true });
    }
    f.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" && (ev.isComposing || ev.keyCode === 229)) ev.preventDefault();
    });
    // 貼上地圖：店名＋連結放進輸入框（顯示時只看得到店名），已經打了字就接在後面，再按「加入」
    const pb = f.querySelector("[data-pastemap]");
    if (pb)
      pb.onclick = async () => {
        const r = await readMapClip();
        if (!r) return;
        const x = f.querySelector("[name=x]"),
          typed = x.value.replace(MAPS_RE, "").trim();
        x.value = `${typed || r.name} ${r.url}`.trim();
        x.focus({ preventScroll: true });
        haptic(10);
      };
    f.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const d = dOf(f),
        t = f.querySelector("[name=t]").value,
        x = f.querySelector("[name=x]").value.trim();
      if (!d || !x) return;
      f.querySelector("[name=t]").value = "";
      f.querySelector("[name=x]").value = "";
      showT();
      const item = { id: newStopId(), t, text: x };
      mutateStops(d, (cur) => insertStop(cur, item));
    });
  });
  box.querySelectorAll("[data-addcal]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (d) addToCalendar(d);
      }),
  );
  box.querySelectorAll("[data-memo]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (d && confirmTap(b, "再按一次確認", "變成回憶")) dateMemory(d);
      }),
  );
  box.querySelectorAll("[data-undo]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (!d) return;
        updDoc("dates", d.id, { done: false, doneAt: null });
        // 這次約會實現的願望也改回還沒實現
        store.wishes
          .filter((w) => w.done && w.doneBy === d.id)
          .forEach((w) => updDoc("wishes", w.id, { done: false, doneDate: null, doneBy: null }));
      }),
  );
  box.querySelectorAll("[data-cal]").forEach(
    (b) =>
      (b.onclick = () => {
        openDay(b.dataset.cal);
      }),
  );
  armDelete(box, "dates");
}
// 加到手機行事曆：手機下載 .ics（iPhone Safari 直接問要不要加入；Android 點開用三星日曆加入），電腦開 Google 日曆網頁
// 有填時間就從第一站到最後一站（最後一站加它的「待多久」，沒填多算 1 小時），都沒填就是整天
function calTimes(d) {
  const tm = stopTimes(d.stops),
    ts = tm
      .map((x) => x.t)
      .filter((t) => /^\d\d:\d\d$/.test(t || ""))
      .sort(),
    ymd = d.date.replace(/-/g, "");
  if (!ts.length) {
    const next = key(addDays(fromKey(d.date), 1)).replace(/-/g, "");
    return { allDay: true, start: ymd, end: next };
  }
  let lastI = 0;
  tm.forEach((x, i) => x.t === ts[ts.length - 1] && (lastI = i)); // 最晚那一站（用它的待多久算結束）
  const endMin = Math.min(23 * 60 + 59, toMin(ts[ts.length - 1]) + (+d.stops[lastI]?.stay || 60)),
    end = fromMin(endMin).replace(":", "") + "00";
  return { allDay: false, start: `${ymd}T${ts[0].replace(":", "")}00`, end: `${ymd}T${end}` };
}
function calDetails(d) {
  const tm = stopTimes(d.stops);
  return (d.stops || [])
    .map(
      (st, i) =>
        (tm[i].t ? (tm[i].est ? "約 " : "") + tm[i].t + " " : "") +
        stopName(st) +
        (st.note ? "（" + st.note.replace(/\n/g, "，") + "）" : ""),
    )
    .join("\n");
}
function addToCalendar(d) {
  const t = calTimes(d),
    title = "約會" + (d.title ? "：" + d.title : ""),
    details = calDetails(d);
  const u = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${t.start}/${t.end}`,
    details,
    ctz: "Asia/Taipei",
  });
  const gUrl = "https://calendar.google.com/calendar/render?" + u.toString();
  // iPhone、Android 都下載行事曆檔（.ics）：iPhone 直接問要不要加入；Android 點開就用三星日曆加入
  // （試過用 Android 的「新增行程」指令直接開日曆 App，但 Chrome 不准網頁開那個畫面，只會退回網頁）
  if (isIOS || /Android/i.test(navigator.userAgent)) {
    const icsEsc = (v) =>
      String(v)
        .replace(/[\\;,]/g, (c) => "\\" + c)
        .replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//love-base//date//ZH",
      "BEGIN:VEVENT",
      `UID:${d.id}@love-base`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
      t.allDay ? `DTSTART;VALUE=DATE:${t.start}` : `DTSTART:${t.start}`,
      t.allDay ? `DTEND;VALUE=DATE:${t.end}` : `DTEND:${t.end}`,
      `SUMMARY:${icsEsc(title)}`,
      details ? `DESCRIPTION:${icsEsc(details)}` : "",
      "BEGIN:VALARM",
      "TRIGGER:-PT2H",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsEsc(title)}`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .filter(Boolean)
      .join("\r\n");
    downloadBlob(`約會-${d.date}.ics`, new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    // 網頁不能自己打開下載的檔案（瀏覽器規定），只能請人點一下：跳出步驟說明（三星、iPhone 各自的步驟）
    const file = `約會-${d.date}.ics`;
    $("calPopTitle").textContent = isIOS ? "加到 iPhone 行事曆" : "加到三星日曆";
    $("calSteps").innerHTML = isIOS
      ? `<li>${ico("download")}<span>跳出來的視窗按「下載」或「檢視」</span></li>` +
        `<li>${ico("calendar")}<span>看到約會後按「加入全部」</span></li>` +
        `<li>${ico("check")}<span>打開行事曆就看得到，前 2 小時會提醒</span></li>`
      : `<li>${ico("download")}<span>下載好了：<b>${esc(file)}</b></span></li>` +
        `<li>${ico("bell")}<span>從上面滑下通知列，點這個檔案</span></li>` +
        `<li>${ico("calendar")}<span>選「三星日曆」，按儲存</span></li>`;
    $("calGoogle").onclick = () => {
      closePop("calPop");
      window.open(gUrl, "_blank", "noopener");
    };
    openPop("calPop");
    return;
  }
  window.open(gUrl, "_blank", "noopener");
}
// 今天頁：今天有約會就把行程放在最上面（附兩個小角色的約會日互動）
function renderDateToday() {
  const box = $("dateToday"),
    ds = datesOn(key(today())).filter((d) => !d.done);
  box.hidden = !ds.length;
  if (!ds.length) return (box.innerHTML = "");
  const pals =
    `<button type="button" class="date-pals" aria-label="今天一起約會！點一下互動">` +
    `${face(NAMES[0], { mood: "excited", deco: avDeco(NAMES[0]) })}` +
    `<span class="dp-mid">${ico("heart")}<small>今天一起出門</small></span>` +
    `${face(NAMES[1], { mood: "excited", deco: avDeco(NAMES[1]) })}</button>`;
  box.innerHTML =
    pals +
    ds
      .map(
        (d) =>
          `<div class="date-today-h"><b>今天要約會${d.title ? "：" + esc(d.title) : ""}</b>` +
          `<span class="row">${routeBtn(d)}<a class="btn ghost small" href="#wishes" data-gotodate="${esc(d.id)}">看行程${ico("chevR")}</a></span></div>` +
          nowBanner(d) +
          (stopsHtml(d) || `<div class="sub">行程還沒排，一起排一下吧</div>`),
      )
      .join("");
  const dp = box.querySelector(".date-pals");
  if (dp)
    dp.onclick = () => {
      dp.classList.remove("hop");
      void dp.offsetWidth;
      dp.classList.add("hop");
      popFloat(dp, "💞");
      haptic(20);
    };
  box.querySelectorAll("[data-gotodate]").forEach(
    (a) =>
      (a.onclick = (ev) => {
        ev.preventDefault();
        openFor("wishes");
        history.pushState(null, "", "#wishes");
        setTimeout(() => scrollToDate(a.dataset.gotodate), 400);
      }),
  );
}
// 舊的「願望約定日期」搬進約會計畫：同一天的願望放進同一個約會（id 固定是 w日期，兩支手機同時搬也不會重複）
let migratedPlans = false;
function migrateWishPlans() {
  if (migratedPlans || !dataReady) return;
  const old = store.wishes.filter((w) => !w.done && isDay(w.plan));
  migratedPlans = true;
  if (!old.length) return;
  const byDay = {};
  old.forEach((w) => (byDay[w.plan] = byDay[w.plan] || []).push(w));
  Object.entries(byDay).forEach(([date, ws]) => {
    const id = "w" + date,
      cur = store.dates.find((d) => d.id === id),
      stops = (cur?.stops || []).slice();
    ws.forEach((w) => {
      if (!stops.some((st) => st.wish === w.id))
        stops.push({ id: "w" + w.id.slice(0, 6), t: "", text: String(w.text || ""), wish: w.id });
    });
    const doc = cur
      ? { stops }
      : { date, title: "", stops, done: false, by: ws[0].by || myName(), at: ws[0].at || nowIso() };
    if (cur) Object.assign(cur, doc);
    else store.dates.push({ id, ...doc });
    ws.forEach((w) => (w.plan = null));
    if (db) {
      commit(xRef("dates", id).set(doc, { merge: true })).catch(() => {});
      ws.forEach((w) => commit(xRef("wishes", w.id).update({ plan: null })).catch(() => {}));
    }
  });
  if (!db) saveLocal();
  renderAll();
}

// 自訂題庫和任務
function renderCustom() {
  const box = $("customList"),
    items = store.custom
      .filter((c) => c.kind === "q")
      .sort(byAt)
      .reverse();
  box.innerHTML = items
    .map(
      (c) =>
        `<div class="citem"><span>${ico("message")}${esc(c.text)}</span>` +
        `<button class="btn ghost del" type="button" data-id="${esc(c.id)}">刪除</button></div>`,
    )
    .join("");
  armDelete(box, "custom");
}
bindForm(
  "cqForm",
  "cqSave",
  () => {
    const text = $("cqText").value.trim();
    return text && { c: "custom", doc: { kind: "q", text, by: myName(), at: nowIso() } };
  },
  () => {
    $("cqText").value = "";
    toast("加進題庫了");
  },
);

// 時光膠囊
// 拆過的膠囊（存在這台手機）；第一次用這個功能時，以前看過的都算拆過了
const CAP_UNWRAP_KEY = "love-base-cap-unwrap",
  capJustOpen = new Set();
function capUnwrapped() {
  if (lsGet(CAP_UNWRAP_KEY) == null) lsSet(CAP_UNWRAP_KEY, JSON.stringify(seenCaps()));
  return new Set(lsJson(CAP_UNWRAP_KEY, []));
}
function renderCapsules() {
  const box = $("capList"),
    tk = key(today());
  if ($("capN")) $("capN").textContent = store.capsules.length ? `${store.capsules.length} 顆` : "";
  syncCapChips();
  if (!store.capsules.length) {
    box.innerHTML = '<div class="empty">還沒有膠囊。封存第一封寫給未來的信。</div>';
    return;
  }
  const ymd = (k) => {
    const d = fromKey(k);
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
  };
  const del = (c) => `<button class="btn ghost del" type="button" data-id="${esc(c.id)}">刪除</button>`;
  // 5：到期但還沒拆過的膠囊放最上面，是一個信封，點了才拆開（拆開的動畫）；這次打開才拆的信也留在最上面
  const unwrapped = capUnwrapped(),
    fresh = store.capsules
      .filter((c) => c.openDate <= tk && (!unwrapped.has(c.id) || capJustOpen.has(c.id)))
      .sort((a, b) => b.openDate.localeCompare(a.openDate)),
    freshIds = new Set(fresh.map((c) => c.id));
  const letter = (c) => {
    if (c.hasPh && !capPhLoaded.has(c.id)) loadCapPhotos(c.id);
    const cps = capPhotos.filter((p) => p.entry === "cap_" + c.id).sort(byAt),
      phHtml = cps.length
        ? `<div class="cap-photos">${cps
            .map(
              (p) =>
                `<button type="button" class="cap-ph" data-open="${esc(p.id)}" data-caplist="${esc(c.id)}" aria-label="${esc(p.by)} 的照片"><img src="${p.th}" alt="" loading="lazy" decoding="async"></button>`,
            )
            .join("")}</div>`
        : "";
    return (
      `<article class="cap-letter${capJustOpen.has(c.id) ? " just-open" : ""}" data-cap="${esc(c.id)}"><header><span>${ymd(c.openDate)} 打開</span>${del(c)}</header>` +
      `<p class="letter">${esc(c.text)}</p>${phHtml}<footer>— ${esc(nameOf(c.by))}，寫於 ${esc(ymd(dayOf(c.at)))}</footer></article>`
    );
  };
  $("capNew").innerHTML = fresh
    .map((c) =>
      unwrapped.has(c.id)
        ? letter(c)
        : `<button type="button" class="cap-env" data-unwrap="${esc(c.id)}" aria-label="拆開${esc(nameOf(c.by))}的膠囊">` +
          `<span class="env-back"></span><span class="env-flap"></span><span class="env-seal">${ico("heart")}</span>` +
          `<span class="env-txt"><b>${esc(nameOf(c.by))}寫給你們的信到了</b><small>${ymd(c.openDate)}${c.hasPh ? ` · 附了 ${c.hasPh} 張照片` : ""} · 點一下拆開</small></span></button>`,
    )
    .join("");
  $("capNew")
    .querySelectorAll("[data-unwrap]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          if (b.classList.contains("opening")) return;
          const id = b.dataset.unwrap;
          b.classList.add("opening");
          haptic(30);
          setTimeout(() => {
            capJustOpen.add(id);
            lsSet(CAP_UNWRAP_KEY, JSON.stringify([...capUnwrapped(), id].slice(-200)));
            markCapsSeen([id]);
            renderCapNudge();
            renderCapsules();
            const el = $("capNew").querySelector(`[data-cap="${CSS.escape(id)}"]`);
            if (el) confettiBurst(el, 18);
          }, 720);
        }),
    );
  armDelete($("capNew"), "capsules");
  const opened = store.capsules
    .filter((c) => c.openDate <= tk && !freshIds.has(c.id))
    .sort((a, b) => b.openDate.localeCompare(a.openDate));
  const sealed = store.capsules.filter((c) => c.openDate > tk).sort((a, b) => a.openDate.localeCompare(b.openDate));
  // 已經打開的像一封信；封存中的只看得到鎖頭、倒數和打開的日子
  box.innerHTML =
    (sealed.length ? `<h4 class="rv-month">封存中 · ${sealed.length} 顆</h4>` : "") +
    sealed
      .map((c) => {
        const left = Math.round((fromKey(c.openDate) - today()) / 864e5);
        return (
          `<article class="cap-sealed"><i class="set-ic" style="--ic:#30b0c7">${ico("lock")}</i>` +
          `<div class="cap-info"><b>還有 <span class="num">${left}</span> 天</b><small>${ymd(c.openDate)} 打開${c.hasPh ? ` · 附 ${c.hasPh} 張照片` : ""}</small><small>${esc(nameOf(c.by))}寫於 ${esc(ymd(dayOf(c.at)))}</small></div>${del(c)}</article>`
        );
      })
      .join("") +
    (opened.length ? `<h4 class="rv-month">已經打開 · ${opened.length} 顆</h4>` : "") +
    opened.map(letter).join("");
  armDelete(box, "capsules");
  [$("capNew"), box].forEach((wrap) =>
    wrap.querySelectorAll("[data-caplist]").forEach(
      (b) =>
        (b.onclick = () => {
          const cid = b.dataset.caplist,
            ids = capPhotos
              .filter((p) => p.entry === "cap_" + cid)
              .sort(byAt)
              .map((p) => p.id);
          openPhoto(b.dataset.open, ids);
        }),
    ),
  );
}
// 打開日期的快速選項：一個月後、半年後、一年後、下次週年；跟選到的日期一樣的那顆會亮起來
function capPreset(v) {
  const t = today(),
    d =
      v === "1m"
        ? new Date(t.getFullYear(), t.getMonth() + 1, t.getDate())
        : v === "6m"
          ? new Date(t.getFullYear(), t.getMonth() + 6, t.getDate())
          : v === "1y"
            ? new Date(t.getFullYear() + 1, t.getMonth(), t.getDate())
            : nextAnniv();
  return key(d);
}
function syncCapChips() {
  const v = $("capDate").value;
  $("capChips")
    .querySelectorAll("[data-capin]")
    .forEach((c) => c.setAttribute("aria-pressed", String(capPreset(c.dataset.capin) === v)));
}
$("capChips").addEventListener("click", (ev) => {
  const c = ev.target.closest("[data-capin]");
  if (!c) return;
  $("capDate").value = capPreset(c.dataset.capin);
  sliderTick();
  syncCapChips();
  saveCapDraft();
});
const CAP_DRAFT_KEY = "love-base-cap-draft";
function saveCapDraft() {
  const text = $("capText").value,
    openDate = $("capDate").value;
  if (text.trim()) lsSet(CAP_DRAFT_KEY, JSON.stringify({ text, openDate }));
  else lsDel(CAP_DRAFT_KEY);
}
function restoreCapDraft() {
  const d = lsJson(CAP_DRAFT_KEY);
  if (!d || !d.text) return;
  $("capText").value = d.text;
  if (d.openDate && d.openDate > key(today())) $("capDate").value = d.openDate;
  grow($("capText"));
}
$("capText").addEventListener("input", saveCapDraft);
$("capDate").addEventListener("change", () => {
  saveCapDraft();
  syncCapChips();
});
// 時光膠囊附照片（最多 3 張）
let capPendingFiles = [];
function renderCapPending() {
  const pre = $("capPhPre"),
    btn = $("capPhBtn");
  pre.querySelectorAll("img").forEach((im) => {
    if (im.dataset.u) URL.revokeObjectURL(im.dataset.u);
  });
  if (!capPendingFiles.length) {
    pre.hidden = true;
    pre.innerHTML = "";
    btn.hidden = false;
    return;
  }
  pre.hidden = false;
  btn.hidden = capPendingFiles.length >= 3;
  pre.innerHTML = capPendingFiles
    .map((f, i) => {
      const u = URL.createObjectURL(f);
      return `<span class="cap-pre-i"><img src="${u}" data-u="1" alt=""><button type="button" class="cap-pre-x" data-caprm="${i}" aria-label="移除這張照片">${ico("x")}</button></span>`;
    })
    .join("");
  pre.querySelectorAll("[data-caprm]").forEach(
    (b) =>
      (b.onclick = () => {
        capPendingFiles.splice(+b.dataset.caprm, 1);
        renderCapPending();
      }),
  );
}
$("capPhBtn").onclick = () => {
  if (!db) return toast("連上伺服器才能附照片");
  $("capPhFile").value = "";
  $("capPhFile").click();
};
$("capPhFile").onchange = (ev) => {
  const fs = [...(ev.target.files || [])].filter((f) => f.type.startsWith("image/"));
  if (!fs.length) return;
  const room = 3 - capPendingFiles.length;
  if (fs.length > room) toast("一顆膠囊最多附 3 張照片");
  capPendingFiles = capPendingFiles.concat(fs.slice(0, room));
  renderCapPending();
};
$("capForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const text = $("capText").value.trim(),
    openDate = $("capDate").value,
    btn = $("capSave");
  if (!text || !openDate) return;
  if (openDate <= key(today())) {
    $("capMsg").textContent = "打開的日期要選明天以後";
    return;
  }
  $("capMsg").textContent = "";
  const files = db ? capPendingFiles.slice(0, 3) : [];
  const doc = { text, openDate, by: myName(), at: nowIso() };
  if (files.length) doc.hasPh = files.length;
  const capId = db ? db.collection("done").doc().id : "l" + Date.now() + Math.random().toString(36).slice(2, 6);
  btn.disabled = true;
  if (!store.capsules.find((x) => x.id === capId)) store.capsules.push({ id: capId, ...doc });
  if (!db) saveLocal();
  renderAll();
  try {
    let synced = true;
    if (db) synced = await commit(xRef("capsules", capId).set(doc));
    if (files.length && db) {
      $("capMsg").textContent = "正在封存照片…";
      const tk = key(today()),
        items = [];
      for (const f of files) {
        items.push(await savePhoto(f, tk, { entry: "cap_" + capId }));
      }
      settlePhotos(items, "膠囊裡有照片沒傳上去");
      $("capMsg").textContent = "";
    }
    lsDel(CAP_DRAFT_KEY);
    $("capText").value = "";
    grow($("capText"));
    capPendingFiles = [];
    renderCapPending();
    saveToast(files.length ? `封存好了（含 ${files.length} 張照片） ⏳` : "封存好了 ⏳", synced);
    notifyPartner(
      "⏳ 時光膠囊",
      `${myName()}封存了一顆寫給未來的時光膠囊${files.length ? `（附了 ${files.length} 張照片）` : ""}`,
      "#capsule",
      "cap-new",
    );
  } catch (e) {
    const i = store.capsules.findIndex((x) => x.id === capId);
    if (i >= 0) store.capsules.splice(i, 1);
    renderAll();
    $("capMsg").textContent = "";
    toast(NOSAVE);
  } finally {
    btn.disabled = false;
  }
});

// 回憶：一週前、一個月前、歷年的今天（主頁顯示小按鈕，點了跳到「回憶 → 回顧」）
function onThisDayHits() {
  const t = today(),
    m = new Date(t.getFullYear(), t.getMonth() - 1, t.getDate());
  const slots = [];
  for (let yr = t.getFullYear() - 1; yr >= LOVE_START.getFullYear(); yr--) {
    const y = new Date(yr, t.getMonth(), t.getDate()),
      diff = t.getFullYear() - yr;
    if (y.getDate() === t.getDate() && y >= LOVE_START)
      slots.push([diff === 1 ? "一年前的今天" : `${diff} 年前的今天`, y]);
  }
  slots.push(["一個月前的今天", m.getDate() === t.getDate() && m], ["一週前的今天", addDays(t, -7)]);
  const allPh = calAllPhotos();
  return slots
    .filter((x) => x[1])
    .map(([label, d]) => {
      const k = key(d);
      loadCalPhotos(k.slice(0, 7));
      const es = entries.filter((e) => e.date === k).sort(byAt),
        ps = allPh.filter((p) => p.date === k);
      return [label, k, es, ps];
    })
    .filter(([, , es, ps]) => es.length || ps.length);
}
function renderOnThisDay() {
  const hits = onThisDayHits(),
    title = hits.length === 1 ? hits[0][0] : "那年的今天",
    n = hits.reduce((s, [, , es, ps]) => s + es.length + ps.length, 0),
    sub = !hits.length
      ? "尚無紀錄"
      : hits.length === 1
        ? `${hits[0][1]} · ${n} 則`
        : `${hits.map((h) => h[0].replace("的今天", "")).join("、")} · ${n} 則`;
  $("otdTitle").innerHTML = `${title}<span class="pop-n">${sub}</span>`;
  // 每一段：「一個月前的今天 · 10/30（五）」、照片、每篇日記只放最有代表性的一句（雙色泡泡＋幸福指數）、「看這一天」
  const wd = (k) => {
    const d = fromKey(k);
    return `${d.getMonth() + 1}/${d.getDate()}（${"日一二三四五六"[d.getDay()]}）`;
  };
  const line = (e) => e.say || e.mood || e.funny || e.food || e.s1 || e.s2 || "";
  $("otdBody").innerHTML = hits.length
    ? hits
        .map(
          ([label, k, es, ps]) =>
            `<article class="otd-sec"><header><b>${label}</b><span>${wd(k)}</span></header>` +
            `${
              ps.length
                ? `<div class="wall-grid">${ps
                    .slice(0, 6)
                    .map((p) => photoBtn(p, ""))
                    .join("")}</div>`
                : ""
            }` +
            es
              .map(
                (e) =>
                  `<div class="rv-b ${e.by === NAMES[0] ? "ice" : e.by === NAMES[1] ? "leaf" : ""}">` +
                  `<div class="rv-who">${avatar(e.by)}${esc(nameOf(e.by))}${e.happy ? `<span class="otd-h">${ico("star")}${esc(e.happy)}/10</span>` : ""}</div>` + // esc-ok: avatar() 只依名字挑圖示
                  `${line(e) ? `<p class="otd-p">${escLink(line(e))}</p>` : ""}</div>`,
              )
              .join("") +
            `<button type="button" class="btn ghost small otd-go" data-otdday="${esc(k)}">${ico("calendar")}看這一天${ico("chevR")}</button></article>`,
        )
        .join("")
    : '<div class="empty">一週前、一個月前、一年前的今天寫過日記或傳過照片，就會出現在這裡。</div>';
  $("otdBody")
    .querySelectorAll("[data-otdday]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.otdday;
          closePop("otdPop");
          setTimeout(() => openDay(k), 60);
        }),
    );
}
function renderTodayFlashback() {
  const btn = $("otdBtn");
  if (!btn) return;
  const hits = onThisDayHits();
  btn.querySelector("span").textContent = hits.length ? hits[0][0] : "一週前的今天";
}
$("otdBtn").onclick = () => {
  renderOnThisDay();
  openPop("otdPop");
};
// 幸福指數曲線：可切換 7 天／30 天／90 天／全部；超過 60 天改成每週平均，線條用平滑曲線
let hRange = lsGet("love-base-hrange") || "30";
function smoothPath(P) {
  if (P.length < 3) return "M" + P.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L");
  // 單調三次曲線：不會衝過最高、最低點
  const n = P.length,
    d = [],
    m = [];
  for (let k = 0; k < n - 1; k++) d.push((P[k + 1][1] - P[k][1]) / (P[k + 1][0] - P[k][0] || 1));
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let k = 1; k < n - 1; k++) m[k] = d[k - 1] * d[k] <= 0 ? 0 : (d[k - 1] + d[k]) / 2;
  let s = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
  for (let k = 0; k < n - 1; k++) {
    const h = (P[k + 1][0] - P[k][0]) / 3;
    s += `C${(P[k][0] + h).toFixed(1)},${(P[k][1] + m[k] * h).toFixed(1)} ${(P[k + 1][0] - h).toFixed(1)},${(P[k + 1][1] - m[k + 1] * h).toFixed(1)} ${P[k + 1][0].toFixed(1)},${P[k + 1][1].toFixed(1)}`;
  }
  return s;
}
function renderChart() {
  const box = $("hChart"),
    t = today(),
    fmt = (d) => d.getMonth() + 1 + "/" + d.getDate();
  const happyByDay = new Map();
  entries.forEach((e) => {
    if (!e.happy) return;
    if (!happyByDay.has(e.date)) happyByDay.set(e.date, []);
    happyByDay.get(e.date).push(+e.happy);
  });
  const allKeys = [...happyByDay.keys()].sort(),
    first = allKeys.length ? new Date(allKeys[0] + "T00:00:00") : t,
    span = Math.max(1, Math.round((t - first) / 864e5) + 1),
    want = hRange === "all" ? span : +hRange || 30,
    nDays = Math.min(want, span),
    weekly = nDays > 60,
    start = addDays(t, 1 - nDays),
    avg = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  let pts = [];
  if (weekly) {
    const wk = new Map();
    for (let k = 0; k < nDays; k++) {
      const d = addDays(start, k),
        v = happyByDay.get(key(d));
      if (!v) continue;
      const w = Math.floor(k / 7);
      if (!wk.has(w)) wk.set(w, { d, vs: [] });
      wk.get(w).vs.push(...v);
    }
    pts = [...wk.entries()].map(([w, o]) => ({ i: w * 7 + 3, d: o.d, v: avg(o.vs), week: true }));
  } else
    for (let k = 0; k < nDays; k++) {
      const d = addDays(start, k),
        v = happyByDay.get(key(d));
      if (v) pts.push({ i: k, d, v: avg(v) });
    }
  $("hTitle").textContent = weekly ? "幸福指數 · 每週平均" : "幸福指數";
  $("hMean").textContent = "";
  if (pts.length < 2) {
    box.innerHTML = '<div class="empty">至少兩天的日記有打幸福指數，就會畫出曲線。</div>';
    return;
  }
  const W = Math.max(280, box.clientWidth || 640),
    H = 190,
    L = 24,
    R = 12,
    T = 14,
    B = 24,
    last = Math.max(1, nDays - 1);
  const x = (i) => L + 6 + (Math.min(i, last) / last) * (W - L - R - 12),
    y = (v) => T + ((10 - v) / 9) * (H - T - B),
    P = pts.map((p) => [x(p.i), y(p.v)]),
    line = smoothPath(P),
    area = `${line}L${P[P.length - 1][0].toFixed(1)},${H - B}L${P[0][0].toFixed(1)},${H - B}Z`,
    mean = avg(pts.map((p) => p.v)),
    showDots = pts.length <= 16,
    mid = addDays(start, Math.round(last / 2));
  $("hMean").textContent = "平均 " + Math.round(mean * 10) / 10;
  box.innerHTML =
    `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="幸福指數曲線"><defs>` +
    `<linearGradient id="hGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" style="stop-color:var(--pink);stop-opacity:.38"/><stop offset="55%" style="stop-color:color-mix(in srgb,var(--pink) 50%,var(--gold));stop-opacity:.14"/><stop offset="100%" style="stop-color:var(--gold);stop-opacity:0"/></linearGradient>` +
    `<linearGradient id="hStroke" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" style="stop-color:var(--pink)"/><stop offset="100%" style="stop-color:color-mix(in srgb,var(--pink) 45%,var(--gold))"/></linearGradient></defs>` +
    [1, 5, 10]
      .map(
        (v) =>
          `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`,
      )
      .join("") +
    `<line class="mean" x1="${L}" x2="${W - R}" y1="${y(mean).toFixed(1)}" y2="${y(mean).toFixed(1)}"/>` +
    `<text class="axis" x="${L + 6}" y="${H - 5}">${fmt(start)}</text>` +
    (nDays >= 7
      ? `<text class="axis" x="${x(Math.round(last / 2))}" y="${H - 5}" text-anchor="middle">${fmt(mid)}</text>`
      : "") +
    `<text class="axis" x="${W - R}" y="${H - 5}" text-anchor="end">今天</text>` +
    `<path class="area" d="${area}" fill="url(#hGrad)"/>` +
    `<path class="line" pathLength="1" d="${line}"/>` +
    // 10 分的日子：高點上放一顆小愛心
    pts
      .map((p, n) =>
        p.v >= 10
          ? `<path class="peak" style="--i:${n}" transform="translate(${(P[n][0] - 6).toFixed(1)} ${(P[n][1] - 17).toFixed(1)}) scale(.5)" d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/>`
          : "",
      )
      .join("") +
    pts
      .map(
        (p, n) =>
          `<circle class="dot${showDots ? "" : " quiet"}${n === pts.length - 1 ? " end" : ""}" data-n="${n}" cx="${P[n][0].toFixed(1)}" cy="${P[n][1].toFixed(1)}" r="${showDots ? 4 : 3.5}"/>`,
      )
      .join("") +
    `</svg><button type="button" class="tip hint">${ico("pointer")}在曲線上左右滑，看每一天</button>`;
  const svg = box.querySelector("svg"),
    tip = box.querySelector(".tip");
  // 手指在曲線上左右滑（或滑鼠移過去），經過哪一天就顯示那天的分數；點提示就跳到月曆的那一天
  let picked = null;
  const pick = (ev) => {
    const r = svg.getBoundingClientRect(),
      px = ((ev.clientX - r.left) / r.width) * W;
    const p = pts.reduce((a, b) => (Math.abs(x(b.i) - px) < Math.abs(x(a.i) - px) ? b : a));
    if (p === picked) return;
    if (picked) sliderTick();
    picked = p;
    const n = pts.indexOf(p),
      v = Math.round(p.v * 10) / 10;
    tip.innerHTML = `${fmt(p.d)}${p.week ? " 那週" : ""} · 幸福指數 ${v}${ico("chevR")}`;
    tip.classList.remove("hint");
    svg.querySelectorAll(".dot").forEach((c) => c.classList.toggle("sel", +c.dataset.n === n));
    // 提示框跟著點走，但不超出卡片
    const bw = box.clientWidth,
      tw = tip.offsetWidth,
      cx = (P[n][0] / W) * bw;
    tip.style.left = Math.min(bw - tw / 2, Math.max(tw / 2, cx)) + "px";
  };
  svg.onpointerdown = (ev) => {
    pick(ev);
    try {
      svg.setPointerCapture(ev.pointerId);
    } catch (e) {}
  };
  svg.onpointermove = pick;
  tip.onclick = () => {
    if (!picked) return;
    openDay(key(picked.d));
  };
}
// 月度回顧的數字：卡片捲到畫面上時從 0 數上去（換月份也重數一次）
let statIO = null;
function statCount(box) {
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const run = () => {
    box.querySelectorAll("b[data-n]").forEach((b) => {
      const to = parseFloat(b.dataset.n),
        dec = /\./.test(b.dataset.n) ? 1 : 0,
        txt = b.firstChild;
      if (!(to > 0) || !txt || txt.nodeType !== 3) return;
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / 750);
        txt.nodeValue = (to * (1 - Math.pow(1 - k, 3))).toFixed(dec);
        if (k < 1) requestAnimationFrame(step);
        else b.classList.add("pop");
      };
      txt.nodeValue = (0).toFixed(dec);
      requestAnimationFrame(step);
    });
  };
  statIO?.disconnect();
  statIO = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) {
      statIO.disconnect();
      run();
    }
  });
  statIO.observe(box);
}
// 統計小卡：數字大、單位小，排在同一行
// 這個月還是 0 的格子：換成一句鼓勵的小字（只有這個月；以前的月份照樣顯示 0）
const STAT_HINT = {
  日記: "寫一篇吧",
  照片: "傳一張吧",
  一起完成: "今天一起",
  抽題過關: "抽一題吧",
  達成願望: "挑一個吧",
  想你: "想一下吧",
  抱抱: "抱一下吧",
  回應貼圖: "回應一下",
  平均幸福: "打個分數",
};
function statTile([label, v], hint) {
  const m = String(v).match(/^([\d.]+|—|-)\s*(.*)$/),
    num = m ? m[1] : String(v),
    unit = m ? m[2] : "";
  // 0 的格子調淡，有數字的才跳出來
  const zero = num === "0" || num === "—" || num === "-";
  if (zero && hint && STAT_HINT[label])
    return `<div class="stat zero hint"><span>${label}</span><em>${STAT_HINT[label]}</em></div>`;
  return `<div class="stat${zero ? " zero" : ""}"><span>${label}</span><b data-n="${esc(num)}">${esc(num)}${unit ? `<small>${esc(unit)}</small>` : ""}</b></div>`;
}
function renderMonth() {
  const pick = $("mPick"),
    keep = pick.value,
    cur = key(today()).slice(0, 7),
    months = bookMonths();
  pick.innerHTML = months.map((m) => `<option value="${m}">${m.replace("-", " 年 ")} 月</option>`).join("");
  pick.value = months.includes(keep) ? keep : cur;
  const m = pick.value,
    inR = (k) => String(k).startsWith(m),
    es = entries.filter((e) => inR(e.date)),
    ps = calAllPhotos().filter((p) => inR(p.date));
  loadCalPhotos(m);
  const { tiles, best } = bookSummaryData(es, ps, inR);
  const sh = tiles.map((t) => statTile(t, m === cur)).join("");
  if ($("mStats")._html !== sh) {
    $("mStats")._html = sh;
    $("mStats").innerHTML = sh;
    statCount($("mStats"));
  }
  // 年度回顧「我們的 2026」：今年（1 月時也放去年）有日記或照片就放按鈕
  const ty = today().getFullYear(),
    yrs = [ty, ty - 1].filter(
      (y) => y >= LOVE_START.getFullYear() && entries.some((e) => String(e.date).startsWith(y + "-")),
    );
  const yh = yrs
    .map(
      (y) =>
        `<button class="btn rc-open yr-open" type="button" data-recapy="${y}">${ico("play")}我們的 ${y}・年度回顧</button>`,
    )
    .join("");
  if ($("yrRecap")._html !== yh) $("yrRecap").innerHTML = $("yrRecap")._html = yh;
  const funny = es.filter((e) => e.funny).slice(-3);
  $("mBest").innerHTML =
    (best
      ? `<p>${ico("star")}最幸福的一天：${esc(shortDate(best.date))}（${esc(best.happy)}/10）${esc(bookSay(best))}</p>`
      : "") +
      funny
        .map((e) => `<p>${ico("smile")}${esc(e.by || "")} ${esc(shortDate(e.date))}：${esc(e.funny)}</p>`)
        .join("") || '<p class="sub">這個月還沒有日記。</p>';
}
$("mPick").onchange = renderMonth;
window.addEventListener(
  "resize",
  debounce(() => {
    if ($("memories").classList.contains("open")) renderChart();
  }, 180),
);
function renderReviewsPast() {
  // 星期日當天的回顧已經顯示在卡片最上面，下面的「以前的回顧」就不再重複
  const tk = key(today()),
    days = [...new Set(store.reviews.map((r) => r.date))]
      .filter((d) => !(dow(today()) === 6 && d === tk))
      .sort()
      .reverse();
  $("reviewN").textContent = days.length ? `${days.length} 週` : "";
  if (!days.length) {
    $("reviewPast").innerHTML = '<div class="empty">星期日寫下這週回顧，就會收在這裡。</div>';
    return;
  }
  // 好讀的版面：依月份分組；每週標題是日期範圍＋「上週／N 週前」；兩個人的回顧是各自顏色的對話泡泡；下面一行小字是那週的日記和最幸福的一天
  const md = (x) => `${x.getMonth() + 1}/${x.getDate()}`,
    ago = (d) => {
      // 跟「這週的星期日」差幾週（回顧都寫在星期日）
      const sun = addDays(today(), 6 - dow(today())),
        n = Math.round((sun - fromKey(d)) / (7 * 864e5));
      return n <= 0 ? "這週" : n === 1 ? "上週" : `${n} 週前`;
    };
  let lastMonth = "";
  $("reviewPast").innerHTML = days
    .map((d) => {
      const end = fromKey(d),
        start = addDays(end, -6),
        from = key(start),
        mon = `${end.getFullYear()} 年 ${end.getMonth() + 1} 月`,
        es = entries.filter((e) => e.date >= from && e.date <= d),
        best = es.filter((e) => e.happy).sort((x, y) => y.happy - x.happy)[0],
        revs = store.reviews.filter((r) => r.date === d).sort(byAt),
        head = mon !== lastMonth ? `<h4 class="rv-month">${mon}</h4>` : "";
      lastMonth = mon;
      return (
        head +
        `<article class="rv-week"><header><b>${md(start)} – ${md(end)}</b><span>${ago(d)}</span></header>` +
        revs
          .map(
            (r) =>
              `<div class="rv-b ${r.by === NAMES[0] ? "ice" : r.by === NAMES[1] ? "leaf" : ""}">` +
              `<div class="rv-who">${avatar(r.by)}${esc(nameOf(r.by))}</div><p>${escLink(r.text)}</p></div>`, // esc-ok: avatar() 只依名字挑冰塊或葉子圖示，不會輸出名字本身
          )
          .join("") +
        (es.length
          ? `<div class="rv-meta">${ico("notebook")}${es.length} 篇日記${best ? `<span>${ico("star")}最幸福 ${md(fromKey(best.date))}（${esc(best.happy)}/10）</span>` : ""}</div>`
          : "") +
        `</article>`
      );
    })
    .join("");
}
// 回顧頁只剩幸福指數和月度回顧（一週前的今天、時光膠囊在功能表，每週回顧在月曆頁，各自打開時才畫）
function renderMemories() {
  renderChart();
  renderMonth();
}
let lastGachaKey = "";
// 回憶扭蛋機：今天頁「抽一個回憶」按下去，畫面正中間跳出一張卡，可以再抽或跳到那一天
// 浮在畫面正中間的卡片（回憶扭蛋機、時光膠囊）：點外面、右上角 ✕ 或按 Esc 關掉
// 打開卡片時在瀏覽紀錄記一筆（跟照片大圖一樣），手機的返回鍵就只會關掉卡片、不會離開這一頁
let popBacking = false;
const openPops = () => [...document.querySelectorAll(".pop-wrap:not([hidden]):not(.closing)")];
function openPop(id) {
  const pop = $(id);
  pop.classList.remove("closing");
  pop.hidden = false;
  // 下一格畫面才加 show（才有淡入）；這中間就被關掉的話不要再加回去，不然會卡在「關到一半」擋住整個畫面
  requestAnimationFrame(() => pop.classList.contains("closing") || pop.classList.add("show"));
  document.documentElement.classList.add("pop-lock");
  if (!(history.state && history.state.pop)) history.pushState({ pop: 1 }, "", location.hash);
}
// fromHistory：已經是按返回鍵或換頁造成的，不要再退一步瀏覽紀錄
function closePop(id, fromHistory = false) {
  const pops = id ? [$(id)] : openPops();
  pops.forEach((pop) => {
    if (!pop || pop.hidden || pop.classList.contains("closing")) return;
    pop.classList.add("closing");
    pop.classList.remove("show");
    const card = pop.querySelector(".pop-card");
    if (card) card.style.transition = card.style.transform = "";
    setTimeout(() => {
      if (!pop.classList.contains("closing")) return;
      pop.hidden = true;
      pop.classList.remove("closing");
      if (pop.id === "bookPop") {
        frameGo($("bookFrame"), "about:blank");
        if (bookNow.url) URL.revokeObjectURL(bookNow.url);
        bookNow = { m: "", html: "", url: "" };
      }
    }, 260);
  });
  if (!openPops().length) document.documentElement.classList.remove("pop-lock");
  if (fromHistory) return;
  // 等一下再看：如果是從功能表換到另一張卡片，就不退瀏覽紀錄
  setTimeout(() => {
    if (!openPops().length && history.state && history.state.pop) {
      popBacking = true;
      history.back();
    }
  }, 0);
}
// 今天頁的「功能表」：想你、一週前的今天、抽一個回憶、時光膠囊集中在一張卡片裡，點一格就關掉功能表、打開那個功能
$("menuBtn").onclick = () => {
  renderTodayFlashback();
  openPop("menuPop");
};
$("menuPop").addEventListener(
  "click",
  (ev) => {
    if (ev.target.closest(".tile")) closePop("menuPop");
  },
  true,
);
const closeGacha = () => closePop("gachaPop");
// 手機上卡片從底部滑上來：卡片捲到最上面時往下拉，拉夠遠（或拉得快）就關掉，不然彈回去
document.querySelectorAll(".pop-wrap .pop-card").forEach((card) => {
  const pop = card.closest(".pop-wrap");
  let y0 = null,
    t0 = 0,
    dy = 0,
    dragging = false;
  card.addEventListener(
    "touchstart",
    (ev) => {
      if (ev.touches.length > 1 || card.scrollTop > 0 || ev.target.closest("input,textarea,select,.wall-grid")) {
        y0 = null;
        return;
      }
      y0 = ev.touches[0].clientY;
      t0 = Date.now();
      dy = 0;
      dragging = false;
    },
    { passive: true },
  );
  card.addEventListener(
    "touchmove",
    (ev) => {
      if (y0 === null) return;
      dy = ev.touches[0].clientY - y0;
      if (!dragging) {
        if (dy < 6) {
          if (dy < -4) y0 = null; // 往上滑就是捲動卡片內容
          return;
        }
        dragging = true;
        card.style.transition = "none";
      }
      ev.preventDefault();
      card.style.transform = `translate3d(0,${Math.max(0, dy).toFixed(1)}px,0)`;
    },
    { passive: false },
  );
  const end = () => {
    if (y0 === null) return;
    y0 = null;
    if (!dragging) return;
    dragging = false;
    const fast = dy > 40 && dy / Math.max(1, Date.now() - t0) > 0.6;
    card.style.transition = "";
    if (dy > Math.min(140, card.offsetHeight * 0.3) || fast) closePop(pop.id);
    else card.style.transform = "";
  };
  card.addEventListener("touchend", end, { passive: true });
  card.addEventListener("touchcancel", end, { passive: true });
});
document.querySelectorAll(".pop-wrap").forEach((pop) => {
  pop.addEventListener("click", (ev) => {
    if (ev.target === pop || ev.target.closest("[data-popclose]")) closePop(pop.id);
  });
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") closePop();
});
$("gachaBtn").onclick = () => {
  openPop("gachaPop");
  drawGacha();
};
$("gachaAgain").onclick = drawGacha;
// 時光膠囊：打開時，已經到期的膠囊就算看過了（今天頁的提醒跟著消失）
function openCapsule() {
  capJustOpen.clear();
  renderCapsules();
  openPop("capPop");
  const tk = key(today()),
    ids = store.capsules.filter((c) => c.openDate <= tk).map((c) => c.id);
  if (ids.length) {
    markCapsSeen(ids);
    renderCapNudge();
  }
}
$("capBtn").onclick = openCapsule;

function drawGacha() {
  sliderTick();
  const pool = [],
    tk = key(today()),
    jumpBtn = (d) =>
      d
        ? `<button type="button" class="btn ghost small otd-go" data-gachaday="${esc(d)}">${ico("calendar")}看這一天${ico("chevR")}</button>`
        : "",
    // 多久以前＋那天是星期幾
    when = (d) => {
      if (!isDay(d)) return "";
      const x = fromKey(d),
        n = Math.round((today() - x) / 864e5),
        ago =
          n <= 0
            ? "今天"
            : n === 1
              ? "昨天"
              : n < 14
                ? `${n} 天前`
                : n < 60
                  ? `${Math.round(n / 7)} 週前`
                  : n < 365
                    ? `${Math.round(n / 30)} 個月前`
                    : `${Math.floor(n / 365)} 年前`;
      return `${ago}・${x.getMonth() + 1}/${x.getDate()}（${"日一二三四五六"[x.getDay()]}）`;
    },
    // 統一的卡片：彩色種類標籤＋多久以前、內容、看這一天
    card = (icon, color, label, d, body) =>
      `<article class="g-card"><header><span class="g-type" style="--ic:${color}">${ico(icon)}${label}</span><span class="g-when">${when(d)}</span></header>` +
      `${body}${jumpBtn(d)}</article>`,
    bubble = (by, text, extra = "") =>
      `<div class="rv-b ${by === NAMES[0] ? "ice" : by === NAMES[1] ? "leaf" : ""}"><div class="rv-who">${avatar(by)}${esc(nameOf(by))}${extra}</div>` + // esc-ok: avatar() 只依名字挑圖示
      `${text ? `<p class="otd-p">${escLink(text)}</p>` : ""}</div>`;
  entries.forEach((e) => {
    const text = e.say || e.mood || e.funny || e.food || e.s1 || e.s2 || "",
      phs = entryPhotos(e.id);
    if (text || phs.length)
      pool.push({
        k: "e:" + e.id,
        html: card(
          "notebook",
          "var(--pink)",
          "日記",
          e.date,
          `${phs.length ? `<div class="wall-grid">${phs.map((p) => photoBtn(p, "")).join("")}</div>` : ""}` +
            bubble(e.by, text, e.happy ? `<span class="otd-h">${ico("star")}${esc(e.happy)}/10</span>` : ""),
        ),
      });
  });
  calAllPhotos().forEach((p) => {
    pool.push({
      k: "p:" + p.id,
      html: card(
        "photo",
        "#30b0c7",
        "照片",
        p.date,
        `<div class="g-photo">${photoBtn(p, "")}</div>${p.cap ? `<p class="g-cap">「${esc(p.cap)}」</p>` : ""}`,
      ),
    });
  });
  store.rounds
    .filter((r) => pairOf(r.id).length >= need())
    .forEach((r) => {
      const d = roundDay(r);
      pool.push({
        k: "r:" + r.id,
        html: card(
          "dice",
          "#ff9f0a",
          "抽題問答",
          d,
          `<p class="g-q">${esc(r.q)}</p>` +
            pairOf(r.id)
              .map((x) => bubble(x.by, x.text))
              .join(""), // esc-ok: bubble() 裡面已經處理
        ),
      });
    });
  store.wishes
    .filter((w) => w.done)
    .forEach((w) => {
      const d = w.doneDate || dayOf(w.at);
      pool.push({
        k: "w:" + w.id,
        html: card("check", "#34c759", "一起做到的事", d, `<p class="g-big">${escLink(w.text)}</p>`),
      });
    });
  [...new Set(store.reviews.map((r) => r.date))].forEach((d) => {
    const revs = store.reviews.filter((r) => r.date === d).sort(byAt);
    pool.push({
      k: "v:" + d,
      html: card("calendar", "#5e5ce6", "每週回顧", d, revs.map((r) => bubble(r.by, r.text)).join("")),
    });
  });
  store.capsules
    .filter((c) => c.openDate <= tk)
    .forEach((c) => {
      pool.push({
        k: "c:" + c.id,
        html: card(
          "hourglass",
          "#30b0c7",
          "時光膠囊",
          c.openDate,
          `<p class="letter">${esc(c.text)}</p><p class="g-cap">${esc(nameOf(c.by))}寫於 ${esc(shortDate(dayOf(c.at)))}</p>`,
        ),
      });
    });
  if (!pool.length) {
    $("gachaBox").innerHTML = '<div class="empty">還沒有足夠的回憶可以抽，先去傳張照片或答一題抽題吧！</div>';
    return;
  }
  const cand = pool.length > 1 ? pool.filter((x) => x.k !== lastGachaKey) : pool;
  const pick = cand[Math.floor(Math.random() * cand.length)];
  lastGachaKey = pick.k;
  const gBox = $("gachaBox");
  gBox.innerHTML = pick.html;
  gBox.querySelectorAll("[data-gachaday]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = b.dataset.gachaday;
        closeGacha();
        openDay(d);
      }),
  );
  gBox.classList.remove("gacha-pop");
  void gBox.offsetWidth;
  gBox.classList.add("gacha-pop");
}

// 月曆：照片牆只載入最近幾十張，所以看哪個月就另外抓那個月的照片
let calMonth = key(today()).slice(0, 7),
  calDay = key(today()),
  calPhotos = [],
  _allPh = null,
  _phRef = null,
  _calPhRef = null,
  _phLen = -1,
  _calPhLen = -1;
const calLoaded = new Set();
function calAllPhotos() {
  if (
    _allPh &&
    _phRef === photos &&
    _calPhRef === calPhotos &&
    _phLen === photos.length &&
    _calPhLen === calPhotos.length
  )
    return _allPh;
  const m = new Map();
  [...calPhotos, ...photos].forEach((p) => m.set(p.id, p));
  _phRef = photos;
  _calPhRef = calPhotos;
  _phLen = photos.length;
  _calPhLen = calPhotos.length;
  _allPh = [...m.values()];
  return _allPh;
}
const calFailed = new Set();
function loadCalPhotos(m) {
  if (!db || calLoaded.has(m)) return;
  calLoaded.add(m);
  calFailed.delete(m);
  db.collection("photos")
    .where("date", ">=", m + "-01")
    .where("date", "<=", m + "-31")
    .get()
    .then((s) => {
      const got = s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => !p.trashed),
        ids = new Set(s.docs.map((d) => d.id));
      putCapPhotos(got.filter(isCapPhoto));
      calPhotos = calPhotos.filter((p) => !ids.has(p.id)).concat(got.filter((p) => !isCapPhoto(p)));
      _entryMeta = null;
      renderVer++;
      renderOpen();
    })
    .catch(() => {
      calLoaded.delete(m);
      calFailed.add(m);
      if (navigator.onLine) toast("這個月的照片沒載到，連網後會自動重試");
    });
}
function retryFailedCalPhotos() {
  if (!calFailed.size || !navigator.onLine) return;
  const list = [...calFailed];
  calFailed.clear();
  list.forEach((m) => loadCalPhotos(m));
}
// 月曆上的特別日子（到了才顯示）：週年、在一起的里程碑、生日、七夕、每月紀念日
// 沒有第 30 天：只差滿 1 個月一天，兩天連著慶祝太擠（寒冰說的）
const MILE_DAYS = [50, 100, 200, 300, 500, 520, 600, 700, 800, 900, 1000, 1314];
const LUNAR = (() => {
  try {
    return new Intl.DateTimeFormat("zh-TW-u-ca-chinese", { month: "numeric", day: "numeric" });
  } catch (e) {
    return null;
  }
})();
function isQixi(dt) {
  if (!LUNAR) return false;
  const p = LUNAR.formatToParts(dt);
  return p.find((x) => x.type === "month")?.value === "7" && p.find((x) => x.type === "day")?.value === "7";
}
function calSpecial(k) {
  return k > key(today()) ? null : specialOf(k);
}
function specialOf(k) {
  const dt = fromKey(k),
    n = Math.round((dt - LOVE_START) / 864e5) + 1;
  if (n < 1) return null;
  const sameDay = dt.getDate() === LOVE_START.getDate();
  if (n > 1 && sameDay && dt.getMonth() === LOVE_START.getMonth()) {
    return { emo: "🎉", text: `${dt.getFullYear() - LOVE_START.getFullYear()} 週年` };
  }
  if (MILE_DAYS.includes(n) || (n >= 100 && n % 100 === 0)) return { emo: "🎊", text: `在一起第 ${n} 天` };
  const bd = NAMES.filter((who) => {
    const b = bdayOf(who);
    return b && b.m === dt.getMonth() + 1 && b.d === dt.getDate();
  });
  if (bd.length) return { emo: "🎂", text: bd.join("、") + "的生日" };
  if (isQixi(dt)) return { emo: "🎋", text: "七夕情人節" };
  if (n > 1 && sameDay) {
    const months = (dt.getFullYear() - LOVE_START.getFullYear()) * 12 + dt.getMonth() - LOVE_START.getMonth();
    return { emo: "💝", text: `在一起滿 ${months} 個月` };
  }
  return null;
}
