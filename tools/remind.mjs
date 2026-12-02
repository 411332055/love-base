// 每天台灣時間 00:00 由 GitHub Actions 執行（GitHub 排程常會晚幾分鐘到半小時）：
//   今天是紀念日、生日或七夕、今天約好的願望、到期的時光膠囊 → 推播給兩個人；
//   今天輪到誰抽題、還沒抽 → 只推播給輪到的那個人；每月 1 號再檢查一次照片空間。
// 前一天打開網站時，網站自己會先提醒「明天是…」（那則用 x~remind~日期），這裡用另外的 id，兩則都會收到。
// 暗號從 GitHub Secret「ROOM_CODE」讀取，絕對不能寫進這個檔案或印到紀錄裡。
// 規則要跟網站程式（src/）的 specialOf() 一樣；LOVE_START、MILE_DAYS 直接從 src/ 讀，避免兩邊不同步。
import fs from "node:fs";
import * as wp from "web-push";
const webpush = wp.default || wp;

const ROOM = process.env.ROOM_CODE || "";
if (ROOM.length < 8) {
  console.log("沒有設定 ROOM_CODE（或長度不到 8），略過。");
  process.exit(0);
}

// 網站的程式拆在 src/ 裡，照檔名順序接起來
const srcDir = new URL("../src/", import.meta.url);
const app = fs
  .readdirSync(srcDir)
  .filter((f) => f.endsWith(".js"))
  .sort()
  .map((f) => fs.readFileSync(new URL(f, srcDir), "utf8"))
  .join("\n");
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const API_KEY = html.match(/apiKey:\s*"([^"]+)"/)[1];
const PROJECT = html.match(/projectId:\s*"([^"]+)"/)[1];
const ls = app.match(/const LOVE_START = new Date\((\d+),\s*(\d+),\s*(\d+)\)/);
const LOVE_START = new Date(Date.UTC(+ls[1], +ls[2], +ls[3]));
const MILE_DAYS = JSON.parse(app.match(/const MILE_DAYS = (\[[^\]]+\])/)[1]);
const NAMES = JSON.parse(app.match(/\bNAMES = (\[[^\]]+\])/)[1]);

