// ===== 12 月聖誕倒數樹（12/1～12/25 在今天頁）：12/1～12/24 每天每個人寫一篇日記就掛一顆裝飾（寒冰藍色、夏夏粉紅） =====
// 樹上 48 個位置（24 天 × 2 個人），用固定的亂數排，每次打開位置都一樣
const XMAS_SPOTS = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const out = [];
  // 三層三角形：每層從上往下排幾列，每列幾顆
  const tiers = [
    [26, 44, 3],
    [44, 66, 4],
    [66, 92, 5],
  ];
  tiers.forEach(([y0, y1, rows]) => {
    for (let r = 0; r < rows; r++) {
      const y = y0 + ((r + 0.7) / rows) * (y1 - y0),
        half = 6 + ((y - y0) / (y1 - y0)) * (y1 === 92 ? 34 : y1 === 66 ? 27 : 20),
        n = Math.max(2, Math.round(half / 6));
      for (let k = 0; k < n; k++)
        out.push([50 - half + 4 + ((k + 0.5) / n) * (half * 2 - 8) + (rnd() - 0.5) * 3, y + (rnd() - 0.5) * 2.5]);
    }
  });
  return out
    .map((p) => [p, rnd()])
    .sort((a, b) => a[1] - b[1])
    .map((x) => x[0])
    .slice(0, 48);
})();
// 某一年的聖誕樹：12/1～12/24（或到 upto 號）每天每個人寫一篇日記就掛一顆
function xmasTree(y, upto = 24, lit = false) {
  const hung = [];
  for (let d = 1; d <= Math.min(24, upto); d++) {
    const k = `${y}-12-${String(d).padStart(2, "0")}`;
    NAMES.forEach((n) => {
      if (entries.some((e) => e.date === k && e.by === n)) hung.push(n);
    });
  }
  const orn = hung
    .map((n, i) => {
      const [cx, cy] = XMAS_SPOTS[i] || [50, 60];
      return `<circle class="orn ${n === NAMES[0] ? "o-i" : "o-l"}" style="--i:${i}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.1"/>`;
    })
    .join("");
  const svg =
    `<svg class="xm-tree" viewBox="0 0 100 112" aria-hidden="true">` +
    `<path class="tr" d="M50 14L30 46h40zM50 30L23 68h54zM50 48L14 94h72z"/>` +
    `<rect class="tk" x="44" y="94" width="12" height="11" rx="2"/>` +
    orn +
    `<path class="star${lit || hung.length >= 48 ? " lit" : ""}" d="M50 3l2.9 5.9l6.5 .9l-4.7 4.6l1.1 6.4l-5.8 -3l-5.8 3l1.1 -6.4l-4.7 -4.6l6.5 -.9z"/></svg>`;
  return { svg, hung };
}
// 聖誕節過後（12/26 起）：每一年的聖誕樹收進成就頁當紀念（那年有掛到裝飾才放）
function renderXmasKeep() {
  const box = $("xmasKeep");
  if (!box) return;
  const t = today(),
    last = t.getMonth() === 11 && t.getDate() >= 26 ? t.getFullYear() : t.getFullYear() - 1,
    trees = [];
  for (let y = last; y >= LOVE_START.getFullYear(); y--) {
    const x = xmasTree(y, 24, true);
    if (!x.hung.length) continue;
    const by = (n) => x.hung.filter((h) => h === n).length;
    trees.push(
      `<div class="xk-item">${x.svg}<div><b>${y} 聖誕樹</b><span>一起掛了 <b>${x.hung.length}</b> 顆裝飾</span>` +
        `<small><i class="o-i"></i>${esc(NAMES[0])} ${by(NAMES[0])} 顆<i class="o-l"></i>${esc(NAMES[1])} ${by(NAMES[1])} 顆</small></div></div>`,
    );
  }
  const html = trees.length ? `<div class="row between"><h3>聖誕樹紀念</h3></div>${trees.join("")}` : "";
  box.hidden = !html;
  if (box._html === html) return;
  box._html = html;
  box.innerHTML = html; // esc-ok: 只有數字、名字和固定的圖
}
function renderXmas() {
  const box = $("xmasCard");
  if (!box) return;
  const t = today(),
    y = t.getFullYear(),
    on = t.getMonth() === 11 && t.getDate() <= 25;
  box.hidden = !on;
  if (!on) return;
  const left = 25 - t.getDate(),
    { svg: tree, hung } = xmasTree(y, t.getDate(), left === 0);
  // 平常收成一條細細的橫條（小樹＋一行字），點一下才展開大的樹，不搶今天任務的注意力
  const bar =
    `<button type="button" class="xm-bar" aria-expanded="false">${tree.replace('class="xm-tree"', 'class="xm-tree mini"')}` +
    `<span>${left ? `再 <b>${left}</b> 天聖誕節・樹上 <b>${hung.length}</b> 顆裝飾` : `<b>聖誕快樂！</b>・樹上 <b>${hung.length}</b> 顆裝飾`}</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6l6 -6"/></svg></button>`;
  const html =
    bar +
    `<div class="xm-body">` +
    tree +
    `<div class="xm-txt">` +
    (left
      ? `<p class="xm-k">再</p><b class="num">${left}</b><p class="xm-k">天就是聖誕節</p>`
      : `<b class="xm-big">聖誕快樂！</b>`) +
    `<p class="xm-sub">${left ? "每天各寫一篇日記，樹上就多一顆裝飾" : "這個月一起掛上的裝飾"}・已經掛了 <b>${hung.length}</b> 顆</p>` +
    `<p class="xm-leg"><i class="o-i"></i>${esc(NAMES[0])}<i class="o-l"></i>${esc(NAMES[1])}</p></div></div>`;
  if (box._html === html) return;
  box._html = html;
  box.innerHTML = html; // esc-ok: 只有數字、名字和固定的圖
  const b = box.querySelector(".xm-bar");
  b.setAttribute("aria-expanded", box.classList.contains("open"));
  b.onclick = () => {
    const on = box.classList.toggle("open");
    b.setAttribute("aria-expanded", on);
    haptic(10);
  };
}
// ===== 紀念日倒數（每日任務卡片最下面）：接下來 7 天內最近的特別日子（滿月只提前 3 天） =====
// 特別日子跟月曆一樣（specialOf：週年、整百天、生日、七夕、滿月），再加上跨年、情人節、白色情人節、520；聖誕節有聖誕樹就不重複
const CD_DAYS = {
  "12-31": ["🎉", "跨年"],
  "02-14": ["💝", "情人節"],
  "03-14": ["💝", "白色情人節"],
  "05-20": ["💝", "520"],
};
function renderCountdown() {
  const box = $("cdBar");
  if (!box) return;
  let hit = null;
  for (let i = 1; i <= 7 && !hit; i++) {
    const k = key(addDays(today(), i)),
      sp = specialOf(k),
      hol = CD_DAYS[k.slice(5)];
    if (sp && (!/個月/.test(sp.text) || i <= 3)) hit = { i, k, sp: true, emo: sp.emo, text: sp.text };
    else if (hol) hit = { i, k, sp: false, emo: hol[0], text: hol[1] };
  }
  // 明天有特別日子且下面「明天是…」提醒卡正在顯示時，這裡就不重複再寫一次
  if (hit && hit.i === 1 && hit.sp && dataReady && lsGet(REMIND_SEEN) !== hit.k) hit = null;
  box.hidden = !hit;
  if (!hit) return;
  const html = `${emoIco(hit.emo)}<span>${hit.i === 1 ? "明天" : `再 <b>${hit.i}</b> 天`}就是「${esc(hit.text)}」</span>`;
  if (box._html === html) return;
  box._html = html;
  box.innerHTML = html; // esc-ok: 文字已經轉義，圖示是固定的
}
// 日記寫的心情 → 小角色的表情（今天頁那排）
function diaryMood(n) {
  const e = entries
    .filter((x) => x.by === n && x.date === key(today()) && x.mood)
    .sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")))[0];
  const t = e ? String(e.mood) : "";
  if (!t) return "";
  if (/累|睏|疲|想睡/.test(t)) return "tired";
  if (/難過|哭|傷心|不開心|低落|委屈/.test(t)) return "sad";
  if (/煩|氣|不爽/.test(t)) return "grumpy";
  if (/興奮|期待|嗨|好耶/.test(t)) return "excited";
  if (/幸福|想你|愛/.test(t)) return "love";
  if (/開心|快樂|讚|好棒|哈|爽|滿足/.test(t)) return "happy";
  return "";
}
// 今天適合的裝扮：壽星戴派對帽＞跨年元旦派對眼鏡＞情人節等捧愛心＞12 月聖誕帽
function avDeco(n) {
  const t = today(),
    m = t.getMonth() + 1,
    d = t.getDate(),
    md = m * 100 + d,
    qx = { 2027: 808, 2028: 826, 2029: 816, 2030: 805, 2031: 824, 2032: 812 }[t.getFullYear()];
  if (lsJson("love-base-bdays", []).some((b) => b[0] === n && b[1] === m && b[2] === d)) return "bday";
  if (md === 1231 || md === 101) return "party";
  if ([214, 314, 520, qx].includes(md)) return "heart";
  if (m === 12) return "xmas";
  return "";
}
// 點小角色：冰塊抖一下掉冰屑、小芽的葉子轉一圈冒出新葉子；2.5 秒內連點 5 下＝彩蛋（畫面上的小角色一起轉圈、中間冒愛心）
let avTaps = [];
function avBits(el, kind) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = el.getBoundingClientRect(),
    n = kind === "ice" ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const b = document.createElement("i");
    b.className = "av-bit " + kind;
    b.style.left = r.left + r.width / 2 + "px";
    b.style.top = r.top + (kind === "ice" ? r.height * 0.7 : r.height * 0.15) + "px";
    document.body.append(b);
    const dx = (Math.random() - 0.5) * 46,
      dy = kind === "ice" ? 22 + Math.random() * 20 : -(18 + Math.random() * 16);
    b.animate(
      [
        { transform: "translate(-50%,-50%) scale(1) rotate(0)", opacity: 1 },
        {
          transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.6) rotate(${dx * 6}deg)`,
          opacity: 0,
        },
      ],
      { duration: 650 + Math.random() * 250, easing: "cubic-bezier(.2,.7,.4,1)" },
    ).onfinish = () => b.remove();
  }
}
document.addEventListener(
  "click",
  (ev) => {
    const a = ev.target.closest(".av[data-av]");
    if (!a || a.closest(".splash,.st-opt,.date-pals")) return;
    ev.stopPropagation();
    haptic(15);
    const now = Date.now();
    avTaps = avTaps.filter((t) => now - t < 2500).concat(now);
    if (avTaps.length >= 5) {
      avTaps = [];
      document.querySelectorAll(".av[data-av]").forEach((x) => {
        x.classList.remove("egg");
        void x.offsetWidth;
        x.classList.add("egg");
        setTimeout(() => x.classList.remove("egg"), 1100);
      });
      popFloat(a, "💞");
      return;
    }
    a.classList.remove("poke");
    void a.offsetWidth;
    a.classList.add("poke");
    setTimeout(() => a.classList.remove("poke"), 700);
    avBits(a, a.classList.contains("av-i") ? "ice" : "leaf");
    if (a.closest(".stk-who")) avSay(a);
  },
  true,
);
// 小角色即時狀態（存在 prefs 的 st／stAt，隔天自動失效）
const PAL_STATES = [
  ["happy", "心情好", "happy"],
  ["busy", "忙忙的", "normal"],
  ["sleepy", "好想睡", "sleepy"],
  ["eat", "吃好料", "excited"],
  ["charge", "充電中", "tired"],
  ["miss", "好想你", "love"],
];
function palStateOf(nm) {
  const p = store.prefs.find((x) => x.id === nm);
  if (!p || !p.st || dayOf(p.stAt) !== key(today())) return null;
  const hit = PAL_STATES.find((s) => s[0] === p.st);
  if (hit) return { id: hit[0], label: hit[1], mood: hit[2] };
  const t = String(p.st);
  const mood = /累|睏|睡/.test(t)
    ? "sleepy"
    : /忙|充|疲/.test(t)
      ? "tired"
      : /想你|愛|幸福/.test(t)
        ? "love"
        : /吃|玩|嗨|約/.test(t)
          ? "excited"
          : "happy";
  return { id: "", label: t, mood };
}
async function savePalState(v) {
  const me = myName();
  if (!me) return;
  const old = store.prefs.find((x) => x.id === me),
    before = old ? { ...old } : null,
    at = v ? nowIso() : "";
  haptic(18);
  if (old) {
    old.st = v;
    old.stAt = at;
  } else {
    store.prefs.push({ id: me, st: v, stAt: at });
  }
  renderStreak.html = "";
  safeRun(renderStreak);
  closePop("statePop");
  try {
    if (db) await commit(xRef("prefs", me).set({ st: v, stAt: at, by: me, at: nowIso() }, { merge: true }));
    else saveLocal();
    toast(v ? "狀態更新好了" : "狀態清掉了");
  } catch (e) {
    store.prefs = store.prefs.filter((x) => x.id !== me);
    if (before) store.prefs.push(before);
    renderStreak.html = "";
    safeRun(renderStreak);
    toast(NOSAVE);
  }
}
function openStatePop() {
  const me = myName(),
    cur = palStateOf(me);
  $("stGrid").innerHTML = PAL_STATES.map(
    ([id, label, mood]) =>
      `<button type="button" class="st-opt${cur?.id === id ? " on" : ""}" data-stopt="${id}" aria-pressed="${cur?.id === id}">${face(me, { mood, deco: avDeco(me) })}<span>${label}</span></button>`,
  ).join("");
  $("stText").value = cur && !cur.id ? cur.label : "";
  $("stClear").hidden = !cur;
  openPop("statePop");
}
$("stGrid").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-stopt]");
  if (!b) return;
  const cur = palStateOf(myName());
  savePalState(cur?.id === b.dataset.stopt ? "" : b.dataset.stopt);
});
$("stForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const v = $("stText").value.trim().slice(0, 16);
  if (!v) return;
  savePalState(v);
});
$("stClear").onclick = () => savePalState("");
// 今天頁點小角色：冒出對話泡泡，說那個人現在的狀態或今天日記寫的（想對你說＞心情）；還沒寫就說還沒寫
let sayEl = null,
  sayT = 0;
function avSay(a) {
  const n = a.dataset.av,
    st = palStateOf(n),
    e = entries
      .filter((x) => x.by === n && x.date === key(today()))
      .sort((x, y) => String(y.at || "").localeCompare(String(x.at || "")))[0],
    raw = e ? e.say || e.mood || bookSay(e) : "",
    txt = raw
      ? (st ? `【${st.label}】` : "") + (String(raw).length > 36 ? String(raw).slice(0, 35) + "…" : String(raw))
      : st
        ? `現在：${st.label}`
        : n === myName()
          ? "今天還沒寫日記喔"
          : "我今天還沒寫日記～";
  if (!sayEl) {
    sayEl = document.createElement("div");
    sayEl.setAttribute("role", "status");
    document.body.append(sayEl);
    document.addEventListener("pointerdown", (ev) => {
      if (sayEl && !ev.target.closest(".av,.av-say")) sayEl.classList.remove("on");
    });
    addEventListener("scroll", () => sayEl.classList.remove("on"), { passive: true });
  }
  sayEl.className = "av-say " + (n === NAMES[0] ? "s-i" : "s-l");
  sayEl.textContent = txt;
  const r = a.getBoundingClientRect(),
    w = Math.min(240, innerWidth - 24),
    left = Math.max(12, Math.min(innerWidth - 12 - w, r.left + r.width / 2 - 30));
  sayEl.style.maxWidth = w + "px";
  sayEl.style.left = left + "px";
  sayEl.style.top = r.top - 8 + "px";
  sayEl.style.setProperty("--ax", r.left + r.width / 2 - left + "px");
  requestAnimationFrame(() => sayEl.classList.add("on"));
  clearTimeout(sayT);
  sayT = setTimeout(() => sayEl.classList.remove("on"), 3500);
}
// 送出想你：自己的小角色丟一顆愛心飛到對方的小角色，對方接到時臉紅（兩個都在畫面上才播）
function missFly() {
  const me = myName(),
    other = NAMES.find((x) => x !== me),
    vis = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.width && r.bottom > 0 && r.top < innerHeight ? r : null;
    },
    to = document.querySelector(`#streak .av[data-av="${other}"]`),
    from = document.querySelector(`#streak .av[data-av="${me}"]`),
    a = vis(from) || vis($("missBtn")),
    b = vis(to);
  if (!a || !b || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const h = document.createElement("i");
  h.className = "av-fly";
  h.innerHTML = ico("heart");
  h.style.left = a.left + a.width / 2 + "px";
  h.style.top = a.top + a.height / 2 + "px";
  document.body.append(h);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2),
    dy = b.top + b.height / 2 - (a.top + a.height / 2);
  h.animate(
    [
      { transform: "translate(-50%,-50%) scale(.4)", opacity: 0 },
      {
        transform: `translate(calc(-50% + ${dx * 0.5}px),calc(-50% + ${dy * 0.5 - 46}px)) scale(1.25)`,
        opacity: 1,
        offset: 0.5,
      },
      { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.7)`, opacity: 0.9 },
    ],
    { duration: 820, easing: "cubic-bezier(.4,0,.3,1)" },
  ).onfinish = () => {
    h.remove();
    to.classList.add("blush");
    to.classList.remove("poke");
    void to.offsetWidth;
    to.classList.add("poke");
    setTimeout(() => to.classList.remove("blush", "poke"), 1800);
  };
}
