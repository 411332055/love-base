// ===== 對方在線上 =====
// 開著基地時每分鐘存一次「我在」（x~presence~名字：at、away）；切到背景存 away。
// 對方的「我在」在 95 秒內、而且不是 away，今天頁最上面的卡片右上角就冒出「夏夏也在」，她的小角色揮手。
const PRES_BEAT = 60000,
  PRES_FRESH = 95000;
let presLast = 0;
function presenceBeat(away) {
  if (!db || !dataReady) return;
  const me = myName();
  if (!NAMES.includes(me)) return;
  presLast = Date.now();
  xRef("presence", me)
    .set({ by: me, at: nowIso(), away: !!away })
    .catch(() => {});
}
function partnerOnline() {
  const other = NAMES.find((n) => n !== myName()),
    x = store.presence.find((p) => p.id === other);
  return !!x && !x.away && Date.now() - Date.parse(x.at || 0) < PRES_FRESH;
}
function renderPresence() {
  const chip = $("onlineChip");
  if (!chip) return;
  const other = NAMES.find((n) => n !== myName()),
    on = !!db && dataReady && partnerOnline();
  if (on && !chip.hidden && !chip.classList.contains("bye")) return;
  if (on) {
    chip.classList.remove("bye");
    if (chip.dataset.who !== other) {
      chip.dataset.who = other;
      chip.innerHTML = `${face(other, { mood: "happy" })}<span><i class="on-dot"></i>${esc(other)}也在</span>`; // esc-ok: 自己畫的角色，名字有 esc
    }
    chip.setAttribute("aria-label", `${other}現在也開著基地`);
    chip.hidden = false;
    // 每次冒出來時揮手幾下（只揮一次，不一直動）
    chip.classList.remove("wave");
    void chip.offsetWidth;
    chip.classList.add("wave");
  } else if (!chip.hidden && !chip.classList.contains("bye")) {
    chip.classList.add("bye");
    setTimeout(() => {
      if (chip.classList.contains("bye")) {
        chip.hidden = true;
        chip.classList.remove("bye");
      }
    }, 320);
  }
}
function presenceStart() {
  if (presenceStart.on) return;
  presenceStart.on = true;
  presenceBeat(document.hidden);
  renderPresence();
  setInterval(() => {
    if (!document.hidden && Date.now() - presLast >= PRES_BEAT - 1000) presenceBeat(false);
    renderPresence(); // 對方很久沒更新就算離開了（就算沒有新資料進來）
  }, 20000);
  document.addEventListener("visibilitychange", () => {
    presenceBeat(document.hidden);
    renderPresence();
  });
  addEventListener("pagehide", () => presenceBeat(true));
}
function bootPals() {
  safeRun(bindPull);
  // 背景跟著時間換顏色：每 10 分鐘看一次現在是早上、白天、傍晚還是晚上
  const tod = () => {
    const hh = new Date().getHours();
    document.documentElement.dataset.tod =
      hh >= 5 && hh < 10 ? "morning" : hh < 16 ? "day" : hh < 19 ? "dusk" : "night";
  };
  // 每 10 分鐘：背景換顏色，今天要做的事也照時間重排一次（開著網站跨過晚上 6 點也會換）
  setInterval(() => {
    tod();
    if (dataReady) safeRun(renderTodo);
  }, 600000);
  const ob = $("offlineBar");
  if (ob) {
    ob.innerHTML =
      `<span class="ob-pals">${face(NAMES[0], { mood: "sleepy" })}${face(NAMES[1], { mood: "sleepy" })}</span>` +
      `<span id="offlineBarText">網路休息中，資料先存在手機</span>` +
      `<button type="button" class="btn ghost small ob-retry" id="offlineRetry">重試連線</button>`;
    syncOfflineBar();
  }
  if (document.querySelector(".pal-peek")) return;
  const pk = document.createElement("div");
  pk.className = "pal-peek";
  pk.setAttribute("aria-hidden", "true");
  pk.innerHTML =
    face(NAMES[0], { mood: "happy", deco: avDeco(NAMES[0]) }) +
    face(NAMES[1], { mood: "happy", deco: avDeco(NAMES[1]) });
  document.body.append(pk);
  let tm = 0,
    shown = false;
  const check = () => {
    const doc = document.documentElement,
      gap = doc.scrollHeight - (scrollY + innerHeight),
      long = doc.scrollHeight > innerHeight * 1.15,
      busy = doc.classList.contains("lb-lock") || doc.classList.contains("pop-lock");
    // 滑到最底探頭一次（2.6 秒後自己縮回去）；要往上捲離開底部一段才會再探頭
    if (!shown && long && gap <= 6 && scrollY > 60 && !busy) {
      shown = true;
      pk.classList.add("on");
      clearTimeout(tm);
      tm = setTimeout(() => pk.classList.remove("on"), 2600);
    } else if (shown && gap > 160) {
      shown = false;
      clearTimeout(tm);
      pk.classList.remove("on");
    }
  };
  addEventListener("scroll", () => requestAnimationFrame(check), { passive: true });
}
// 開場：兩個小頭像換成小角色（有節日裝扮）。app.js 跑完、開場開始播之前先換一次
function splashFaces(love) {
  const sp = $("splash");
  if (!sp) return;
  [".sn1", ".sn2"].forEach((sel, i) => {
    const el = sp.querySelector(sel),
      n = NAMES[i];
    if (!el) return;
    const old = el.querySelector("svg, .av");
    if (old) old.remove();
    el.insertAdjacentHTML("afterbegin", face(n, { mood: love === n ? "love" : "normal", deco: avDeco(n) }));
  });
}
// 開場的小劇場（資料到了、卡片飛走前演一段）：對方在想你→對方變愛心眼、跑過來蹭一下；昨天兩個人都完成→一起跳、冒愛心；
// 三天以上兩個人都沒寫日記→先背對背再轉回來碰頭。有演就回傳 true（卡片多停一下）
function splashAct(sp) {
  const me = myName(),
    other = NAMES.find((x) => x !== me),
    miss = NAMES.includes(me) && store.hugs.some((h) => h.by === other && !h.backAt),
    tk = key(today()),
    both = activeDays().has(key(addDays(today(), -1))),
    apart = entries.length > 0 && !entries.some((e) => e.date && e.date >= key(addDays(today(), -3)) && e.date <= tk),
    play = miss ? "miss" : both ? "both" : apart ? "apart" : "";
  if (!play || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (miss) splashFaces(other);
  const names = sp.querySelector(".splash-names");
  if (names && play !== "apart" && !names.querySelector(".sn-h"))
    names.insertAdjacentHTML("beforeend", `<i class="sn-h">${ico("heart")}</i>`);
  sp.classList.add("st-" + play);
  if (miss) sp.classList.add(other === NAMES[0] ? "st-from1" : "st-from2");
  return true;
}

let who = "all";
function byChip(n) {
  if (!n) return '<span class="by">未署名</span>';
  const me = n === myName();
  const who = n === NAMES[0] ? " ice" : n === NAMES[1] ? " leaf" : "";
  return `<span class="by ${me ? "me" : "them"}${who}">${avatar(n)}${esc(n)}${me ? "（我）" : ""}</span>`;
}
function diaryDl(e) {
  const moodHtml = (s) =>
    String(s)
      .split(/[、,，\s]+/)
      .filter(Boolean)
      .map((m) => `<button type="button" class="mood-tag" data-moodq="${esc(m)}">${esc(m)}</button>`)
      .join("");
  return [
    ["心情", e.mood, true],
    ["吃了", e.food],
    ["最好笑", e.funny],
    ["想對你說", e.say],
  ]
    .filter((r) => r[1])
    .map((r) => `<dt>${r[0]}</dt><dd>${r[2] ? moodHtml(r[1]) : escLink(r[1])}</dd>`)
    .join("");
}
function diaryQuote(e) {
  return e.s1 || e.s2
    ? `<blockquote>今天雖然${esc(e.s1 || "＿＿")}，但因為有你${esc(e.s2 || "＿＿")}。</blockquote>`
    : "";
}
