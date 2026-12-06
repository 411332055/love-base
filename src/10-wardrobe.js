// ===== 換裝間：拿到徽章就解鎖配件，各自選要戴什麼（存在 x~prefs~名字 的 wear，對方也看得到） =====
const WEAR = [
  ["bow", "蝴蝶結", "diary-1"],
  ["flower", "小花", "wish-1"],
  ["scarf", "圍巾", "streak-7"],
  ["glasses", "圓眼鏡", "round-10"],
  ["crown", "皇冠", "day-100"],
];
// 解鎖了哪些配件：要把徽章進度全部算一次，同一次畫面（renderVer 沒變）只算一次就記住
let wearCache = { v: -1, s: null };
function wearUnlocked() {
  const v = typeof renderVer === "number" ? renderVer : 0;
  if (wearCache.s && wearCache.v === v) return wearCache.s;
  let set;
  try {
    const st = badgeStats();
    set = new Set(BADGES.filter((b) => b[6](st) >= b[5]).map((b) => b[0]));
  } catch (e) {
    set = new Set();
  }
  wearCache = { v, s: set };
  return set;
}
// 季節限定配件：在那一季自己寫滿 15 篇日記就解鎖（之後一直留著）；冬天＝12～2 月（算到 12 月那年）
const SEASON_WEAR = [
  ["beanie", "毛帽", "冬天", [12, 1, 2]],
  ["wreath", "花圈", "春天", [3, 4, 5]],
  ["sunglasses", "太陽眼鏡", "夏天", [6, 7, 8]],
  ["maple", "楓葉髮夾", "秋天", [9, 10, 11]],
];
const SEASON_NEED = 15;
const seasonKey = (k) => {
  const y = +String(k).slice(0, 4),
    m = +String(k).slice(5, 7),
    i = SEASON_WEAR.findIndex((x) => x[3].includes(m));
  return i < 0 ? "" : `${i}:${m <= 2 ? y - 1 : y}`;
};
let seasonCache = { v: -1, m: null };
function seasonCounts(n) {
  const v = typeof renderVer === "number" ? renderVer : 0;
  if (!seasonCache.m || seasonCache.v !== v) {
    const m = {};
    entries.forEach((e) => {
      const sk = e.by && e.date ? seasonKey(e.date) : "";
      if (!sk) return;
      const id = e.by + "|" + sk;
      m[id] = (m[id] || 0) + 1;
    });
    seasonCache = { v, m };
  }
  return seasonCache.m;
}
function seasonUnlocked(n) {
  const m = seasonCounts(n),
    got = new Set();
  Object.entries(m).forEach(([id, c]) => {
    const [who, sk] = id.split("|");
    if (who === n && c >= SEASON_NEED) got.add(SEASON_WEAR[+sk.split(":")[0]][0]);
  });
  return got;
}
function avWear(n) {
  try {
    const ok = (w) => {
      const it = WEAR.find((x) => x[0] === w);
      return it ? wearUnlocked().has(it[2]) : seasonUnlocked(n).has(w);
    };
    return String(store.prefs.find((x) => x.id === n)?.wear || "")
      .split(",")
      .filter((w) => w && WEAR_SLOT[w] && ok(w))
      .join(",");
  } catch (e) {
    return "";
  }
}
let wdDebut = false;
// 共用存檔：單件穿戴、隨機穿搭、一鍵全脫都走這裡，失敗自動還原
async function saveWear(me, v, msg, debut) {
  const old = store.prefs.find((x) => x.id === me),
    before = old ? { ...old } : null;
  haptic(15);
  if (old) old.wear = v;
  else store.prefs.push({ id: me, wear: v });
  wdDebut = !!debut;
  renderWardrobe();
  wdDebut = false;
  renderStreak.html = "";
  safeRun(renderStreak);
  try {
    await commit(xRef("prefs", me).set({ wear: v, by: me, at: nowIso() }, { merge: true }));
    toast(msg);
  } catch (e) {
    store.prefs = store.prefs.filter((x) => x.id !== me);
    if (before) store.prefs.push(before);
    renderWardrobe();
    toast(NOSAVE);
  }
}
function renderWardrobe() {
  const box = $("wardrobe"),
    me = myName();
  if (!box || !NAMES.includes(me)) return;
  const other = NAMES.find((x) => x !== me),
    got = wearUnlocked(),
    sg = seasonUnlocked(me),
    cur = avWear(me),
    curL = cur.split(",").filter(Boolean),
    bName = (id) => (BADGES.find((b) => b[0] === id) || [, , ""])[2],
    unlockedIds = [
      ...WEAR.filter(([, , b]) => got.has(b)).map(([id]) => id),
      ...SEASON_WEAR.filter(([id]) => sg.has(id)).map(([id]) => id),
    ];
  const html =
    `<div class="row between"><h3>換裝間</h3><small class="sub">帽子、髮飾、眼鏡、脖子各可以戴一件</small></div>` +
    `<div class="wd-stage"><div class="wd-me${wdDebut ? " debut" : ""}">${face(me, { mood: "happy" })}<b>${esc(me)}（我）</b></div><div>${face(other, { mood: "happy" })}<b>${esc(other)}</b></div></div>` +
    (unlockedIds.length
      ? `<div class="wd-acts"><button type="button" class="btn ghost small" data-wdrand>${ico("dice")}隨機穿搭</button>` +
        `<button type="button" class="btn ghost small" data-wdclear${cur ? "" : " disabled"}>一鍵全脫</button></div>`
      : "") +
    `<div class="wd-items" role="group" aria-label="選配件">` +
    `<button type="button" class="wd-it" data-wear="" aria-pressed="${!cur}">${face(me, { wear: "", deco: "" })}<span>全部拿下</span></button>` +
    WEAR.map(([id, label, badge]) =>
      got.has(badge)
        ? `<button type="button" class="wd-it" data-wear="${id}" aria-pressed="${curL.includes(id)}">${face(me, { wear: id, deco: "" })}<span>${label}</span><em>${SLOT_NAME[WEAR_SLOT[id]]}</em></button>`
        : `<button type="button" class="wd-it locked" disabled title="拿到徽章「${esc(bName(badge))}」解鎖">${face(me, { wear: id, deco: "" })}<span>${ico("lock")}${esc(bName(badge))}</span></button>`,
    ).join("") +
    `</div>` +
    // 季節限定：這一季寫滿 15 篇日記就解鎖（看自己寫的）
    (() => {
      const nowSk = seasonKey(key(today())),
        nowI = +nowSk.split(":")[0],
        cnt = seasonCounts(me)[me + "|" + nowSk] || 0;
      return (
        `<div class="row between wd-sh"><b>季節限定</b><small class="sub">這一季寫滿 ${SEASON_NEED} 篇日記解鎖</small></div><div class="wd-items">` +
        SEASON_WEAR.map(([id, label, season], i) =>
          sg.has(id)
            ? `<button type="button" class="wd-it" data-wear="${id}" aria-pressed="${curL.includes(id)}">${face(me, { wear: id, deco: "" })}<span>${label}</span><em>${SLOT_NAME[WEAR_SLOT[id]]}</em></button>`
            : `<button type="button" class="wd-it locked${i === nowI ? " now" : ""}" disabled>${face(me, { wear: id, deco: "" })}<span>${i === nowI ? season : `${ico("lock")}${season}`}</span><em>${i === nowI ? `${cnt} / ${SEASON_NEED} 篇` : "限定"}</em>${i === nowI ? `<i class="wd-bar"><b style="width:${Math.min(100, (cnt / SEASON_NEED) * 100).toFixed(0)}%"></b></i>` : ""}</button>`,
        ).join("") +
        `</div>`
      );
    })();
  if (box._html === html) return;
  box._html = html;
  box.innerHTML = html; // esc-ok: 名字、徽章名稱都是程式裡固定的字
  box.querySelectorAll("[data-wear]").forEach(
    (b) =>
      (b.onclick = () => {
        // 點一件：沒戴就戴上（同一個位置原本那件拿下來），已經戴著就拿下來；「全部拿下」清空
        const id = b.dataset.wear,
          was = curL.includes(id),
          gone = id ? curL.find((w) => w !== id && WEAR_SLOT[w] === WEAR_SLOT[id]) : "",
          v = id ? (was ? curL.filter((w) => w !== id) : curL.filter((w) => w !== gone).concat(id)).join(",") : "",
          nameOfW = (w) => ([...WEAR, ...SEASON_WEAR].find((x) => x[0] === w) || [, ""])[1];
        saveWear(
          me,
          v,
          !id
            ? "配件都拿下來了"
            : was
              ? `${nameOfW(id)}拿下來了`
              : `戴上${nameOfW(id)}了${gone ? `（換掉${nameOfW(gone)}）` : ""}`,
          !!id && !was,
        );
      }),
  );
  const randBtn = box.querySelector("[data-wdrand]");
  if (randBtn)
    randBtn.onclick = () => {
      const slots = new Map();
      unlockedIds.forEach((id) => {
        const sl = WEAR_SLOT[id];
        if (sl) (slots.get(sl) || slots.set(sl, []).get(sl)).push(id);
      });
      const list = [...slots.values()];
      let next = "";
      for (let t = 0; t < 6; t++) {
        const pick = list.filter(() => Math.random() < 0.65);
        const chosen = (pick.length ? pick : [list[Math.floor(Math.random() * list.length)]]).map(
          (arr) => arr[Math.floor(Math.random() * arr.length)],
        );
        next = chosen.join(",");
        if (next !== cur) break;
      }
      if (!next && list.length) next = list[0][0];
      saveWear(me, next, "換上隨機穿搭了 ✨", true);
    };
  const clrBtn = box.querySelector("[data-wdclear]");
  if (clrBtn) clrBtn.onclick = () => cur && saveWear(me, "", "配件都拿下來了", false);
}
