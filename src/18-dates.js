/* ===== 約會計畫 ===== */
// 一次約會 = 一個日期 + 一站一站的行程（時間可不填）。「想一起做的事」可以按「＋ 排進約會」放進來，約會變成回憶時自動完成。每一站可以選「從上一站怎麼去」（機車、開車、大眾運輸、走路），
// 按住右邊的把手拖曳排序。約會當天卡片最上面是「下一站」：倒數、一鍵從現在的位置導航過去、到了按「到了」。
// 約會結束按「變成回憶」，月曆那天也看得到行程。
const newStopId = () => Math.random().toString(36).slice(2, 8);
const QUICK_TIMES = ["11:00", "14:00", "18:00", "20:00"];
const QUICK_STAYS = [
  [30, "30分"],
  [60, "1小時"],
  [120, "2小時"],
];
const QUICK_GO_MINS = [
  [10, "10分"],
  [15, "15分"],
  [20, "20分"],
  [30, "30分"],
  [45, "45分"],
  [60, "1小時"],
];
const NEARBY_OPTS = [
  ["美食", "美食"],
  ["咖啡廳", "咖啡廳"],
  ["停車場", "停車場"],
];
const DATE_MAP_BACK_KEY = "love-base-map-date",
  DATE_MAP_BACK_MS = 30 * 60 * 1000;
function dateMapBack() {
  try {
    const v = JSON.parse(sessionStorage.getItem(DATE_MAP_BACK_KEY) || "null");
    return v && Date.now() - v.at < DATE_MAP_BACK_MS ? v : null;
  } catch (e) {
    return null;
  }
}
function setDateMapBack(did, sid = "") {
  try {
    if (did) sessionStorage.setItem(DATE_MAP_BACK_KEY, JSON.stringify({ did, sid, at: Date.now() }));
    else sessionStorage.removeItem(DATE_MAP_BACK_KEY);
  } catch (e) {}
}
// 組「去地圖找」連結：優先帶店名，否則清掉開頭常見動詞與量詞帶活動內容去 Google 地圖直接搜
function findMapUrl(place, x) {
  const clean = (s) =>
    String(s || "")
      .replace(/https?:\/\/\S+/g, "")
      .trim();
  const rawX = clean(x);
  const q =
    clean(place) || rawX.replace(/^(?:一起去|一起|去)?(?:吃|喝|逛|買|看)?(?:個|一下|一頓|一場)?\s*/, "").trim() || rawX;
  return q ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q) : "https://www.google.com/maps";
}
// Google／Apple 地圖：每一站可以直接開地圖搜尋；貼分享連結也認得（直接開那個地點）。
// 整個約會可以開「路線」：第一站到最後一站，中間的當經過點。不用金鑰，手機會直接開 Google 地圖 App。
const MAPS_RE = /https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|(?:www\.)?google\.[a-z.]+\/maps|maps\.apple\.com)\S*/i;
const placeOf = (st) =>
  String(st?.text || "")
    .replace(/https?:\/\/\S+/g, "")
    .trim();