const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/rooms/${encodeURIComponent(ROOM)}/done`;

// Firestore REST 的欄位格式轉成一般物件
function plain(v) {
  if (!v) return undefined;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("mapValue" in v) return fields(v.mapValue.fields || {});
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(plain);
  return undefined;
}
function fields(f) {
  return Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, plain(v)]));
}

const RAW = {};
async function loadDone() {
  const out = {};
  let token = "";
  do {
    const res = await fetch(`${BASE}?pageSize=300&key=${API_KEY}${token ? "&pageToken=" + token : ""}`);
    if (!res.ok) throw new Error("讀取資料失敗：HTTP " + res.status);
    const j = await res.json();
    for (const d of j.documents || []) {
      const id = decodeURIComponent(d.name.split("/").pop());
      out[id] = fields(d.fields);
      RAW[id] = d.fields || {}; // 原本的欄位格式（打包封存時原封不動搬過去，型別不會跑掉）
    }
    token = j.nextPageToken || "";
  } while (token);
  return out;
}

// 台灣時間的「今天」（排程晚到也沒關係：只要還是同一天，算出來的日期就一樣）
function todayTWDate() {
  const now = new Date(Date.now() + 8 * 3600e3);
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}
const keyOf = (d) => d.toISOString().slice(0, 10);

const LUNAR = new Intl.DateTimeFormat("zh-TW-u-ca-chinese", { month: "numeric", day: "numeric", timeZone: "UTC" });
function isQixi(dt) {
  const p = LUNAR.formatToParts(dt);
  return p.find((x) => x.type === "month")?.value === "7" && p.find((x) => x.type === "day")?.value === "7";
}

function specialOf(dt, birthdays) {
  const n = Math.round((dt - LOVE_START) / 864e5) + 1;
  if (n < 1) return null;
  const sameDay = dt.getUTCDate() === LOVE_START.getUTCDate();
  if (n > 1 && sameDay && dt.getUTCMonth() === LOVE_START.getUTCMonth()) {
    return { emo: "🎉", text: `${dt.getUTCFullYear() - LOVE_START.getUTCFullYear()} 週年` };
  }
  if (MILE_DAYS.includes(n) || (n >= 100 && n % 100 === 0)) return { emo: "🎊", text: `在一起第 ${n} 天` };
  const bd = NAMES.filter((who) => {
    const b = birthdays[who];
    return b && b.m === dt.getUTCMonth() + 1 && b.d === dt.getUTCDate();
  });
  if (bd.length) return { emo: "🎂", text: bd.join("、") + "的生日" };
  if (isQixi(dt)) return { emo: "🎋", text: "七夕情人節" };
  if (n > 1 && sameDay) {
    const months =
      (dt.getUTCFullYear() - LOVE_START.getUTCFullYear()) * 12 + dt.getUTCMonth() - LOVE_START.getUTCMonth();
    return { emo: "💝", text: `在一起滿 ${months} 個月` };
  }
  return null;
}

// 照片空間：每月 1 號（台灣時間）算一次原圖用了多少，超過 WARN_MB 就推播。
// 要讀完所有原圖（最多約 1 GB），所以一個月只做一次，免費額度（每月 10 GB 流量）用不完。
const WARN_MB = Number(app.match(/const WARN_MB = (\d+)/)[1]);
async function picsMB() {
  const base = BASE.replace(/\/done$/, "/pics");
  let total = 0,
    count = 0,
    token = "";
  do {
    const res = await fetch(
      `${base}?pageSize=30&mask.fieldPaths=img&key=${API_KEY}${token ? "&pageToken=" + token : ""}`,
    );
    if (!res.ok) throw new Error("讀取照片失敗：HTTP " + res.status);
    const j = await res.json();
    for (const d of j.documents || []) {
      total += (d.fields?.img?.stringValue || "").length;
      count++;
    }
    token = j.nextPageToken || "";
  } while (token);
  return { mb: Math.round(total / 1048576), count };
}

async function pushAll(cfg, subs, payload) {
  webpush.setVapidDetails("mailto:love-base@users.noreply.github.com", cfg.pub, cfg.d);
  let sent = 0;
  for (const s of subs) {
    try {
      await webpush.sendNotification({ endpoint: s.ep, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, {
        TTL: 12 * 3600,
      });
      sent++;
    } catch (e) {
      const dead = (e.statusCode === 404 || e.statusCode === 410) && s.id;
      console.log(
        `有一台裝置沒送到（${s.by || "?"} 的 ${s.dev || "裝置"}，HTTP ${e.statusCode || "?"}${dead ? "，已自動清掉失效訂閱" : ""}）`,
        process.env.DEBUG ? e.message : "",
      );
      if (dead) {
        try {
          await fetch(`${BASE}/${encodeURIComponent(s.id)}?key=${API_KEY}`, { method: "DELETE" });
        } catch {}
      }
    }
  }
  return sent;
}

async function markSent(id, date) {
  const now = new Date().toISOString();
  const body = { fields: { date: { stringValue: date }, by: { stringValue: "自動提醒" }, at: { stringValue: now } } };
  const res = await fetch(`${BASE}/${encodeURIComponent(id)}?key=${API_KEY}`, {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) console.log("記錄「已發過」失敗：HTTP " + res.status);
}

const done = await loadDone();
const birthdays = {};
for (const [id, v] of Object.entries(done)) if (id.startsWith("x~birthdays~")) birthdays[id.split("~")[2]] = v;

const cfg = done["x~push~cfg"];
const subs = Object.entries(done)
  .filter(([id, v]) => id.startsWith("x~push~") && id !== "x~push~cfg" && v.ep && v.p256dh && v.auth)
  .map(([id, v]) => ({ id, ...v }));
const canPush = !!(cfg && cfg.pub && cfg.d && subs.length);

// SLOT：GitHub「Run workflow」傳進來的時段。midnight（預設）＝下面原本的 00:00 提醒；
//   morning（09:00）＝一個月前／一年前的今天；evening（21:30）＝今天還沒寫日記或傳照片的人
const SLOT = process.env.SLOT || "midnight";
async function loadColl(name) {
  const out = [],
    base = BASE.replace(/\/done$/, "/" + name);
  let token = "";
  do {
    const res = await fetch(
      `${base}?pageSize=300&mask.fieldPaths=date&mask.fieldPaths=by&mask.fieldPaths=trashed&mask.fieldPaths=say&mask.fieldPaths=mood&mask.fieldPaths=funny&mask.fieldPaths=food&mask.fieldPaths=s1&mask.fieldPaths=s2&key=${API_KEY}${token ? "&pageToken=" + token : ""}`,
    );
    if (!res.ok) throw new Error(`讀取 ${name} 失敗：HTTP ` + res.status);
    const j = await res.json();
    for (const d of j.documents || []) out.push(fields(d.fields));
    token = j.nextPageToken || "";
  } while (token);
  return out.filter((x) => !x.trashed);
}
if (SLOT !== "midnight") {
  if (!canPush) {
    console.log("還沒有裝置開啟推播，略過。");
    process.exit(0);
  }
  const td = todayTWDate(),
    tk = keyOf(td),
    [diary, photos] = await Promise.all([loadColl("diary"), loadColl("photos")]),
    mdOf = (k) => `${+k.slice(5, 7)}/${+k.slice(8, 10)}`;
  if (SLOT === "morning") {
    // 跟網站「那年的今天」一樣：一年前（以上）同一天、一個月前同一天（那個月沒有這天就跳過）
    const slots = [];
    for (let y = td.getUTCFullYear() - 1; y >= LOVE_START.getUTCFullYear(); y--) {
      const d = new Date(Date.UTC(y, td.getUTCMonth(), td.getUTCDate()));
      if (d.getUTCDate() === td.getUTCDate() && d >= LOVE_START)
        slots.push([
          td.getUTCFullYear() - y === 1 ? "一年前的今天" : `${td.getUTCFullYear() - y} 年前的今天`,
          keyOf(d),
        ]);
    }
    const m = new Date(Date.UTC(td.getUTCFullYear(), td.getUTCMonth() - 1, td.getUTCDate()));
    if (m.getUTCDate() === td.getUTCDate() && m >= LOVE_START) slots.push(["一個月前的今天", keyOf(m)]);
    const hit = slots
      .map(([label, k]) => [label, k, diary.filter((e) => e.date === k), photos.filter((p) => p.date === k)])
      .find(([, , es, ps]) => es.length || ps.length);
    if (!hit) console.log(`今天（${tk}）沒有那年的今天。`);
    else if (done["x~remind~otd-" + tk]) console.log("那年的今天推播已經發過了。");
    else {
      const [label, k, es, ps] = hit,
        e = es.find((x) => x.say || x.mood || x.funny || x.food || x.s1 || x.s2),
        line = e ? String(e.say || e.mood || e.funny || e.food || e.s1 || e.s2).slice(0, 28) : "";
      const body =
        (es.length
          ? (line ? `${e.by}寫了「${line}」` : `你們寫了 ${es.length} 篇日記`) +
            (ps.length ? `，還有 ${ps.length} 張照片` : "")
          : `那天拍了 ${ps.length} 張照片`) + "，點進來一起回味";
      const sent = await pushAll(
        cfg,
        subs,
        JSON.stringify({ title: `📷 ${label}（${mdOf(k)}）`, body, url: "./#otd", tag: "otd-" + tk }),
      );
      console.log(`${label}（${k}）推播送出 ${sent} / ${subs.length} 台。`);
      if (sent) await markSent("x~remind~otd-" + tk, tk);
    }
    // 每月 1～3 號早上：有設定 Google 雲端每月自動備份（有過 x~backups~auto_），但這個月還沒有成功的紀錄 → 推播
    // 只推給複製過 Apps Script 程式的人（x~prefs~名字 的 bk）；沒有人標記過就兩個人都推
    const autos = Object.entries(done).filter(([id]) => id.startsWith("x~backups~auto_"));
    if (td.getUTCDate() <= 3 && autos.length) {
      const mk = tk.slice(0, 7),
        rid = "x~remind~bkmiss-" + mk,
        twMonth = (at) => {
          const t = new Date(at).getTime();
          return isNaN(t) ? "" : new Date(t + 8 * 3600e3).toISOString().slice(0, 7);
        };
      if (autos.some(([, v]) => twMonth(v.at) === mk)) console.log("這個月的自動備份已經完成。");
      else if (done[rid]) console.log("自動備份沒完成的提醒已經發過了。");
      else {
        const owners = NAMES.filter((n) => done["x~prefs~" + n]?.bk),
          to = owners.length ? subs.filter((x) => owners.includes(x.by)) : subs;
        const sent = await pushAll(
          cfg,
          to,
          JSON.stringify({
            title: "💾 這個月的自動備份還沒完成",
            body: "打開 Apps Script 的「Google 雲端每月自動備份」看一下執行紀錄",
            url: "./#bkBox",
            tag: "bkmiss-" + mk,
          }),
        );
        console.log(`自動備份沒完成提醒送出 ${sent} / ${to.length} 台。`);
        if (sent) await markSent(rid, tk);
      }
    }
  } else if (/^eve(2[123])$/.test(SLOT) || SLOT === "evening") {
    // 晚上 21:00／22:00／23:00 各跑一次：今天還沒寫日記、而且設定的時間是現在這個的人，只推給他自己
    // （提醒的是「日記」：只傳了照片也照樣提醒，內容換成「照片傳了，再寫幾句日記吧」）
    // （每個人在網站設定裡選，存在 x~prefs~名字 的 eve：off/21/22/23，沒設定＝21；舊的 evening 時段當 21 點）
    const hour = SLOT === "evening" ? "21" : SLOT.slice(3);
    const wrote = (n) => diary.some((e) => e.date === tk && e.by === n),
      pic = (n) => photos.some((p) => p.date === tk && p.by === n),
      xmas = td.getUTCMonth() === 11 && td.getUTCDate() <= 24;
    for (const n of NAMES) {
      const other = NAMES.find((x) => x !== n),
        id = `x~remind~eve-${n}-${tk}`,
        mine = subs.filter((s) => s.by === n);
      const pref = done["x~prefs~" + n]?.eve || "21";
      if (pref !== hour)
        console.log(`${n}設定的晚上提醒是 ${pref === "off" ? "不要" : pref + ":00"}，這次（${hour}:00）略過。`);
      else if (wrote(n)) console.log(`${n}今天已經寫日記了。`);
      else if (done[id]) console.log(`${n}的晚上提醒已經發過了。`);
      else if (!mine.length) console.log(`${n}的裝置沒有開推播，略過。`);
      else {
        const sent = await pushAll(
          cfg,
          mine,
          JSON.stringify({
            title: "📝 今天的日記還沒寫喔",
            body:
              (pic(n)
                ? "照片傳了，再寫幾句日記吧"
                : wrote(other)
                  ? `${other}今天已經寫好了，換你囉！`
                  : "花一分鐘記下今天吧") + (xmas ? "，聖誕樹還等你掛裝飾" : "，兩個人都完成，連續天數才會 +1"),
            url: "./#quests",
            tag: "eve-" + tk,
          }),
        );
        console.log(`${n}今天還沒寫日記，推播送出 ${sent} / ${mine.length} 台。`);
        if (sent) await markSent(id, tk);
      }
    }
  }
  process.exit(0);
}

const todayTW = new Date(Date.now() + 8 * 3600e3);
const todayKey = todayTW.toISOString().slice(0, 10);
const monthKey = todayTW.toISOString().slice(0, 7);
const spChkId = "x~remind~space-chk-" + monthKey;
if ((todayTW.getUTCDate() <= 3 && !done[spChkId]) || process.env.FORCE_SPACE) {
  try {
    const { mb, count } = await picsMB();
    console.log(`照片空間：${count} 張，約 ${mb} MB / 1024 MB（提醒門檻 ${WARN_MB} MB）。`);
    if (!done[spChkId]) await markSent(spChkId, monthKey);
    const sid = "x~remind~space-" + monthKey;
    if (mb >= WARN_MB && canPush && !done[sid]) {
      const left = Math.max(0, 1024 - mb);
      const sent = await pushAll(
        cfg,
        subs,
        JSON.stringify({
          title: `📦 照片空間用了 ${mb} MB`,
          body: `免費空間 1024 MB 只剩約 ${left} MB，記得先做完整備份，再決定要不要升級或搬照片`,
          url: "./#picBox",
          tag: "space-" + monthKey,
        }),
      );
      console.log(`照片空間提醒送出 ${sent} / ${subs.length} 台。`);
      if (sent) await markSent(sid, monthKey);
    }
  } catch (e) {
    console.log("照片空間檢查失敗：" + e.message);
  }
}

// 時光膠囊到期提醒：已到打開日期、未刪除且還沒發過推播的膠囊
const dueCaps = Object.entries(done)
  .filter(([id, v]) => id.startsWith("x~capsules~") && !v.trashed && v.openDate && v.openDate <= todayKey)
  .map(([id, v]) => ({ id: id.split("~")[2], ...v }))
  .filter((c) => !done["x~remind~cap-" + c.id]);
if (dueCaps.length && canPush) {
  const sent = await pushAll(
    cfg,
    subs,
    JSON.stringify({
      title: "💌 時光膠囊到時間打開了！",
      body: `有 ${dueCaps.length} 顆時光膠囊已經可以打開囉，快來看看當時寫了什麼`,
      url: "./#capsule",
      tag: "cap-" + todayKey,
    }),
  );
  console.log(`時光膠囊到期提醒（${dueCaps.length} 顆），推播送出 ${sent} / ${subs.length} 台。`);
  if (sent) {
    for (const c of dueCaps) await markSent("x~remind~cap-" + c.id, c.openDate);
  }
}

const td = todayTWDate(),
  tk = keyOf(td),
  md = `${td.getUTCMonth() + 1}/${td.getUTCDate()}`,
  sp = specialOf(td, birthdays);

// 約會計畫：今天有約會（x~dates~，還沒變成回憶的）就推播行程；舊的「願望約定日期」也一起算
// （網站前一天提醒「明天」用 plan-日期，這裡用 planday-日期）
const stopText = (st) => (st.t ? st.t + " " : "") + String(st.text || "").slice(0, 16);
const dates = Object.entries(done)
  .filter(([id, v]) => id.startsWith("x~dates~") && !v.trashed && !v.done && v.date === tk)
  .map(([, v]) => v);
const plans = Object.entries(done)
  .filter(([id, v]) => id.startsWith("x~wishes~") && !v.trashed && !v.done && v.plan === tk)
  .map(([, v]) => String(v.text || "").slice(0, 20));
if ((dates.length || plans.length) && canPush && !done["x~remind~planday-" + tk]) {
  const stops = dates.flatMap((d) => d.stops || []);
  const body = dates.length
    ? `今天（${md}）${dates.map((d) => (d.title ? `「${String(d.title).slice(0, 16)}」` : "")).join("")}` +
      (stops.length
        ? `：${stops.slice(0, 4).map(stopText).join(" → ")}${stops.length > 4 ? " …" : ""}`
        : "，行程還沒排，一起排一下吧")
    : `今天（${md}）約好要${plans.map((t) => `「${t}」`).join("、")}，完成後記得打勾`;
  const sent = await pushAll(
    cfg,
    subs,
    JSON.stringify({
      title: dates.length ? "🗓️ 今天要約會！" : "📅 今天約好了！",
      body,
      url: "./#wishes",
      tag: "planday-" + tk,
    }),
  );
  console.log(
    `今天（${tk}）有 ${dates.length} 個約會、${plans.length} 個約好的願望，推播送出 ${sent} / ${subs.length} 台。`,
  );
  if (sent) await markSent("x~remind~planday-" + tk, tk);
}

// 抽題：今天輪到的人（跟網站 turnOf() 一樣，寒冰、夏夏隔天輪）還沒抽，就只推播給他
const turn = NAMES[Math.floor(td.getTime() / 864e5) % 2];
const dayOfTW = (iso) => (iso ? new Date(new Date(iso).getTime() + 8 * 3600e3).toISOString().slice(0, 10) : "");
const drawn = Object.entries(done).some(
  ([id, v]) => id.startsWith("x~rounds~") && !v.trashed && (v.day || dayOfTW(v.at)) === tk,
);
const turnSubs = subs.filter((s) => s.by === turn);
if (drawn) console.log(`今天（${tk}）已經抽過題了。`);
else if (done["x~remind~draw-" + tk]) console.log(`今天（${tk}）的抽題提醒已經發過了。`);
else if (!cfg || !turnSubs.length) console.log(`今天輪到${turn}抽題，但他的裝置沒有開推播，略過。`);
else {
  const sent = await pushAll(
    cfg,
    turnSubs,
    JSON.stringify({
      title: "🎲 今天輪到你抽題囉",
      body: "新的一天開始了！抽一題今天的題目，兩個人都答完就會揭曉",
      url: "./#draw",
      tag: "draw-" + tk,
    }),
  );
  console.log(`今天輪到${turn}抽題，推播送出 ${sent} / ${turnSubs.length} 台。`);
  if (sent) await markSent("x~remind~draw-" + tk, tk);
}

// 紀念日、生日、七夕：今天就是那天（網站前一天的「明天是…」用 x~remind~日期，這裡用 day-日期）
if (!sp) console.log(`今天（${tk}）不是特別的日子。`);
else if (done["x~remind~day-" + tk]) console.log(`今天（${tk}）的紀念日推播已經發過了。`);
else if (!canPush) console.log("還沒有裝置開啟推播，略過。");
else {
  const sent = await pushAll(
    cfg,
    subs,
    JSON.stringify({
      title: `${sp.emo} 今天是${sp.text}！`,
      body: `${sp.emo} 今天（${md}）是${sp.text}，一起好好過這一天 💕`,
      url: "./#calendar",
      tag: "day-" + tk,
    }),
  );
  console.log(`今天（${tk}）是${sp.text}，推播送出 ${sent} / ${subs.length} 台。`);
  if (sent) await markSent("x~remind~day-" + tk, tk);
}

// 清掉 40 天前的「已經發過」記號（每天會多好幾筆、之後用不到；網站每次打開都要讀全部，越多越慢、也越吃免費額度）。
// 時光膠囊的 cap-膠囊id 要一直留著（不然到期提醒會重發）。順便印出資料筆數，方便看有沒有長太快。
{
  const cutoff = keyOf(new Date(td.getTime() - 40 * 864e5));
  const all = Object.keys(done),
    old = Object.entries(done).filter(
      ([id, v]) => id.startsWith("x~remind~") && !id.startsWith("x~remind~cap-") && v.date && String(v.date) < cutoff,
    );
  // 以前版本留下、現在沒在用的資料（2026-11-10 第一版抽題同步用的 draw-state）
  for (const id of ["draw-state"])
    if (done[id]) {
      const r = await fetch(`${BASE}/${encodeURIComponent(id)}?key=${API_KEY}`, { method: "DELETE" });
      console.log(`刪掉舊版留下的 ${id}：${r.ok ? "成功" : "失敗 HTTP " + r.status}`);
    }
  let n = 0;
  for (const [id] of old) {
    const res = await fetch(`${BASE}/${encodeURIComponent(id)}?key=${API_KEY}`, { method: "DELETE" });
    if (res.ok) n++;
  }
  const kinds = {},
    odd = [];
  for (const id of all) {
    const k = (id.startsWith("x~") && id.split("~")[1]) || "?";
    kinds[k] = (kinds[k] || 0) + 1;
    if (k === "?") odd.push(id.slice(0, 40));
  }
  // 名稱不是 x~種類~id 的資料（網站不會讀到）：只印名稱，方便判斷是不是以前測試留下的
  if (odd.length) console.log("格式不對的資料：" + odd.join("、"));
  console.log(
    `資料：done 共 ${all.length} 筆（${Object.entries(kinds)
      .sort((a, b) => b[1] - a[1])
      .map(([k, c]) => `${k} ${c}`)
      .join("、")}）；清掉 ${n} / ${old.length} 筆 40 天前的提醒記號。`,
  );
}

// 每月封存：60 天前、之後不會再改的紀錄（今天有寫、加分、抽題過關、抽題、回答）一個月打包成一筆 x~arch~YYYY-MM，
// 原本那幾百筆刪掉。網站讀到時會攤開（src/ 的 unpackArch），XP、連續天數、紀錄、回顧都跟原本一樣。
// 安全順序：先把這個月的封存寫好（連同已經在封存裡的），再讀回來確認每一筆都在，才刪原本的；中途失敗就什麼都不刪。
{
  const KINDS = ["wrote", "bonus", "passed", "rounds", "answers"];
  const before = keyOf(new Date(td.getTime() - 60 * 864e5)).slice(0, 7); // 這個月份（不含）以前的整月才封存
  const monthOf = (v) => String(v.date || v.day || dayOfTW(v.at) || "").slice(0, 7);
  const groups = {};
  for (const [id, v] of Object.entries(done)) {
    const [, kind, ...rest] = id.split("~");
    if (!KINDS.includes(kind) || !rest.length || v.trashed) continue;
    const m = monthOf(v);
    if (!/^\d{4}-\d{2}$/.test(m) || m >= before) continue;
    (groups[m] = groups[m] || []).push([kind + "~" + rest.join("~"), id]);
  }
  for (const [m, list] of Object.entries(groups)) {
    const aid = "x~arch~" + m,
      items = { ...(RAW[aid]?.items?.mapValue?.fields || {}) };
    for (const [k, id] of list) items[k] = { mapValue: { fields: RAW[id] } };
    const body = JSON.stringify({ fields: { month: { stringValue: m }, items: { mapValue: { fields: items } } } });
    const bytes = Buffer.byteLength(body, "utf8");
    if (bytes > 800000) {
      console.log(`封存 ${m} 太大（${Math.round(bytes / 1024)} KB），這次先不打包。`);
      continue;
    }
    const w = await fetch(`${BASE}/${encodeURIComponent(aid)}?key=${API_KEY}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body,
    });
    if (!w.ok) {
      console.log(`封存 ${m} 寫入失敗（HTTP ${w.status}），原本的紀錄都不動。`);
      continue;
    }
    const back = await fetch(`${BASE}/${encodeURIComponent(aid)}?key=${API_KEY}`).then((r) => (r.ok ? r.json() : null));
    const got = back?.fields?.items?.mapValue?.fields || {};
    if (!list.every(([k]) => got[k])) {
      console.log(`封存 ${m} 讀回來少了東西，原本的紀錄都不動。`);
      continue;
    }
    let n = 0;
    for (const [, id] of list) {
      const r = await fetch(`${BASE}/${encodeURIComponent(id)}?key=${API_KEY}`, { method: "DELETE" });
      if (r.ok) n++;
    }
    console.log(`封存 ${m}：打包 ${list.length} 筆（封存裡共 ${Object.keys(got).length} 筆），刪掉原本的 ${n} 筆。`);
  }
  if (!Object.keys(groups).length) console.log(`沒有要封存的（${before} 以前的整月才會打包）。`);
}