// 每站的單點地圖連結（📍）：優先讀 st.url，若舊資料沒有再往 st.place 或 st.text 找（就算只貼了短網址也打得開）
function mapLinkOf(st) {
  if (!st) return "";
  const u = String(st.url || "").match(MAPS_RE);
  if (u) return u[0];
  const pl = Object.prototype.hasOwnProperty.call(st, "place") ? String(st.place || "") : "";
  const m = pl.match(MAPS_RE) || String(st.text || "").match(MAPS_RE);
  return m ? m[0] : "";
}
// 路線、導航要找的地點（Google 地圖 /maps/dir/ 不吃短網址，一定要有真正的店名／地址／座標）：
// 1. 有填 st.place → 取 st.place 去掉網址後的文字（例：「屋莎鬆餅屋 台北京站店」）
// 2. 沒填 st.place，但 st.text 有「｜」（願望找地點帶入的「想做的事｜店名」）→ 取「｜」後面的店名
// 3. 只有「活動名稱＋短網址」（例：「一起看恐怖電影 https://maps.app.goo.gl/...」）→ 回傳空字串，避免把「一起看恐怖電影」丟進 Google 地圖卡死
function whereOf(st) {
  if (!st) return "";
  if (Object.prototype.hasOwnProperty.call(st, "place")) {
    const raw = String(st.place || "").trim();
    if (!raw) return "";
    const txt = raw.replace(/https?:\/\/\S+/g, "").trim();
    return txt ? txt.split("｜").pop().trim() : "";
  }
  const tx = String(st.text || "");
  if (tx.includes("｜")) {
    return tx
      .replace(/https?:\/\/\S+/g, "")
      .split("｜")
      .pop()
      .trim();
  }
  return "";
}
function mapOf(st) {
  const link = mapLinkOf(st);
  if (link) return link;
  const p = whereOf(st);
  return p ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p) : "";
}
// 從 Google／Apple 地圖「分享」或「複製連結」拿到的文字裡找出連結、店名與分店地址
// （Android Google 地圖分享常帶「店名\n地址\n連結」；Apple 地圖會帶 ?q= 或 ?address= 或 maps.apple.com）
function mapFromShare(raw) {
  const s = String(raw || ""),
    m = s.match(MAPS_RE);
  if (!m) return null;
  const lines = s
    .split(/\n/)
    .map((l) => l.replace(MAPS_RE, "").trim())
    .filter((l) => l && !/^[\d★☆·.,\s]+$/.test(l));
  let name = lines[0] || "";
  const rawAddr = lines.slice(1).find((l) => /[市縣區鄉鎮路街巷段號]/.test(l)) || "";
  const addr = rawAddr
    .replace(/^\d{3,6}\s*/, "")
    .replace(/^台灣|^臺灣/, "")
    .trim();
  if (!name) {
    try {
      const u = new URL(m[0]);
      name =
        u.searchParams.get("q") ||
        u.searchParams.get("name") ||
        u.searchParams.get("address") ||
        u.searchParams.get("ll") ||
        "";
    } catch (e) {}
  }
  if (!name) {
    const pm = m[0].match(/\/maps\/place\/([^/@?]+)/i),
      cm = m[0].match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (pm) {
      try {
        name = decodeURIComponent(pm[1].replace(/\+/g, " "));
      } catch (e) {}
    } else if (cm) {
      name = `${cm[1]},${cm[2]}`;
    }
  }
  return { url: m[0], name: name.slice(0, 60), addr: addr.slice(0, 60) };
}
// 「貼上地圖」：讀剪貼簿裡的地圖連結（iPhone 會先跳一個「貼上」讓人按）；沒有就說怎麼做
async function readMapClip() {
  let raw = "";
  try {
    raw = await navigator.clipboard.readText();
  } catch (e) {
    toast("沒辦法讀剪貼簿：長按輸入框，選「貼上」也可以", 3500);
    return null;
  }
  const r = mapFromShare(raw);
  if (!r) toast("剪貼簿裡沒有地圖連結：在地圖按「分享」→「複製連結」再回來", 3500);
  return r;
}
const CAN_PASTE = !!navigator.clipboard?.readText;
const PASTE_MAP_IC =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 5h2a2 2 0 0 1 2 2v2"/><path d="M9 3m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"/><path d="M17 21.5l-2.8 -2.8a3.5 3.5 0 1 1 5.6 0z"/></svg>';
// 把拆好的地圖結果（店名／分店地址＋連結）填入「做什麼／店名／連結」三個欄位
function fillMapShare(r, xIn, plIn, urlIn) {
  if (!r) return false;
  if (urlIn) urlIn.value = r.url;
  if (r.name) {
    const shortChain = r.name.length <= 8 && !/[店館廠站區市縣村里路街]|\s/.test(r.name);
    const fullPl = r.addr && shortChain && !r.addr.includes(r.name) ? `${r.name} ${r.addr}`.slice(0, 80) : r.name;
    if (plIn && (!plIn.value.trim() || MAPS_RE.test(plIn.value))) plIn.value = fullPl;
    if (xIn && (!xIn.value.trim() || MAPS_RE.test(xIn.value))) xIn.value = r.name;
    toast(`已自動填好「${fullPl}」和地圖連結`, 2400);
  } else {
    toast("連結貼好了！補一下店名就能算路線", 3200);
    (plIn || xIn)?.focus({ preventScroll: true });
  }
  haptic(10);
  return true;
}
function applyMapShare(raw, xIn, plIn, urlIn) {
  return fillMapShare(mapFromShare(raw), xIn, plIn, urlIn);
}
// 隨便貼進「做什麼／店名／地圖連結」哪一格，只要含有地圖連結就自動拆開填好
function bindSmartPaste(form) {
  const xIn = form.querySelector("[name=x]"),
    plIn = form.querySelector("[name=place]"),
    urlIn = form.querySelector("[name=url]");
  [xIn, plIn, urlIn].filter(Boolean).forEach((el) =>
    el.addEventListener("paste", (ev) => {
      const raw = ev.clipboardData?.getData("text");
      if (raw && MAPS_RE.test(raw) && applyMapShare(raw, xIn, plIn, urlIn)) ev.preventDefault();
    }),
  );
}
// 找出這趟約會的主要交通方式（略過未填的段；若有多種取出現最多次的，平手取先選的那種）
function mainModeOf(stops) {
  const counts = new Map();
  (stops || []).forEach((st) => {
    if (GO[st.go]) counts.set(st.go, (counts.get(st.go) || 0) + 1);
  });
  let best = "",
    max = 0;
  counts.forEach((n, k) => {
    if (n > max) {
      max = n;
      best = k;
    }
  });
  return best;
}
function routeOf(stops) {
  const ss = (stops || []).filter(whereOf).slice(0, 10),
    ps = ss.map(whereOf);
  if (ps.length < 2) return "";
  const u = new URLSearchParams({ api: "1", origin: ps[0], destination: ps[ps.length - 1] });
  if (ps.length > 2) u.set("waypoints", ps.slice(1, -1).join("|"));
  // Google 地圖網址只支援標準 4 種交通方式，且多站（帶 waypoints）不支援 transit（會空白跑不出來）
  const mode = mainModeOf(ss);
  if (mode && !(mode === "transit" && ps.length > 2)) u.set("travelmode", GO[mode][1]);
  return "https://www.google.com/maps/dir/?" + u.toString();
}
// 交通方式：每一站記「從上一站怎麼去」（st.go）
// 注意：Google 地圖 URL（api=1）官方僅支援 driving／walking／bicycling／transit，傳 two-wheeler 在手機 App 常解析失敗空白，故機車帶 driving 確保一定打得開
const GO = {
  moto: [
    "機車",
    "driving",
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
// 導航到這一站：給 from 就是「從上一站到這一站」的路線；不給就是從手機現在的位置出發
// 若這一站沒填交通方式（例如第一站），沿用 fallbackMode；大眾運輸不加 dir_action=navigate（Google 地圖不支援）
function navTo(st, from, fallbackMode) {
  const to = whereOf(st),
    link = mapLinkOf(st);
  if (from && (!whereOf(from) || !to)) return ""; // 任一站沒填店名就不產生「上一站→這一站」路線，避免 Google 地圖卡死
  if (!to) return link || ""; // 只貼了地圖連結：打開那個地點，再按 Google 地圖的「路線」
  const u = new URLSearchParams({ api: "1", destination: to }),
    mode = GO[st.go] ? st.go : GO[fallbackMode] ? fallbackMode : "";
  if (from && whereOf(from)) u.set("origin", whereOf(from));
  if (mode) u.set("travelmode", GO[mode][1]);
  if (!from && mode !== "transit") u.set("dir_action", "navigate");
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
const legHtml = (st, prev, edit, stopsLen = 0) => {
  const lab = legLabel(st),
    nav = navTo(st, prev),
    open = openLeg === st.id;
  if (!edit) {
    if (!lab) return "";
    return nav
      ? `<span class="tl-leg ro"><a class="leg-ro-link" href="${esc(nav)}" target="_blank" rel="noopener noreferrer" aria-label="開啟這一段 Google 地圖路線">${lab}${NAV_IC}</a></span>`
      : `<span class="tl-leg ro">${lab}</span>`;
  }
  return (
    `<span class="tl-leg"><button type="button" class="leg-btn${lab ? " on" : ""}" data-leg aria-expanded="${open}" aria-label="從上一站怎麼去${lab ? "：" + esc(GO[st.go]?.[0] || "") + " " + esc(+st.goMin > 0 ? minText(+st.goMin) : "") : ""}">` +
    `<span class="leg-lbl">${lab || "＋ 怎麼去"}</span><span class="leg-close">${ico("chevU")}收起</span></button>` +
    (nav
      ? `<a class="leg-nav" href="${esc(nav)}" target="_blank" rel="noopener noreferrer" aria-label="從上一站到這一站的路線">${NAV_IC}路線</a>`
      : `<button type="button" class="leg-nav need-pl" data-needpl aria-label="請先填上兩站地點才能看路線">${NAV_IC}先填地點</button>`) +
    `<span class="leg-pick"${open ? "" : " hidden"}>` +
    `<span class="leg-row">${Object.keys(GO)
      .map(
        (k) => `<button type="button" data-gomode="${k}" aria-pressed="${st.go === k}">${goIco(k)}${GO[k][0]}</button>`,
      )
      .join("")}</span>` +
    `<span class="leg-sub">路上要多久（可不填）</span>` +
    `<span class="leg-row leg-qmins" role="group" aria-label="快速選路上要多久">${QUICK_GO_MINS.map(
      ([m, t]) =>
        `<button type="button" class="chip" data-qgomin="${m}" aria-pressed="${+st.goMin === m}">${t}</button>`,
    ).join("")}</span>` +
    `<span class="leg-row">${durHtml("goMin", st.goMin, "路上要多久")}</span>` +
    (st.go && stopsLen >= 3
      ? `<span class="leg-row"><button type="button" class="leg-apply-all" data-goall="${esc(st.go)}">${goIco(st.go)}整趟都用${GO[st.go][0]}</button></span>`
      : "") +
    (st.go === "moto"
      ? '<span class="leg-hint">Google 地圖網址不支援直接切機車，打開後點一下機車圖示即可</span>'
      : "") +
    `</span></span>`
  );
};
// 約會當天：下一站（第一個還沒按「到了」的）、倒數、再下一站預告、延後 15 分、導航過去、到了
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
  const nxIdx = stops.findIndex((st) => !st.ok);
  if (nxIdx < 0)
    return `<div class="dc-now all">${ico("check")}<b>行程都走完了！</b><span>回家後記得按「變成回憶」</span></div>`;
  const nx = stops[nxIdx],
    tms = stopTimes(stops),
    nxTime = tms[nxIdx]?.t || nx.t || "",
    afterIdx = stops.findIndex((st, idx) => idx > nxIdx && !st.ok),
    after = afterIdx >= 0 ? stops[afterIdx] : null,
    legTxt = nxIdx > 0 ? legLabel(nx) : "",
    hasTimed = stops.some((st) => /^\d\d:\d\d$/.test(st.t || "")),
    nav = navTo(nx, null, mainModeOf(stops));
  return (
    `<div class="dc-now"><span class="dn-k">${nxIdx ? `下一站 · 第 ${nxIdx + 1}／${stops.length} 站` : "第一站"}${legTxt ? ` · ${legTxt}` : ""}</span>` +
    `<b class="dn-x">${GO[nx.go] ? goIco(nx.go) : ""}${esc(stopName(nx))}</b>` +
    noteHtml(nx, "dn-note") +
    (nxTime ? `<span class="dn-cd" data-cd="${esc(nxTime)}">${esc(cdText(nxTime))}</span>` : "") +
    (after
      ? `<span class="dn-next">接著去：${esc(stopName(after))}${tms[afterIdx]?.t ? `（${tms[afterIdx].est ? "約 " : ""}${esc(tms[afterIdx].t)}）` : ""}</span>`
      : "") +
    `<span class="dn-acts">${nav ? `<a class="btn small" href="${esc(nav)}" target="_blank" rel="noopener noreferrer">${NAV_IC}導航過去</a>` : ""}` +
    `<button type="button" class="btn ghost small" data-arrive="${esc(nx.id)}" data-did="${esc(d.id)}">${ico("check")}到了</button>` +
    (hasTimed
      ? `<button type="button" class="btn ghost small" data-shiftnow="15" data-did="${esc(d.id)}">延後 15 分</button>`
      : "") +
    `</span></div>`
  );
}
// 倒數每 30 秒更新一次（只改那幾個字，不重畫）
setInterval(() => {
  document.querySelectorAll("[data-cd]").forEach((el) => {
    const t = cdText(el.dataset.cd);
    if (el.textContent !== t) el.textContent = t;
  });
}, 30000);
// 「到了」：再按一次取消（按錯的時候）；現場小遲到可一鍵延後 15 分；點交通選單外面時自動收起來
document.addEventListener("click", (ev) => {
  if (openLeg && !ev.target.closest(".tl-leg")) {
    openLeg = null;
    document.querySelectorAll("#dateList .leg-pick").forEach((p) => (p.hidden = true));
    document.querySelectorAll("#dateList [data-leg]").forEach((x) => x.setAttribute("aria-expanded", "false"));
  }
  const sh = ev.target.closest("[data-shiftnow]");
  if (sh) {
    const d = store.dates.find((x) => x.id === sh.dataset.did);
    if (d) shiftDateStops(d, +sh.dataset.shiftnow);
    return;
  }
  const rp = ev.target.closest("[data-routepop]");
  if (rp) {
    openRoutePop(rp.dataset.routepop);
    return;
  }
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
// 共用「剛從地圖回來」貼上提示條（加站表單與編輯站點共用）
function mapBackBarHtml(shown, pasteAttr) {
  return (
    `<div class="sa-mapback"${shown ? "" : " hidden"}>` +
    (CAN_PASTE
      ? `<span>找到地方了嗎？</span><button type="button" class="btn small stop-paste" ${pasteAttr}>${PASTE_MAP_IC}貼上剛找的地點</button><button type="button" class="btn ghost small" data-dmbackx>不用</button>`
      : `<span>複製地圖連結後，長按輸入框點「貼上」就好</span><button type="button" class="btn ghost small" data-dmbackx>知道了</button>`) +
    `</div>`
  );
}
// 切回網頁時如果剛才「去地圖找」，在對應的表單或編輯列亮出貼上提示（不重畫畫面免得吃掉打字）
function revealDateMapBack() {
  const mb = dateMapBack();
  if (!mb) return;
  const card = document.querySelector(`.date-card[data-did="${CSS.escape(mb.did)}"]`);
  if (!card) return;
  const bar = mb.sid
    ? card.querySelector(`li[data-sid="${CSS.escape(mb.sid)}"] .stop-editor .sa-mapback`)
    : openAdd === mb.did
      ? card.querySelector(".stop-add .sa-mapback")
      : null;
  if (bar) bar.hidden = false;
}
document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && revealDateMapBack());
window.addEventListener("focus", revealDateMapBack);
// 長按地圖📍、路線、或行程列時不要跳出瀏覽器的「儲存／下載連結」選單
document.addEventListener("contextmenu", (ev) => {
  if (ev.target.closest(".date-card a, .date-today a, .cal-date a, .tl-hit, .tl-grip")) ev.preventDefault();
});
// 顯示的時候把地圖連結藏起來（用 📍 按鈕開），只留店名
const ROUTE_IC =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/><path d="M19 7a2 2 0 1 0 0 -4a2 2 0 0 0 0 4z"/><path d="M11 19h5.5a3.5 3.5 0 0 0 0 -7h-8a3.5 3.5 0 0 1 0 -7h4.5"/></svg>';
const stopName = (st) => (MAPS_RE.test(String(st.text || "")) ? placeOf(st) || "地圖上的地點" : String(st.text || ""));
const mapBtn = (st) =>
  mapOf(st)
    ? `<a class="stop-map" href="${esc(mapOf(st))}" target="_blank" rel="noopener noreferrer" aria-label="在 Google 地圖打開「${esc(stopName(st))}」"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z"/></svg></a>`
    : "";
function routeMeta(stops) {
  const all = stops || [],
    ss = all.filter(whereOf),
    modes = new Set(
      all
        .slice(1)
        .map((x) => x.go)
        .filter((k) => GO[k]),
    ),
    isMultiTransit = ss.length > 2 && mainModeOf(ss) === "transit",
    isMixed = ss.length >= 2 && modes.size > 1,
    isLong = ss.length > 10;
  return {
    total: all.length,
    mapped: ss.length,
    missing: Math.max(0, all.length - ss.length),
    url: routeOf(all),
    isMultiTransit,
    isMixed,
    isLong,
    useSegPop: isMultiTransit || isMixed || isLong,
  };
}
function routeBtn(d, readonly = false) {
  const rm = routeMeta(d.stops);
  if (rm.total < 2) return "";
  if (rm.mapped < 2)
    return readonly
      ? ""
      : `<button type="button" class="btn ghost small route-need" data-fixroute>${ROUTE_IC}補地點看路線 (${rm.mapped}/${rm.total})</button>`;
  const progress = rm.missing ? ` (${rm.mapped}/${rm.total})` : "";
  const main = rm.useSegPop
    ? `<button type="button" class="btn ghost small" data-routepop="${esc(d.id)}">${ROUTE_IC}分段路線${progress}</button>`
    : `<a class="btn ghost small" href="${esc(rm.url)}" target="_blank" rel="noopener noreferrer">${ROUTE_IC}路線${progress}</a>`;
  const segBtn =
    !readonly && !rm.useSegPop && rm.mapped >= 3
      ? `<button type="button" class="btn ghost small" data-routepop="${esc(d.id)}">分段看</button>`
      : "";
  const missBtn =
    !readonly && rm.missing
      ? `<button type="button" class="btn ghost small route-miss" data-fixroute>補 ${rm.missing} 站地點</button>`
      : "";
  return main + segBtn + missBtn;
}
let routePopId = "";
// 更新某一站的路上時間（編輯時間軸與分段路線彈窗共用）
function updateStopGoMin(d, sid, min, keepLegOpen) {
  if (!d) return;
  openLeg = keepLegOpen ? sid : null;
  mutateStops(d, (cur) =>
    cur.map((x) => {
      if (x.id !== sid) return x;
      const y = { ...x };
      if (min) y.goMin = min;
      else delete y.goMin;
      return y;
    }),
  );
}
function renderRoutePop() {
  const d = store.dates.find((x) => x.id === routePopId),
    body = $("routePopBody"),
    foot = $("routePopFoot"),
    sub = $("routePopSub");
  if (!d || !body || !foot) return;
  const stops = d.stops || [],
    rm = routeMeta(stops),
    fallbackMode = mainModeOf(stops);
  $("routePopT").textContent =
    `${d.title || "約會"} · ${rm.isMultiTransit ? "分段大眾運輸" : rm.isMixed ? "分段混合交通" : "分段路線"}`;
  if (sub)
    sub.textContent = rm.isMixed
      ? "這趟混搭了不同交通工具，一段一段照各自選的交通開導航最準："
      : rm.isLong
        ? "Google 地圖單條路線最多放 10 站，超過可以拆段點開看："
        : "Google 地圖一次只能查兩站之間的公車／捷運，一段一段點開看轉乘最準，查完順手點一下記下分鐘數：";
  if (stops.length < 2) {
    body.innerHTML = '<p class="sub">至少要有兩站才能看分段路線。</p>';
    foot.innerHTML = `<button type="button" class="btn small" data-popclose>關閉</button>`;
    return;
  }
  const segs = [];
  for (let i = 1; i < stops.length; i++) {
    const prev = stops[i - 1],
      cur = stops[i],
      segMode = GO[cur.go] ? cur.go : fallbackMode,
      nav = navTo(cur, prev, segMode),
      missSid = !whereOf(prev) ? prev.id : !whereOf(cur) ? cur.id : "";
    segs.push(
      `<div class="rp-item"><div class="rp-head"><div class="rp-names"><span>第 ${i} → ${i + 1} 站${GO[segMode] ? ` · ${goIco(segMode)}${GO[segMode][0]}` : ""}</span><b>${esc(stopName(prev))} → ${esc(stopName(cur))}</b></div>` +
        (nav
          ? `<a class="btn small" href="${esc(nav)}" target="_blank" rel="noopener noreferrer">${NAV_IC}${segMode === "transit" ? "看轉乘" : "開路線"}</a>`
          : `<button type="button" class="btn ghost small" data-rpfix="${esc(missSid)}">補地點</button>`) +
        `</div><div class="rp-mins"><span>車程：</span>${[10, 20, 30, 45, 60]
          .map(
            (m) =>
              `<button type="button" class="chip" data-rpmin="${m}" data-rpsid="${esc(cur.id)}" aria-pressed="${+cur.goMin === m}">${esc(minText(m))}</button>`,
          )
          .join("")}</div></div>`,
    );
  }
  body.innerHTML = segs.join("");
  const allLabel = rm.isLong
    ? "全覽路線（前 10 站）"
    : rm.isMultiTransit || rm.isMixed
      ? "全覽路線（僅供看方向）"
      : "一次看整條路線";
  foot.innerHTML =
    (rm.url
      ? `<a class="btn ghost small" href="${esc(rm.url)}" target="_blank" rel="noopener noreferrer">${ROUTE_IC}${allLabel}</a>`
      : "<span></span>") + `<button type="button" class="btn small" data-popclose>完成</button>`;
  body.querySelectorAll("[data-rpmin]").forEach(
    (b) =>
      (b.onclick = () => {
        const st = (d.stops || []).find((x) => x.id === b.dataset.rpsid);
        if (!st) return;
        const m = +b.dataset.rpmin;
        haptic(8);
        updateStopGoMin(d, st.id, +st.goMin === m ? 0 : m, false);
      }),
  );
  body.querySelectorAll("[data-rpfix]").forEach(
    (b) =>
      (b.onclick = () => {
        const sid = b.dataset.rpfix;
        closePop("routePop");
        setView("wishes");
        setTimeout(() => {
          const card = document.querySelector(`.date-card[data-did="${CSS.escape(d.id)}"]`),
            li = card?.querySelector(`li[data-sid="${CSS.escape(sid)}"]`),
            st = (d.stops || []).find((x) => x.id === sid);
          if (!li || !st) return;
          li.classList.add("open");
          li.querySelector("[data-open]")?.setAttribute("aria-expanded", "true");
          openStop = sid;
          openStopEditor(li, d, st, true);
          li.scrollIntoView({ behavior: "smooth", block: "center" });
          toast("填上店名或貼 Google 地圖連結，這段轉乘就看得到了", 3200);
        }, 280);
      }),
  );
}
function openRoutePop(did) {
  routePopId = did;
  renderRoutePop();
  openPop("routePop");
}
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
  flashEl(document.querySelector(`.date-card[data-did="${CSS.escape(id)}"]`), "start");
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
// 整場約會所有已填時間的站一起順延或提前幾分鐘（並附「復原」鈕）
function shiftDateStops(d, mins, silent) {
  if (!d || !mins) return;
  mutateStops(d, (cur) =>
    cur.map((st) => {
      if (!/^\d\d:\d\d$/.test(st.t || "")) return st;
      const next = Math.max(0, Math.min(23 * 60 + 59, toMin(st.t) + mins));
      return { ...st, t: fromMin(next) };
    }),
  );
  haptic(12);
  if (silent) toast("已改回原本的時間");
  else
    toast(mins > 0 ? `整天行程都延後 ${mins} 分鐘了` : `整天行程都提前 ${-mins} 分鐘了`, 5000, {
      label: "復原",
      icon: "undo",
      fn: () => shiftDateStops(d, -mins, true),
    });
}
// 每一站要顯示的時間＋撞車提醒：
// 1. 有填時間就檢查是否早於上一站（back）或低於「上一站結束＋路上多久」（tight）
// 2. 沒填但上一站有時間＋待多久 → 推算預計幾點（est: true）
function stopTimes(stops) {
  let nextEst = null,
    prevStart = null,
    prevEnd = null;
  return (stops || []).map((st, i) => {
    const travel = i && +st.goMin > 0 ? +st.goMin : 0;
    let r;
    if (st.t && /^\d\d:\d\d$/.test(st.t)) {
      const cur = toMin(st.t);
      let warn = null;
      if (i && prevStart != null && cur < prevStart) warn = { kind: "back", gapMin: prevStart - cur };
      else if (i && prevEnd != null && cur < prevEnd + travel) warn = { kind: "tight", gapMin: prevEnd + travel - cur };
      r = { t: st.t, est: false, warn };
      prevStart = cur;
    } else if (nextEst != null) {
      const estStart = Math.min(23 * 60 + 59, nextEst + travel);
      r = { t: fromMin(estStart), est: true, warn: null };
      prevStart = estStart;
    } else {
      r = { t: "", est: false, warn: null };
      prevStart = null;
    }
    prevEnd = prevStart != null ? prevStart + (+st.stay > 0 ? +st.stay : 0) : null;
    nextEst = r.t && +st.stay > 0 ? Math.min(23 * 60 + 59, toMin(r.t) + +st.stay) : null;
    return r;
  });
}
// 整趟有填「路上要多久」加總起來的移動總時間
function dateTravelSummary(stops) {
  let total = 0;
  (stops || []).forEach((st, i) => {
    if (i && +st.goMin > 0) total += +st.goMin;
  });
  return total > 0 ? `移動 ${minText(total)}` : "";
}
// 從撞車那一站開始，把後面早於「上一站結束＋路上多久」的站順著往後推（可復原）
function reflowStopsFrom(d, startSid) {
  const before = (d.stops || []).map((x) => ({ ...x }));
  if (!before.length) return;
  const idx = Math.max(
    0,
    before.findIndex((x) => x.id === startSid),
  );
  const tms = stopTimes(before);
  let prevEnd = idx > 0 && tms[idx - 1].t ? toMin(tms[idx - 1].t) + (+before[idx - 1].stay || 0) : null;
  let changed = false;
  const next = before.map((st, i) => {
    if (i < idx) return st;
    const travel = i && +st.goMin > 0 ? +st.goMin : 0;
    let curStart = null;
    if (st.t && /^\d\d:\d\d$/.test(st.t)) {
      const cur = toMin(st.t);
      const want = prevEnd != null ? Math.min(23 * 60 + 59, Math.max(cur, prevEnd + travel)) : cur;
      if (want !== cur) changed = true;
      curStart = want;
      st = want !== cur ? { ...st, t: fromMin(want) } : st;
    } else if (prevEnd != null && +before[i - 1]?.stay > 0) {
      curStart = Math.min(23 * 60 + 59, prevEnd + travel);
    }
    prevEnd = curStart != null ? curStart + (+st.stay || 0) : null;
    return st;
  });
  if (!changed) return;
  mutateStops(d, () => next);
  haptic(12);
  toast("已經順著往後推好時間了", 5000, {
    label: "復原",
    icon: "undo",
    fn: () => {
      mutateStops(d, () => before);
      toast("已恢復原本的時間");
    },
  });
}
// 反轉整場約會的站點順序（原本幾點去照順序留著，並把原本兩站之間的交通對調配對好）
function reverseDateStops(d) {
  const cur = (d.stops || []).map((x) => ({ ...x })),
    n = cur.length;
  if (n < 2) return;
  const times = cur.map((x) => x.t || "");
  const rev = cur
    .slice()
    .reverse()
    .map((st, i) => {
      const y = { ...st };
      if (times[i]) y.t = times[i];
      else delete y.t;
      if (i === 0) {
        delete y.go;
        delete y.goMin;
      } else {
        const legSrc = cur[n - i];
        if (legSrc?.go) y.go = legSrc.go;
        else delete y.go;
        if (+legSrc?.goMin > 0) y.goMin = legSrc.goMin;
        else delete y.goMin;
      }
      return y;
    });
  mutateStops(d, () => rev);
  haptic(12);
  toast("順序反轉好了", 5000, {
    label: "復原",
    icon: "undo",
    fn: () => {
      mutateStops(d, () => cur);
      toast("已恢復原本的順序");
    },
  });
}
// 整個約會幾點到幾點：第一站的時間～最後一站時間（最後一站有填待多久就加上待多久）
function dateSpan(stops) {
  const tm = stopTimes(stops),
    first = tm.find((x) => x.t),
    lastSt = (stops || [])[tm.length - 1],
    last = tm[tm.length - 1];
  if (!first || !last?.t) return "";
  if (+lastSt.stay > 0) return `${first.t}–${fromMin(toMin(last.t) + +lastSt.stay)}`;
  return last.t !== first.t ? `${first.t}–${last.t}` : "";
}
// 一站的備註（「編輯」裡寫的：訂位、要帶什麼、預算…），可以多行，網址可以點
const STOP_NOTE_MAX = 500;
const noteHtml = (st, cls) => (st.note ? `<span class="${cls}">${escLink(String(st.note))}</span>` : "");
// tm：stopTimes() 算出來的這一站時間（推出來的會淡一點，前面加「約」給讀螢幕的人）
const stopPlaceHtml = (st) => {
  if (!st.place) return "";
  const p = whereOf(st);
  if (!p || p === stopName(st)) return "";
  return `<span class="stop-place">${ico("pin")}${esc(p)}</span>`;
};
const stopWarnHtml = (st, tm, edit) => {
  if (!edit || !tm?.warn) return "";
  const msg = tm.warn.kind === "back" ? "時間比上一站早" : `行程太趕，少 ${minText(tm.warn.gapMin)}`;
  return `<span class="stop-warn">${ico("alert")}<span>${msg}</span><button type="button" class="stop-fix-t" data-reflow="${esc(st.id)}">順著往後推</button></span>`;
};
const stopRow = (st, inner = "", leg = "", tm = { t: st.t || "", est: false }, edit = false) =>
  `${leg}<span class="tl-t${tm.est ? " est" : ""}"${tm.est ? ` aria-label="預計 ${esc(tm.t)}"` : ""}>${esc(tm.t)}</span>` +
  `<span class="stop-x">${escLink(stopName(st))}` +
  stopPlaceHtml(st) +
  (+st.stay > 0 ? `<span class="stop-stay">${ico("hourglass")}待 ${minText(+st.stay)}</span>` : "") +
  `${noteHtml(st, "stop-note")}${stopWarnHtml(st, tm, edit)}</span>${mapBtn(st)}${inner}`;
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
let openAdd = null; // 哪一張約會卡正在展開「加一站」
let openAddAfter = null; // 若要插在某一站後面，記那一站的 id
let datesSig = "",
  datesDoneOpen = false;
function stopAddFormHtml(d, stops, availWishes, afterStop) {
  const title = afterStop
    ? `插在「${esc(stopName(afterStop).slice(0, 14))}」後面`
    : stops.length
      ? "加一站"
      : "加第一站";
  const mb = dateMapBack();
  const mapBack = mb?.did === d.id && !mb?.sid;
  return (
    `<form class="stop-add" data-did="${esc(d.id)}" autocomplete="off">` +
    mapBackBarHtml(mapBack, "data-pastemapback") +
    `<div class="sa-top"><span>${title}</span><span class="sa-quick">` +
    `${CAN_PASTE ? `<button type="button" class="btn ghost small stop-paste" data-pastemap aria-label="貼上 Google 地圖連結">${PASTE_MAP_IC}貼上地圖</button>` : ""}` +
    `<a class="btn ghost small" href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer" data-findmap>${ico("pin")}去地圖找</a></span></div>` +
    `<input name="x" maxlength="120" autocomplete="off" placeholder="做什麼（例：吃鬆餅、看電影）" aria-label="做什麼">` +
    `<input name="place" maxlength="100" autocomplete="off" placeholder="店名／地址（算路線用，可不填）" aria-label="店名或地址（選填）">` +
    `<input name="url" maxlength="300" inputmode="url" autocomplete="off" placeholder="Google 地圖連結（貼上會自動拆開）" aria-label="Google 地圖連結（選填）">` +
    `<div class="sa-times" role="group" aria-label="快速選時間">${QUICK_TIMES.map((t) => `<button type="button" class="chip" data-qt="${t}" aria-pressed="false">${t}</button>`).join("")}</div>` +
    `<div class="sa-bar"><label class="stop-t pick empty-t"><span>＋時間</span><input type="time" name="t" aria-label="時間（可不填）"></label>` +
    (availWishes.length
      ? `<button type="button" class="btn ghost small" data-pickwish aria-expanded="false">${ico("sparkles")}從願望挑</button>`
      : "") +
    `<button type="button" class="btn ghost small" data-addclose>收起</button>` +
    `<button class="btn small" type="submit">加入</button></div>` +
    (availWishes.length
      ? `<div class="sa-wishes" hidden>${availWishes
          .map(
            (w) =>
              `<button type="button" class="chip" data-addwish="${esc(w.id)}">${esc(String(w.text || "").slice(0, 26))}</button>`,
          )
          .join("")}</div>`
      : "") +
    `</form>`
  );
}
// 畫一張還沒變成回憶的約會卡片
function dateCardHtml(d, tk) {
  const stops = d.stops || [],
    late = d.date < tk,
    tms = stopTimes(stops),
    span = dateSpan(stops),
    travelSum = dateTravelSummary(stops),
    addOpen = openAdd === d.id,
    insStop = addOpen && openAddAfter ? stops.find((x) => x.id === openAddAfter) || null : null,
    availWishes = addOpen
      ? store.wishes.filter((w) => !w.done && !stops.some((st) => st.wish === w.id)).slice(0, 12)
      : [];
  return (
    `<article class="date-card${d.date === tk ? " is-today" : ""}" data-did="${esc(d.id)}">` +
    `<header class="dc-head">${dayBlock(d.date, `<input type="date" data-ddate value="${esc(d.date)}" aria-label="改約會日期">`)}` +
    `<div class="dc-title"><b>${esc(d.title || "約會")}</b><span class="date-when${late ? " late" : ""}">${dateWhen(d.date)}` +
    `${stops.length ? ` · ${stops.length} 站` : ""}${span ? ` · ${span}` : ""}${travelSum ? ` · ${travelSum}` : ""}</span></div>` +
    `<button type="button" class="dc-more" data-more aria-label="更多" aria-expanded="false"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M19 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/></svg></button></header>` +
    `<div class="dc-menu" hidden><span class="sub">${esc(d.by || "")} 開的</span>` +
    (stops.length >= 2
      ? `<button class="btn ghost small" type="button" data-revstops>${ico("refresh")}反轉順序</button>`
      : "") +
    `<button class="btn ghost small" type="button" data-dtitle="${esc(d.id)}">改名稱</button><button class="btn ghost del" type="button" data-id="${esc(d.id)}">刪除這個約會</button>` +
    (stops.some((st) => /^\d\d:\d\d$/.test(st.t || ""))
      ? `<span class="dc-shift"><small>整組時間</small>` +
        `<button class="btn ghost small" type="button" data-shift="-15">-15分</button>` +
        `<button class="btn ghost small" type="button" data-shift="15">+15分</button>` +
        `<button class="btn ghost small" type="button" data-shift="30">+30分</button></span>`
      : "") +
    `</div>` +
    (d.date === tk ? nowBanner(d) : "") +
    (stops.length
      ? `<ol class="stops tl edit${tms.some((x) => x.t) ? "" : " no-t"}">${stops
          .map((st, i) => {
            const pl = whereOf(st),
              curNav = navTo(st, null, mainModeOf(stops));
            return (
              `<li data-sid="${esc(st.id)}" class="${[openStop === st.id ? "open" : "", i ? "has-leg" : "", st.ok ? "ok" : ""].join(" ").trim()}">` +
              `<button type="button" class="tl-hit" data-open aria-expanded="${openStop === st.id}" aria-label="編輯「${esc(stopName(st))}」"></button>` +
              stopRow(
                st,
                `<button type="button" class="tl-grip" aria-label="按住拖曳排序：${esc(stopName(st))}">${ico("grip")}</button>` +
                  `<div class="tl-edit"><label class="stop-t pick${st.t ? "" : " empty-t"}">${st.t ? "改時間" : "＋時間"}` +
                  `<input type="time" value="${esc(st.t || "")}" aria-label="第 ${i + 1} 站的時間"></label>` +
                  (curNav
                    ? `<a class="btn ghost small" href="${esc(curNav)}" target="_blank" rel="noopener noreferrer" data-navhere>${NAV_IC}導航過去</a>`
                    : "") +
                  `<button type="button" class="btn ghost small" data-sedit>${ico("pencil")}編輯</button>` +
                  `<button type="button" class="btn ghost small" data-insafter>${ico("plus")}後面插一站</button>` +
                  (pl
                    ? `<button type="button" class="btn ghost small" data-nearby aria-expanded="false">${ico("pin")}找附近</button>` +
                      `<button type="button" class="btn ghost small" data-copypl>${ico("copy")}複製店名</button>`
                    : "") +
                  (d.date === tk
                    ? `<button type="button" class="btn ghost small" data-arrive="${esc(st.id)}" data-did="${esc(d.id)}">${st.ok ? "還沒到" : "到了"}</button>`
                    : "") +
                  `<button type="button" class="btn ghost small" data-rm>刪除</button>` +
                  (pl
                    ? `<div class="tl-nearby" hidden><span>附近：</span>${NEARBY_OPTS.map(
                        ([q, lab]) =>
                          `<a class="chip" href="https://www.google.com/maps/search/?api=1&query=${esc(encodeURIComponent(pl + " 附近 " + q))}" target="_blank" rel="noopener noreferrer">${lab}</a>`,
                      ).join("")}</div>`
                    : "") +
                  `</div>`,
                i ? legHtml(st, stops[i - 1], true, stops.length) : "",
                tms[i],
                true,
              ) +
              `</li>` +
              (insStop?.id === st.id
                ? `<li class="tl-ins">${stopAddFormHtml(d, stops, availWishes, insStop)}</li>`
                : "")
            );
          })
          .join("")}</ol>`
      : `<p class="dc-empty">還沒有行程，點「＋ 加第一站」開始排吧。</p>`) +
    (addOpen && !insStop
      ? stopAddFormHtml(d, stops, availWishes, null)
      : !insStop
        ? `<button type="button" class="btn ghost stop-add-open" data-addopen aria-expanded="false">${ico("plus")}${stops.length ? "加一站" : "加第一站"}</button>`
        : "") +
    `<div class="date-foot">${routeBtn(d)}${stops.length ? `<button type="button" class="btn ghost small" data-copydate>${ico("copy")}複製行程</button>` : ""}<button type="button" class="btn ghost small" data-addcal>${ico("calendar")}加到行事曆</button>` +
    `${d.date <= tk ? `<button type="button" class="btn small" data-memo>${ico("heart")}變成回憶</button>` : ""}</div>` +
    `</article>`
  );
}
// 展開「改約會名稱」行內輸入框
function openDateTitleEdit(card, d) {
  const menu = card.querySelector(".dc-menu");
  if (menu) menu.hidden = true;
  if (card.querySelector(".dc-title-edit")) return;
  openInlineEdit({
    cls: "inline-edit dc-title-edit",
    max: 40,
    placeholder: "約會名稱",
    label: "修改約會名稱",
    value: d.title,
    allowEmpty: true,
    mount: (f) => card.querySelector(".dc-head").after(f),
    onCancel: (f) => f.remove(),
    onSave: (title, f) => {
      f.remove();
      if (title !== String(d.title || "")) updDoc("dates", d.id, { title });
    },
  });
}
// 展開單一行程站的編輯表單（做什麼、店名／地址、地圖連結、待多久、備註）；focusPlace=true 時直接聚焦店名欄
function openStopEditor(li, d, st, focusPlace) {
  const existing = li.querySelector(".stop-editor");
  if (existing) {
    if (focusPlace && existing.elements.place) existing.elements.place.focus();
    return;
  }
  const sid = st.id,
    mb = dateMapBack(),
    mbShown = mb?.did === d.id && mb?.sid === sid,
    f = document.createElement("form");
  f.className = "stop-editor";
  f.setAttribute("autocomplete", "off");
  f.innerHTML =
    mapBackBarHtml(mbShown, "data-sepasteback") +
    `<label>做什麼<input name="x" maxlength="120" autocomplete="off" placeholder="例：吃鬆餅、看電影（不填會用店名）"></label>` +
    `<label>店名／地址（算路線用，留空則不導航）<input name="place" maxlength="100" autocomplete="off" placeholder="例：Woosa 鬆餅屋 台北松菸店"></label>` +
    `<label>地圖連結（選填，點 📍 直接開）<span class="se-place"><input name="url" maxlength="300" inputmode="url" autocomplete="off" placeholder="貼上 Google 或 Apple 地圖連結">${CAN_PASTE ? `<button type="button" class="btn ghost small" data-sepaste>${PASTE_MAP_IC}貼上</button>` : ""}<a class="btn ghost small" href="${esc(findMapUrl(whereOf(st), placeOf(st) || st.text))}" target="_blank" rel="noopener noreferrer" data-sefind>${ico("pin")}去地圖找</a></span></label>` +
    `<div class="se-dur"><span>待多久</span>${durHtml("stay", st.stay, "待多久")}` +
    `<div class="se-stays" role="group" aria-label="快速選待多久">${QUICK_STAYS.map(([m, lab]) => `<button type="button" class="chip" data-qstay="${m}" aria-pressed="${+st.stay === m}">${lab}</button>`).join("")}</div></div>` +
    `<label>備註<textarea name="note" rows="3" maxlength="${STOP_NOTE_MAX}" placeholder="例：訂位 18:30 王小姐、記得帶外套、預算 500"></textarea></label>` +
    `<div class="se-acts"><button class="btn small" type="submit">存檔</button><button class="btn ghost small" type="button" data-cancel>取消</button></div>`;
  const inp = f.elements.x,
    plIn = f.elements.place,
    urlIn = f.elements.url,
    note = f.elements.note,
    oldX = placeOf(st) || String(st.text || ""),
    oldPl = whereOf(st),
    oldUrl = mapLinkOf(st);
  inp.value = oldX;
  plIn.value = oldPl;
  urlIn.value = oldUrl;
  note.value = String(st.note || "");
  li.querySelector(".tl-edit").after(f);
  bindSmartPaste(f);
  const target = focusPlace ? plIn : inp;
  target.focus();
  target.setSelectionRange(target.value.length, target.value.length);
  const seFind = f.querySelector("[data-sefind]"),
    seMb = f.querySelector(".sa-mapback");
  f.querySelectorAll("[data-sepaste], [data-sepasteback]").forEach(
    (pb) =>
      (pb.onclick = async () => {
        if (fillMapShare(await readMapClip(), inp, plIn, urlIn)) {
          setDateMapBack(null);
          if (seMb) seMb.hidden = true;
        }
      }),
  );
  seFind?.addEventListener("click", () => {
    setDateMapBack(d.id, sid);
    setTimeout(() => {
      if (seMb && document.body.contains(seMb)) seMb.hidden = false;
    }, 600);
  });
  f.querySelector("[data-dmbackx]")?.addEventListener("click", () => {
    setDateMapBack(null);
    if (seMb) seMb.hidden = true;
  });
  const syncSeFind = () => {
    if (seFind) seFind.href = findMapUrl(plIn.value, inp.value);
  };
  inp.addEventListener("input", syncSeFind);
  plIn.addEventListener("input", syncSeFind);
  const syncStayChips = () => {
    const cur = readDur(f, "stay");
    f.querySelectorAll("[data-qstay]").forEach((b) => b.setAttribute("aria-pressed", String(cur === +b.dataset.qstay)));
  };
  f.querySelectorAll("[data-qstay]").forEach(
    (b) =>
      (b.onclick = () => {
        const cur = readDur(f, "stay"),
          next = cur === +b.dataset.qstay ? 0 : +b.dataset.qstay;
        f.querySelector('[data-dur="stay"][data-unit="h"]').value = next ? Math.floor(next / 60) || "" : "";
        f.querySelector('[data-dur="stay"][data-unit="m"]').value = next ? next % 60 || "" : "";
        syncStayChips();
        haptic(8);
      }),
  );
  f.querySelectorAll('[data-dur="stay"]').forEach((el) => el.addEventListener("input", syncStayChips));
  f.querySelector("[data-cancel]").onclick = () => f.remove();
  f.onsubmit = (ev) => {
    ev.preventDefault();
    const rawX = inp.value.trim(),
      rawPl = plIn.value.trim(),
      rawUrl = urlIn.value.trim(),
      parsed = !rawUrl ? mapFromShare(rawX) || mapFromShare(rawPl) : mapFromShare(rawUrl),
      url = rawUrl ? parsed?.url || rawUrl : parsed?.url || "",
      pl = rawPl.replace(MAPS_RE, "").trim() || parsed?.name || "",
      text = rawX.replace(MAPS_RE, "").trim() || pl || (url ? "地圖上的地點" : ""),
      nt = note.value.trim().slice(0, STOP_NOTE_MAX),
      stay = readDur(f, "stay");
    if (!text) return;
    f.remove();
    if (text === oldX && pl === oldPl && url === oldUrl && nt === (st.note || "") && stay === (+st.stay || 0)) return;
    mutateStops(d, (cur) =>
      cur.map((x) => {
        if (x.id !== sid) return x;
        const y = { ...x, text, place: pl };
        if (url) y.url = url;
        else delete y.url;
        if (nt) y.note = nt;
        else delete y.note; // 清空備註就不留空欄位
        if (stay) y.stay = stay;
        else delete y.stay;
        return y;
      }),
    );
  };
}
// 綁定約會卡底下的「加一站」表單（保留重畫前打的字、貼上地圖、送出）
function bindStopAddForm(f, keep, dOf) {
  const k = keep[f.dataset.did],
    tIn = f.querySelector("[name=t]"),
    tLab = tIn.previousElementSibling,
    showT = () => {
      tLab.textContent = tIn.value || "＋時間";
      tIn.parentNode.classList.toggle("empty-t", !tIn.value);
      f.querySelectorAll("[data-qt]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.qt === tIn.value)),
      );
    };
  tIn.addEventListener("change", showT);
  f.querySelectorAll("[data-qt]").forEach(
    (b) =>
      (b.onclick = () => {
        tIn.value = tIn.value === b.dataset.qt ? "" : b.dataset.qt;
        showT();
        haptic(8);
      }),
  );
  if (k) {
    f.querySelector("[name=t]").value = k.t;
    showT();
    f.querySelector("[name=x]").value = k.x;
    if (f.querySelector("[name=place]")) f.querySelector("[name=place]").value = k.place || "";
    if (f.querySelector("[name=url]")) f.querySelector("[name=url]").value = k.url || "";
    if (k.focus) f.querySelector("[name=x]").focus({ preventScroll: true });
  }
  f.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && (ev.isComposing || ev.keyCode === 229)) ev.preventDefault();
  });
  bindSmartPaste(f);
  const xIn = f.querySelector("[name=x]"),
    plIn = f.querySelector("[name=place]"),
    urlIn = f.querySelector("[name=url]"),
    findA = f.querySelector("[data-findmap]"),
    mbBar = f.querySelector(".sa-mapback"),
    syncFind = () => {
      if (findA) findA.href = findMapUrl(plIn?.value, xIn?.value);
    };
  syncFind();
  xIn?.addEventListener("input", syncFind);
  plIn?.addEventListener("input", syncFind);
  findA?.addEventListener("click", () => {
    const d = dOf(f);
    if (!d) return;
    setDateMapBack(d.id);
    setTimeout(() => {
      if (mbBar && document.body.contains(mbBar)) mbBar.hidden = false;
    }, 600);
  });
  f.querySelector("[data-dmbackx]")?.addEventListener("click", () => {
    setDateMapBack(null);
    if (mbBar) mbBar.hidden = true;
  });
  // 貼上地圖：把連結放進地圖連結欄、有店名填進店名欄（內容欄空白也順便幫填）
  f.querySelectorAll("[data-pastemap], [data-pastemapback]").forEach(
    (pb) =>
      (pb.onclick = async () => {
        if (fillMapShare(await readMapClip(), xIn, plIn, urlIn)) {
          setDateMapBack(null);
          if (mbBar) mbBar.hidden = true;
        }
      }),
  );
  f.querySelector("[data-addclose]")?.addEventListener("click", () => {
    openAdd = null;
    openAddAfter = null;
    renderDates();
  });
  const pw = f.querySelector("[data-pickwish]"),
    pwBox = f.querySelector(".sa-wishes");
  if (pw && pwBox)
    pw.onclick = () => {
      const on = pwBox.hidden;
      pwBox.hidden = !on;
      pw.setAttribute("aria-expanded", String(on));
    };
  f.querySelectorAll("[data-addwish]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(f),
          w = store.wishes.find((x) => x.id === b.dataset.addwish);
        if (!d || !w) return;
        const afterSid = openAddAfter;
        openAdd = null;
        openAddAfter = null;
        haptic(12);
        if (!afterSid) return addWishToDate(d, w);
        if ((d.stops || []).some((st) => st.wish === w.id)) return toast("這個願望已經在行程裡了");
        const item = { id: newStopId(), t: "", text: String(w.text || ""), wish: w.id };
        mutateStops(d, (cur) => {
          if (cur.some((st) => st.wish === w.id)) return cur;
          const idx = cur.findIndex((x) => x.id === afterSid),
            out = cur.slice(),
            pos = idx >= 0 ? idx + 1 : out.length,
            mode = pos > 0 ? mainModeOf(cur) : "";
          out.splice(pos, 0, mode ? { ...item, go: mode } : item);
          return out;
        });
        toast(`🗓️ 排進 ${mdw(d.date)} 的約會了`);
      }),
  );
  f.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const d = dOf(f),
      t = f.querySelector("[name=t]").value,
      rawX = f.querySelector("[name=x]").value.trim(),
      rawPl = (f.querySelector("[name=place]")?.value || "").trim(),
      rawU = (f.querySelector("[name=url]")?.value || "").trim();
    if (!d) return;
    const parsed = !rawU ? mapFromShare(rawX) || mapFromShare(rawPl) : mapFromShare(rawU),
      u = rawU ? parsed?.url || rawU : parsed?.url || "",
      pl = rawPl.replace(MAPS_RE, "").trim() || parsed?.name || "",
      x = rawX.replace(MAPS_RE, "").trim() || pl || (u ? "地圖上的地點" : "");
    if (!x) {
      toast("至少填一下要做什麼或店名喔");
      f.querySelector("[name=x]")?.focus({ preventScroll: true });
      return;
    }
    const afterSid = openAddAfter;
    f.querySelector("[name=t]").value = "";
    f.querySelector("[name=x]").value = "";
    if (f.querySelector("[name=place]")) f.querySelector("[name=place]").value = "";
    if (f.querySelector("[name=url]")) f.querySelector("[name=url]").value = "";
    showT();
    setDateMapBack(null);
    openAdd = null;
    openAddAfter = null;
    haptic(12);
    const item = { id: newStopId(), t, text: x };
    if (pl) item.place = pl;
    if (u) item.url = u;
    mutateStops(d, (cur) => {
      const mode = cur.length ? mainModeOf(cur) : "";
      if (afterSid) {
        const idx = cur.findIndex((s) => s.id === afterSid);
        if (idx >= 0) {
          const out = cur.slice();
          out.splice(idx + 1, 0, mode ? { ...item, go: mode } : item);
          return out;
        }
      }
      const next = insertStop(cur, item),
        pos = next.indexOf(item);
      if (pos > 0 && mode) next[pos] = { ...item, go: mode };
      return next;
    });
  });
}
// 綁定約會清單上單站操作（改時間、編輯、交通、拖曳排序、複製店名、刪除）
function bindDateStopEvents(box, dOf) {
  box.querySelectorAll(".stops input[type=time]").forEach((inp) =>
    inp.addEventListener("change", () => {
      const d = dOf(inp),
        sid = inp.closest("li").dataset.sid,
        val = inp.value;
      if (!d) return;
      const st = d.stops.find((x) => x.id === sid);
      if (!st || st.t === val) return;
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
  box.querySelectorAll("[data-sedit]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          li = b.closest("li"),
          st = d && (d.stops || []).find((x) => x.id === li.dataset.sid);
        if (st) openStopEditor(li, d, st);
      }),
  );
  box.querySelectorAll("[data-insafter]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          li = b.closest("li"),
          sid = li?.dataset.sid;
        if (!d || !sid) return;
        openAdd = d.id;
        openAddAfter = sid;
        openStop = null;
        renderDates();
        document.querySelector(`.date-card[data-did="${CSS.escape(d.id)}"] .stop-add [name=x]`)?.focus({
          preventScroll: true,
        });
      }),
  );
  box.querySelectorAll("[data-reflow]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (d) reflowStopsFrom(d, b.dataset.reflow);
      }),
  );
  box.querySelectorAll("[data-fixroute]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          card = b.closest(".date-card"),
          st = d && (d.stops || []).find((x) => !whereOf(x)),
          li = st && card?.querySelector(`li[data-sid="${CSS.escape(st.id)}"]`);
        if (!li || !st) return;
        li.classList.add("open");
        li.querySelector("[data-open]")?.setAttribute("aria-expanded", "true");
        openStop = st.id;
        openStopEditor(li, d, st, true);
        li.scrollIntoView({ behavior: "smooth", block: "center" });
        toast("這站還沒有地點，填上店名或貼地圖連結就能算進去", 3200);
      }),
  );
  box.querySelectorAll("[data-needpl]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          li = b.closest("li"),
          st = d && (d.stops || []).find((x) => x.id === li.dataset.sid);
        if (!st) return;
        const targetLi = !whereOf(st) ? li : li.previousElementSibling || li,
          targetSt = (d.stops || []).find((x) => x.id === targetLi.dataset.sid) || st;
        targetLi.classList.add("open");
        targetLi.querySelector("[data-open]")?.setAttribute("aria-expanded", "true");
        openStop = targetSt.id;
        openStopEditor(targetLi, d, targetSt, true);
        toast("先填上真正的店名或貼 Google 地圖連結，路線才跑得出來喔", 3200);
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
  box.querySelectorAll("[data-qgomin]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          sid = b.closest("li")?.dataset.sid,
          st = d && (d.stops || []).find((x) => x.id === sid),
          m = +b.dataset.qgomin;
        if (!st) return;
        haptic(8);
        updateStopGoMin(d, sid, +st.goMin === m ? 0 : m, true);
      }),
  );
  box.querySelectorAll("[data-goall]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          mode = b.dataset.goall;
        if (!d || !GO[mode]) return;
        haptic(12);
        openLeg = b.closest("li")?.dataset.sid || null;
        mutateStops(d, (cur) => cur.map((x, idx) => (idx ? { ...x, go: mode } : x)));
        toast(`整趟都換成「${GO[mode][0]}」了`);
      }),
  );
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
      updateStopGoMin(d, sid, min, true);
    });
  });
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
  box.querySelectorAll("[data-nearby]").forEach(
    (b) =>
      (b.onclick = () => {
        const nb = b.parentNode?.querySelector(".tl-nearby");
        if (!nb) return;
        nb.hidden = !nb.hidden;
        b.setAttribute("aria-expanded", String(!nb.hidden));
      }),
  );
  box.querySelectorAll("[data-copypl]").forEach(
    (b) =>
      (b.onclick = async () => {
        const d = dOf(b),
          sid = b.closest("li")?.dataset.sid,
          st = d && (d.stops || []).find((x) => x.id === sid),
          p = st && whereOf(st);
        if (!p) return;
        if (await copyText(p)) {
          haptic(10);
          toast(`📋 已複製「${p}」`);
        }
      }),
  );
}
// 綁定約會卡層級操作（改日期、標題、⋯選單、順延時間、加一站、複製、行事曆、變成回憶）
function bindDateCardEvents(box, keep, dOf) {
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
  box.querySelectorAll("[data-dtitle]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (d) openDateTitleEdit(b.closest(".date-card"), d);
      }),
  );
  box.querySelectorAll("[data-shift]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (d) shiftDateStops(d, +b.dataset.shift);
      }),
  );
  box.querySelectorAll("[data-more]").forEach(
    (b) =>
      (b.onclick = () => {
        const m = b.closest(".date-card").querySelector(".dc-menu"),
          open = m.hidden;
        if (open) closeAllMoreMenus(m);
        m.hidden = !open;
        b.setAttribute("aria-expanded", String(open));
      }),
  );
  box.querySelectorAll("[data-revstops]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (d) reverseDateStops(d);
      }),
  );
  box.querySelectorAll("[data-addopen]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (!d) return;
        openAdd = d.id;
        openAddAfter = null;
        renderDates();
        document.querySelector(`.date-card[data-did="${CSS.escape(d.id)}"] .stop-add [name=x]`)?.focus({
          preventScroll: true,
        });
      }),
  );
  box.querySelectorAll(".stop-add").forEach((f) => bindStopAddForm(f, keep, dOf));
  box.querySelectorAll("[data-copydate]").forEach(
    (b) =>
      (b.onclick = async () => {
        const d = dOf(b);
        if (!d) return;
        const ok = await copyText(dateShareText(d));
        if (ok) {
          haptic(12);
          toast("📋 行程表複製好了，直接貼到 LINE 吧");
        } else toast("這個瀏覽器無法自動複製，請再試一次");
      }),
  );
  box.querySelectorAll("[data-addcal]").forEach((b) => (b.onclick = () => dOf(b) && addToCalendar(dOf(b))));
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
        store.wishes
          .filter((w) => w.done && w.doneBy === d.id)
          .forEach((w) => updDoc("wishes", w.id, { done: false, doneDate: null, doneBy: null }));
      }),
  );
  box.querySelectorAll("[data-cal]").forEach((b) => (b.onclick = () => openDay(b.dataset.cal)));
  armDelete(box, "dates");
}
function bindDateEvents(box, keep) {
  const dOf = (el) => store.dates.find((d) => d.id === el.closest(".date-card").dataset.did);
  bindDateStopEvents(box, dOf);
  bindDateCardEvents(box, keep, dOf);
}
function renderDates() {
  const box = $("dateList"),
    tk = key(today());
  // 正在打一站的編輯、路上要多久：先不重畫（對方剛好改了別的也一樣），存檔或離開輸入框後會再畫
  if (document.activeElement?.matches?.("#dateList .stop-editor :is(input,textarea), #dateList .tl-leg .dur input"))
    return;
  const open = upcomingDates(),
    past = store.dates.filter((d) => d.done).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  // 內容與展開狀態都沒變就不重畫，正在打字的行程才不會被清掉
  const sig =
    tk +
    "|" +
    (openAdd || "") +
    "|" +
    (openAddAfter || "") +
    "|" +
    JSON.stringify([open, past.map((d) => d.id + d.date), store.wishes.map((w) => w.id + !!w.done + w.text)]);
  if (sig === datesSig && box.children.length) {
    if ($("routePop") && !$("routePop").hidden) renderRoutePop();
    return;
  }
  datesSig = sig;
  const keep = {};
  box.querySelectorAll(".stop-add").forEach((f) => {
    const t = f.querySelector("[name=t]").value,
      x = f.querySelector("[name=x]").value,
      place = f.querySelector("[name=place]")?.value || "",
      url = f.querySelector("[name=url]")?.value || "";
    if (t || x || place || url) {
      keep[f.dataset.did] = { t, x, place, url, focus: f.contains(document.activeElement) };
      openAdd = f.dataset.did;
    }
  });
  box.innerHTML =
    (open.length ? "" : `<div class="empty">還沒有約會。選一天，開始排行程吧${ico("heart")}</div>`) +
    open.map((d) => dateCardHtml(d, tk)).join("") +
    (past.length
      ? `<details class="month" id="dateDoneBox" ${datesDoneOpen ? "open" : ""}><summary>變成回憶的約會<span>${past.length} 次</span></summary>` +
        `<div class="month-body">${past
          .map(
            (d) =>
              `<article class="date-card done" data-did="${esc(d.id)}"><header class="dc-head">${dayBlock(d.date)}` +
              `<div class="dc-title"><b>${esc(d.title || "約會")}</b><span class="date-when late">${(d.stops || []).length} 站</span></div></header>${stopsHtml(d)}` +
              `<div class="date-foot"><button type="button" class="btn small" data-memcard="${esc(d.id)}">${ico("photo")}回憶卡</button>${routeBtn(d, true)}` +
              `<button type="button" class="btn ghost small" data-undo>還沒結束</button></div></article>`,
          )
          .join("")}</div></details>`
      : "");
  $("dateDoneBox")?.addEventListener("toggle", (ev) => (datesDoneOpen = ev.target.open));
  bindDateEvents(box, keep);
  if ($("routePop") && !$("routePop").hidden) renderRoutePop();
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
// 把一場約會整理成好讀的文字行程表（日期、時間、交通、待多久、備註、地圖連結），方便一鍵複製貼到 LINE
function dateShareText(d) {
  const stops = d.stops || [],
    tm = stopTimes(stops),
    span = dateSpan(stops),
    head = `${mdw(d.date)} ${d.title || "約會"}${span ? `（${span}）` : ""}`,
    lines = [head];
  stops.forEach((st, i) => {
    const leg = i ? legLabel(st) : "";
    if (leg) lines.push(`  ↓ ${leg}`);
    const tStr = tm[i].t ? (tm[i].est ? "約 " : "") + tm[i].t + " " : "",
      stayStr = +st.stay > 0 ? `（待 ${minText(+st.stay)}）` : "",
      pl = whereOf(st),
      plStr = pl && pl !== stopName(st) ? `（${pl}）` : "";
    lines.push(`${i + 1}. ${tStr}${stopName(st)}${plStr}${stayStr}`);
    if (st.note) lines.push(`   備註：${String(st.note).replace(/\n/g, " / ")}`);
    const link = mapLinkOf(st);
    if (link) lines.push(`   地圖：${link}`);
  });
  const rt = routeOf(stops);
  if (rt) lines.push("", `整天路線：${rt}`);
  return lines.join("\n");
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
    details = calDetails(d),
    firstLoc = (d.stops || []).map(whereOf).find(Boolean) || "";
  const u = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${t.start}/${t.end}`,
    details,
    ctz: "Asia/Taipei",
  });
  if (firstLoc) u.set("location", firstLoc);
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
      firstLoc ? `LOCATION:${icsEsc(firstLoc)}` : "",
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
          `<span class="row">${routeBtn(d, true)}<a class="btn ghost small" href="#wishes" data-gotodate="${esc(d.id)}">看行程${ico("chevR")}</a></span></div>` +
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
