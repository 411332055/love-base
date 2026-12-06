/* ===== 回憶書、離線重連、新版吊牌、想你彈窗與週回顧 ===== */
// 回憶書：每月總結與年度總結（年度從 11/4 起算，每滿一年是一冊）
let bookMode = "month";
function bookCount() {
  let n = 1;
  while (new Date(LOVE_START.getFullYear() + n, LOVE_START.getMonth(), LOVE_START.getDate()) <= today()) n++;
  return n;
}
function bookMonths() {
  const list = [];
  const earliest = [
    key(LOVE_START).slice(0, 7),
    ...entries.map((e) => String(e.date).slice(0, 7)),
    ...calAllPhotos().map((p) => String(p.date).slice(0, 7)),
  ]
    .filter((m) => /^\d{4}-\d{2}$/.test(m))
    .sort()[0];
  const [y0, m0] = earliest.split("-").map(Number);
  const start = new Date(y0, m0 - 1, 1);
  const nowM = key(today()).slice(0, 7);
  for (let d = start; key(d).slice(0, 7) <= nowM; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    list.push(key(d).slice(0, 7));
  }
  if (!list.length) list.push(nowM);
  return list.reverse();
}
function bookSay(e) {
  return briefText(
    e.say ||
      (e.s1 || e.s2 ? `今天雖然${e.s1 || "＿＿"}，但因為有你${e.s2 || "＿＿"}。` : "") ||
      e.mood ||
      e.funny ||
      "",
  );
}
function bookSummaryData(es, ps, inR) {
  const rated = es.filter((e) => e.happy);
  const avg = rated.length ? (rated.reduce((s, e) => s + +e.happy, 0) / rated.length).toFixed(1) : "—";
  const doneWishes = store.wishes.filter((w) => w.done && inR(w.doneDate));
  const esIds = new Set(es.map((e) => e.id));
  const tiles = [
    ["日記", es.length + " 篇"],
    ["照片", ps.length + " 張"],
    ["一起完成", togetherDays().filter(inR).length + " 天"],
    ["抽題過關", store.rounds.filter((r) => inR(roundDay(r)) && pairOf(r.id).length >= need()).length + " 題"],
    ["達成願望", doneWishes.length + " 個"],
    [
      "想你",
      [...missDays()].filter(([d]) => inR(d)).reduce((s, [, o]) => s + Object.values(o).reduce((a, c) => a + c, 0), 0) +
        " 次",
    ],
    ["抱抱", store.hugs.filter((h) => h.backAt && inR(dayOf(h.backAt))).length + " 次"],
    ["回應貼圖", store.replies.filter((r) => esIds.has(r.entry)).length + " 則"],
    ["平均幸福", avg],
  ];
  const best = [...rated].sort((x, y) => y.happy - x.happy || String(y.date).localeCompare(String(x.date)))[0];
  const hasActivity =
    es.length || ps.length || doneWishes.length || tiles.some(([k, v]) => k !== "平均幸福" && parseInt(v, 10) > 0);
  return { tiles, best, doneWishes, hasActivity };
}
function renderBookShell(title, sub, range, summary, bodyHtml) {
  const { tiles, best, doneWishes } = summary;
  const wishesHtml = doneWishes.length
    ? `<article class="entry book-m"><header><b>達成的願望</b><span>${doneWishes.length} 個</span></header>` +
      doneWishes
        .map((w) => `<div>${ico("check")}${esc(w.text)} <small>(${esc(w.doneDate || "")})</small></div>`)
        .join("") +
      `</article>`
    : "";
  $("bookBody").innerHTML =
    `<div class="book-cover"><b>${title}</b><span>${sub}</span><span>${range}</span></div>` +
    `<div class="stats">${tiles.map(statTile).join("")}</div>` +
    `${best ? `<div class="note">${ico("star")}最幸福的一天：${esc(shortDate(best.date))}（${esc(best.happy)}/10）${esc(bookSay(best))}</div>` : ""}` +
    `${bodyHtml}${wishesHtml}`;
}
function renderMonthBook() {
  const pick = $("bookMonth");
  const months = bookMonths();
  const keep = months.includes(pick.value) ? pick.value : months[0];
  pick.innerHTML = months
    .map((m) => {
      const [yy, mm] = m.split("-").map(Number);
      return `<option value="${m}">${yy} 年 ${mm} 月</option>`;
    })
    .join("");
  pick.value = keep;
  const [yy, mm] = keep.split("-").map(Number);
  const a = key(new Date(yy, mm - 1, 1));
  const b = key(new Date(yy, mm, 0));
  const inR = (k) => String(k).startsWith(keep);
  loadCalPhotos(keep);
  const es = entries.filter((e) => inR(e.date)).sort((x, y) => String(x.date).localeCompare(String(y.date)));
  const ps = calAllPhotos()
    .filter((p) => inR(p.date))
    .sort(byAt);
  const summary = bookSummaryData(es, ps, inR);
  if (!summary.hasActivity) {
    $("bookBody").innerHTML = '<div class="empty">這個月還沒有回憶，寫下第一篇日記吧。</div>';
    return;
  }
  const photosHtml = ps.length
    ? `<article class="entry book-m"><header><b>這個月的照片</b><span>共 ${ps.length} 張</span></header>` +
      `<div class="wall-grid">${ps
        .slice(0, 6)
        .map((p) => photoBtn(p, ""))
        .join("")}</div></article>`
    : "";
  const quotes = [];
  for (const n of NAMES) {
    const mine = es.filter((e) => e.by === n && bookSay(e)).sort((x, y) => (y.happy || 0) - (x.happy || 0));
    quotes.push(...mine.slice(0, 2));
  }
  const extraQuotes = es.filter((e) => bookSay(e) && !quotes.includes(e)).slice(-2);
  const seenSay = new Set(); // 同一句話只放一次（兩篇日記剛好寫一樣的字時）
  const shownQuotes = [...quotes, ...extraQuotes]
    .filter((e) => !seenSay.has(bookSay(e)) && seenSay.add(bookSay(e)))
    .slice(0, 4);
  const quotesHtml = shownQuotes.length
    ? `<article class="entry book-m"><header><b>這個月寫給彼此的話</b></header>` +
      shownQuotes
        .map(
          (e) =>
            `<blockquote>${esc(bookSay(e))}<br><small>${esc(e.by || "")} · ${esc(shortDate(e.date))}</small></blockquote>`,
        )
        .join("") +
      `</article>`
    : "";
  const funs = es.filter((e) => e.funny).slice(-3);
  const funsHtml = funs.length
    ? `<article class="entry book-m"><header><b>這個月好笑的事</b></header>` +
      funs
        .map(
          (e) =>
            `<div>${ico("smile")}${esc(e.funny)} <small>(${esc(e.by || "")} · ${esc(shortDate(e.date))})</small></div>`,
        )
        .join("") +
      `</article>`
    : "";
  renderBookShell(
    `${yy} 年 ${mm} 月`,
    "月底總結",
    `${fullDate(a)} ～ ${fullDate(b)}`,
    summary,
    `${photosHtml}${quotesHtml}${funsHtml}`,
  );
  // 這個日曆月裡開始的「第 N 個月」（11/4～12/3 算 11 月的），有開始了就可以播
  const lm = (yy - LOVE_START.getFullYear()) * 12 + mm - 1 - LOVE_START.getMonth() + 1;
  if (lm >= 1 && loveMonthStart(lm) <= today())
    $("bookBody")
      .querySelector(".book-cover")
      ?.insertAdjacentHTML(
        "afterend",
        `<button class="btn rc-open" type="button" data-recap="0" data-recapm="${lm}">${ico("play")}播放第 ${lm} 個月的回顧</button>`,
      );
}
function renderYearBook() {
  const pick = $("bookYear");
  const years = bookCount();
  const keep = +pick.value || years;
  pick.innerHTML = [...Array(years)].map((_, i) => `<option value="${i + 1}">第 ${i + 1} 年</option>`).join("");
  pick.value = keep;
  const y0 = LOVE_START.getFullYear() + keep - 1;
  const m0 = LOVE_START.getMonth();
  const d0 = LOVE_START.getDate();
  const from = new Date(y0, m0, d0);
  const to = addDays(new Date(y0 + 1, m0, d0), -1);
  const a = key(from);
  const b = key(to);
  const inR = (k) => String(k) >= a && String(k) <= b;
  const months = [];
  for (
    let d = new Date(y0, m0, 1);
    key(d).slice(0, 7) <= b.slice(0, 7);
    d = new Date(d.getFullYear(), d.getMonth() + 1, 1)
  )
    months.push(key(d).slice(0, 7));
  const nowM = key(today()).slice(0, 7);
  months.filter((m) => m <= nowM).forEach((m) => loadCalPhotos(m));
  const es = entries.filter((e) => inR(e.date)).sort((x, y) => String(x.date).localeCompare(String(y.date)));
  const ps = calAllPhotos()
    .filter((p) => inR(p.date))
    .sort(byAt);
  const summary = bookSummaryData(es, ps, inR);
  if (!summary.hasActivity) {
    $("bookBody").innerHTML = '<div class="empty">這一年還沒有回憶，寫下第一篇日記吧。</div>';
    return;
  }
  const dayN = Math.round((Math.min(to, today()) - from) / 864e5) + 1;
  const pages = months
    .map((m) => {
      const me = es.filter((e) => e.date.startsWith(m));
      const mp = ps.filter((p) => p.date.startsWith(m));
      if (!me.length && !mp.length) return "";
      const top = [...me].filter(bookSay).sort((x, y) => (y.happy || 0) - (x.happy || 0))[0];
      const fun = me.filter((e) => e.funny).slice(-1)[0];
      const [yy, mm] = m.split("-").map(Number);
      return (
        `<article class="entry book-m"><header><b>${yy} 年 ${mm} 月</b><span>${me.length} 篇日記 · ${mp.length} 張照片</span>` +
        `</header>${
          mp.length
            ? `<div class="wall-grid">${mp
                .slice(0, 3)
                .map((p) => photoBtn(p, ""))
                .join("")}</div>`
            : ""
        }` +
        `${top ? `<blockquote>${esc(bookSay(top))}<br><small>${esc(top.by || "")} · ${esc(shortDate(top.date))}</small></blockquote>` : ""}` +
        `${fun ? `<div>${ico("smile")}${esc(fun.funny)} <small>(${esc(fun.by || "")})</small></div>` : ""}</article>`
      );
    })
    .join("");
  renderBookShell(`第 ${keep} 年`, `一起走過 ${dayN} 天`, `${fullDate(a)} ～ ${fullDate(b)}`, summary, pages);
  // 回顧按鈕放在封面下面，一打開就看得到
  $("bookBody")
    .querySelector(".book-cover")
    .insertAdjacentHTML(
      "afterend",
      `<button class="btn rc-open" type="button" data-recap="${keep}">${ico("play")}播放這一年的回顧</button>`,
    );
}
function renderBook() {
  if (!$("book").classList.contains("open")) return;
  $("bookMonth").hidden = bookMode !== "month";
  $("bookYear").hidden = bookMode !== "year";
  document.querySelectorAll("#bookMode button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.m === bookMode));
  });
  if (bookMode === "month") renderMonthBook();
  else renderYearBook();
}
document.querySelectorAll("#bookMode button").forEach((b) => {
  b.onclick = () => {
    bookMode = b.dataset.m;
    renderBook();
  };
});
$("bookMonth").onchange = renderBook;
$("bookYear").onchange = renderBook;
$("bookPrint").onclick = () => window.print();

// 離線與雲端同步狀態指示
// 上面的黃色離線橫條已經說明「先存在手機、有網路時自動同步」，標題下的狀態只寫「離線中」，不重複
const OFFLINE_TEXT = "離線中";
const pendingSync = { done: false, diary: false, photos: false };
const syncBroken = { done: false, diary: false, photos: false };
let resubscribeBroken = null;
let wasOffline = !navigator.onLine;
function syncOfflineBar() {
  const bar = $("offlineBar"),
    txt = $("offlineBarText");
  if (txt)
    txt.textContent =
      offlineQueued > 0
        ? `目前離線 · 已暫存 ${offlineQueued} 筆，連上網路會自動同步`
        : "網路休息中，資料先存在手機，有網路時自動同步";
  if (bar) bar.hidden = navigator.onLine;
}
document.addEventListener("click", (ev) => {
  if (!ev.target.closest("#offlineRetry")) return;
  if (!navigator.onLine) toast("目前還是沒有網路，連上後會自動同步");
  else reconnect(true);
});
syncOfflineBar();
function hasActiveUpload() {
  return !!(uploading || diaryUp || pendingWrites > 0 || pendingSync.done || pendingSync.diary || pendingSync.photos);
}
function hasBrokenSync() {
  return !!(syncBroken.done || syncBroken.diary || syncBroken.photos);
}
function updateSyncStatus() {
  syncOfflineBar();
  if (!db) return;
  if (!navigator.onLine) {
    $("status").textContent = OFFLINE_TEXT;
    return;
  }
  if (hasBrokenSync()) {
    $("status").textContent = "同步中斷 · 點這裡重新連線";
    return;
  }
  if (hasActiveUpload()) {
    $("status").innerHTML =
      ico("hourglass") + (pendingWrites > 1 ? `正在傳上雲端（${pendingWrites} 筆）…` : "正在傳上雲端…");
    return;
  }
  if (dataReady)
    $("status").innerHTML =
      `<i class="sync-dot"></i>兩人同步中${ico("check")}<span class="st-re" aria-hidden="true">${ico("refresh")}</span>`;
}
window.addEventListener("offline", () => {
  wasOffline = true;
  updateSyncStatus();
});
// 手機把網站放到背景一段時間後，Android 會讓即時連線睡著，切回來時可能一直停在舊資料。
// 回到前景、網路恢復、或點最上面的同步狀態時，重新接一次線（只會重抓有變動的資料）。
// 如果正在上傳照片或還有資料在排隊傳上雲端，非手動觸發時先不強制斷線重連，避免打斷上傳。
let hiddenAt = 0,
  reconnecting = false;
function reconnect(force) {
  if (!db || !navigator.onLine) return;
  if (hasBrokenSync() && resubscribeBroken) resubscribeBroken();
  if (reconnecting) return;
  if (!force && hasActiveUpload()) {
    updateSyncStatus();
    return;
  }
  const fs = firebase.firestore();
  if (typeof fs.disableNetwork !== "function") return;
  reconnecting = true;
  $("status").innerHTML = ico("refresh") + "正在更新…";
  fs.disableNetwork()
    .then(() => fs.enableNetwork())
    .catch(() => {})
    .finally(() => {
      reconnecting = false;
      setTimeout(updateSyncStatus, 1200);
      if (force) {
        retryFailedCalPhotos();
        toast("重新同步好了 🔄");
      }
    });
}
// 下拉更新用：真的跟雲端重新接一次線，等雲端回話才算完成（回傳 false＝沒網路）；最多等 8 秒
function syncNow() {
  return new Promise((res) => {
    if (!db || !navigator.onLine) return res(false);
    const fs = firebase.firestore(),
      tmo = setTimeout(() => res(true), 8000),
      done = (ok) => (clearTimeout(tmo), res(ok));
    if (typeof fs.disableNetwork !== "function" || reconnecting || hasActiveUpload())
      return setTimeout(() => done(true), 600);
    reconnecting = true;
    $("status").innerHTML = ico("refresh") + "正在更新…";
    fs.disableNetwork()
      .then(() => fs.enableNetwork())
      // 跟雲端要一筆資料（強制從雲端拿）：回來了就代表線接通、即時同步也跟上了
      .then(() => db.collection("done").limit(1).get({ source: "server" }))
      .then(
        () => new Promise((r) => setTimeout(r, 250)), // 讓剛到的新資料先畫上去
        () => {},
      )
      .finally(() => {
        reconnecting = false;
        setTimeout(updateSyncStatus, 300);
        done(navigator.onLine);
      });
  });
}
window.addEventListener("online", () => {
  if (wasOffline) {
    wasOffline = false;
    if (offlineQueued > 0 && pendingWrites === 0) {
      const n = offlineQueued;
      offlineQueued = 0;
      toast(`已重新連線，剛剛暫存的 ${n} 筆都已同步給對方 🔄`, 3800);
    } else if (offlineQueued > 0) {
      toast(`已重新連線，正在把暫存的 ${offlineQueued} 筆同步給對方 🔄`);
    } else {
      toast("已重新連線，正在同步 🔄");
    }
  }
  updateSyncStatus();
  reconnect();
  retryFailedCalPhotos();
  flushPendingPushes();
  if (!$("lightbox").hidden && lbId && !lbFull) loadLbFull(lbId);
});
$("status").addEventListener("click", () => reconnect(true));
$("status").addEventListener("keydown", (ev) => {
  if (ev.key === "Enter" || ev.key === " ") {
    ev.preventDefault();
    reconnect(true);
  }
});

// 跨午夜 00:00 或從手機背景切回時自動換日
let lastDayKey = key(today());
function checkRollover() {
  const nk = key(today());
  if (nk === lastDayKey) return;
  const oldKey = lastDayKey;
  lastDayKey = nk;
  if (!editId && $("dDate").value === oldKey) $("dDate").value = nk;
  const minCap = key(addDays(today(), 1));
  $("capDate").min = minCap;
  if ($("capDate").value && $("capDate").value < minCap) $("capDate").value = minCap;
  if (calDay === oldKey) {
    calDay = nk;
    calMonth = nk.slice(0, 7);
  }
  renderAll();
  maybeDayParty(); // 開著網站跨過午夜：新的一天是特別的日子也會慶祝
}
let swReg = null;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) hiddenAt = Date.now();
  else {
    checkRollover();
    if (dataReady) {
      origWarm();
      setTimeout(prefetchPartnerOrigs, 8000);
      setTimeout(prefetchRecentPics, 15000);
    }
    // 回到 App 時正停在日記頁：剛剛背景收到的對方日記／照片算看過
    if (view === "quests" && db && dataReady && (partnerNew().diary.length || partnerNew().pics.length)) {
      markPartnerSeen(phWho === "other" ? "all" : "diary");
      renderAll();
    }
    if (hiddenAt && Date.now() - hiddenAt > 15000) {
      reconnect();
      if (swReg && navigator.onLine) swReg.update().catch(() => {});
    }
  }
});
window.addEventListener("focus", checkRollover);
setInterval(() => {
  checkRollover();
  // 跨過傍晚 6 點：今天有約會的話，今天頁的「補回憶」提醒要跳出來
  const h = new Date().getHours();
  if (h !== checkRollover.lastH) {
    checkRollover.lastH = h;
    if (h === 18 && dataReady) renderPlanNudge();
  }
}, 30000);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker
    .register("sw.js")
    .then((reg) => {
      swReg = reg;
    })
    .catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) return;
    showUpdateBar();
  });
}
if ($("updateNow")) {
  $("updateNow").onclick = () => {
    if ($("updateBar").dataset.done) return hideUpdatedBar();
    if (busyOps > 0 || (navigator.onLine && hasActiveUpload())) {
      toast("正在上傳資料，等上方顯示「兩人同步中」再更新喔");
      return;
    }
    // 跟下拉更新同一段動畫：吊著晃 → 換新版 → 彈上去
    window.__ptrRun ? window.__ptrRun() : location.reload();
  };
}
// 這一版改了什麼：寫在 news.json（每次換版本號時順便改一句，15 個字以內），有網路就拿伺服器上最新的
function whatsNew() {
  return fetch("news.json?t=" + Date.now(), { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (j && typeof j.text === "string" ? j.text.trim().slice(0, 30) : ""))
    .catch(() => "");
}
// 換好新版：同一塊吊牌再掉下來一次，寫「更新好了」和這版改了什麼；6 秒後自己收起來，按「好」也會收
let ubDoneTimer = 0;
function ubText(title, small, btn) {
  const t = $("updateBar").querySelector(".ub-t"),
    sm = document.createElement("small");
  t.textContent = title;
  sm.textContent = small;
  t.append(sm);
  $("updateNow").textContent = btn;
}
function showUpdatedBar(text) {
  const bar = $("updateBar");
  if (!bar || window.__updReady) return toast("更新好了：" + text, 4200);
  bar.dataset.done = "1";
  bar.classList.remove("ub-out", "ub-pull");
  const pals = bar.querySelector(".ub-pals");
  if (pals) pals.innerHTML = face(NAMES[0], { mood: "love" }) + face(NAMES[1], { mood: "love" }); // esc-ok: 自己畫的角色
  ubText("更新好了", "新：" + text, "好");
  bar.hidden = false;
  clearTimeout(ubDoneTimer);
  ubDoneTimer = setTimeout(hideUpdatedBar, 6000);
}
function ubReset() {
  delete $("updateBar").dataset.done;
  ubText("基地有新版了", "點一下或往下拉", "更新");
}
function hideUpdatedBar() {
  const bar = $("updateBar");
  clearTimeout(ubDoneTimer);
  if (!bar || !bar.dataset.done || bar.hidden) return;
  bar.classList.add("ub-out");
  setTimeout(() => {
    if (!bar.dataset.done) return;
    bar.hidden = true;
    bar.classList.remove("ub-out", "ub-pull");
    ubReset();
  }, 320);
}
// 有新版本：上面掉下一塊用兩條繩子吊著的牌子，兩個小人在上面很興奮（改了什麼等更新好才說，只講一次）
function showUpdateBar() {
  window.__updReady = true;
  const bar = $("updateBar");
  if (bar && bar.dataset.done) {
    // 「更新好了」的牌子還掛著又來了新版：換回「有新版」
    clearTimeout(ubDoneTimer);
    ubReset();
    bar.hidden = true;
  }
  if (!bar || !bar.hidden) return;
  const pals = bar.querySelector(".ub-pals");
  if (pals) pals.innerHTML = face(NAMES[0], { mood: "excited" }) + face(NAMES[1], { mood: "excited" }); // esc-ok: 自己畫的角色
  bar.hidden = false;
}
window.__showUpdate = showUpdateBar;
let capEditing = "";
// 想你（以前叫討抱抱）：功能表點了或按住首頁的「想你」跳出卡片；可以點常用的話，或自己寫一句；已經在等對方時改成顯示等待中、可以收回
function renderHugPop() {
  const me = myName(),
    other = NAMES.find((n) => n !== me) || "對方",
    mine = store.hugs.find((h) => h.by === me && !h.backAt);
  $("hugHint").textContent = mine ? `等${other}抱你回來…` : `想跟${other}說什麼？`;
  $("hugAsk").hidden = !!mine;
  $("hugWait").hidden = !mine;
  if (mine)
    $("hugWait").innerHTML =
      `${mine.text ? `<p class="hug-said">「${esc(mine.text)}」</p>` : ""}<p class="sub">${other}抱你之後，今天頁會告訴你。</p>` +
      `<button class="btn ghost" type="button" data-hugcancel="${esc(mine.id)}">收回</button>`;
  const v = $("hugText").value.trim();
  $("hugChips")
    .querySelectorAll("[data-hugchip]")
    .forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.hugchip === v)));
}
// 功能表的「每月回顧」：播最近滿的那個月（還沒滿一個月就播到今天為止的第 1 個月）
$("monthRecapBtn").onclick = () => {
  setTimeout(() => openRecap(0, monthsDone() || 1), 120);
};
$("hugChips").addEventListener("click", (ev) => {
  const c = ev.target.closest("[data-hugchip]");
  if (!c) return;
  const t = $("hugText");
  t.value = t.value.trim() === c.dataset.hugchip ? "" : c.dataset.hugchip;
  sliderTick();
  renderHugPop();
});
$("hugText").addEventListener("input", renderHugPop);
$("hugWait").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-hugcancel]");
  if (!b) return;
  const id = b.dataset.hugcancel;
  if (!confirmTap(b, "確定收回？再按一次", "收回")) return;
  // 跟今天頁抱抱卡上的「收回」用同一套
  document.querySelector(`#hugState [data-hugcancel="${CSS.escape(id)}"]`)?.click();
  closePop("hugPop");
});
$("photoCapClose").onclick = () => {
  capEditing = "";
  renderTodayPhotos();
};
$("photoCapForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const targetId = capEditing,
    m = myPhotos(key(today())).find((p) => p.id === targetId) || myPhoto(key(today())),
    v = $("photoCap").value.trim();
  capEditing = "";
  if (m && v !== (m.cap || "")) {
    const old = m.cap;
    m.cap = v;
    [photos, calPhotos].forEach((l) => {
      const x = l.find((y) => y.id === m.id);
      if (x) x.cap = v;
    });
    try {
      await commit(db.collection("photos").doc(m.id).update({ cap: v }));
      toast("寫好了 ✏️");
    } catch (e) {
      [photos, calPhotos].forEach((l) => {
        const x = l.find((y) => y.id === m.id);
        if (x) x.cap = old;
      });
      toast(NOSAVE);
    }
  }
  renderAll();
});

const bonusSyncing = new Set();
function syncDiaryMarks() {
  if (!db || !dataReady) return;
  [...entries, ...trash.diary]
    .filter((e) => e.by && e.date)
    .sort(byAt)
    .forEach((e) => {
      const id = e.date + "_" + e.by,
        tag = "w" + id;
      if (store.wrote.some((w) => w.id === id) || bonusSyncing.has(tag)) return;
      bonusSyncing.add(tag);
      xRef("wrote", id)
        .set({ date: e.date, by: e.by, at: e.at })
        .catch(() => bonusSyncing.delete(tag));
    });
}
function syncPhotoBonus() {
  if (!db || !dataReady) return;
  photos
    .filter((p) => !p.entry && p.by)
    .forEach((p) => {
      const id = p.date + "_" + p.by;
      if (store.bonus.some((b) => b.id === id) || bonusSyncing.has(id)) return;
      bonusSyncing.add(id);
      xRef("bonus", id)
        .set({ date: p.date, xp: PHOTO_BONUS, by: p.by, at: p.at || nowIso() })
        .catch(() => bonusSyncing.delete(id));
    });
  // 將先前因學校網路不穩而誤用的補簽卡自動轉為當日雙人打卡並退還補簽卡
  store.fixes
    .filter((f) => f.day && !f.manual)
    .forEach((f) => {
      const tag = "fx" + f.id;
      if (bonusSyncing.has(tag)) return;
      bonusSyncing.add(tag);
      const atIso = f.day + "T04:00:00.000Z";
      Promise.all(
        NAMES.map((nm) => {
          const bid = f.day + "_" + nm;
          if (store.bonus.some((b) => b.id === bid)) return Promise.resolve();
          const doc = { date: f.day, xp: PHOTO_BONUS, by: nm, at: atIso };
          store.bonus.push({ id: bid, ...doc });
          return xRef("bonus", bid).set(doc);
        }),
      )
        .then(() => xRef("fixes", f.id).delete())
        .then(() => {
          store.fixes = store.fixes.filter((x) => x.id !== f.id);
          renderAll();
          toast(`已補登 ${f.day} 打卡並退還 1 張補簽卡 🎫`);
        })
        .catch(() => bonusSyncing.delete(tag));
    });
}
async function markRoundPassed(r) {
  const tag = "d" + r.id;
  if (store.passed.some((p) => p.id === r.id) || bonusSyncing.has(tag)) return;
  const doc = { day: roundDay(r), xp: DRAW_XP, by: myName() || r.by || "", at: nowIso() };
  store.passed.push({ id: r.id, ...doc });
  _totalXP = null;
  renderHUD();
  if (!db) {
    saveLocal();
    return;
  }
  bonusSyncing.add(tag);
  try {
    await commit(xRef("passed", r.id).set(doc));
  } catch (e) {
    bonusSyncing.delete(tag);
  }
}
function syncDrawMarks() {
  if (!db || !dataReady) return;
  store.rounds
    .filter((r) => pairOf(r.id).length >= need())
    .forEach((r) => {
      const tag = "d" + r.id;
      if (store.passed.some((p) => p.id === r.id) || bonusSyncing.has(tag)) return;
      bonusSyncing.add(tag);
      xRef("passed", r.id)
        .set({ day: roundDay(r), xp: DRAW_XP, by: r.by || myName() || "", at: r.at || nowIso() })
        .catch(() => bonusSyncing.delete(tag));
    });
}

let reviewEditing = false;
// 週日寫回顧時的參考：這七天的日記和照片
function renderWeekRecap(t) {
  const from = key(addDays(t, -6)),
    to = key(t),
    inW = (d) => String(d) >= from && String(d) <= to,
    wk = "日一二三四五六";
  loadCalPhotos(from.slice(0, 7));
  loadCalPhotos(to.slice(0, 7));
  const es = entries.filter((e) => inW(e.date)).sort((a, b) => (a.date + a.at).localeCompare(b.date + b.at)),
    ps = calAllPhotos()
      .filter((p) => inW(p.date))
      .sort(byAt);
  $("weekRecapN").textContent = `${es.length} 篇日記 · ${ps.length} 張照片`;
  if (!es.length && !ps.length) {
    $("weekRecapBody").innerHTML = '<div class="empty">這週還沒有日記或照片。</div>';
    return;
  }
  const label = (d) => {
    const x = fromKey(d);
    return `${x.getMonth() + 1}/${x.getDate()}（${wk[x.getDay()]}）`;
  };
  const say = (e) => e.say || e.funny || e.mood || e.food || e.s1 || e.s2 || "";
  const best = es.filter((e) => e.happy).sort((a, b) => b.happy - a.happy)[0];
  $("weekRecapBody").innerHTML =
    `${
      ps.length
        ? `<div class="wall-grid">${ps
            .slice(0, 6)
            .map((p) => photoBtn(p, ""))
            .join("")}` +
          `</div>${ps.length > 6 ? `<div class="hint left-hint">還有 ${ps.length - 6} 張在照片牆</div>` : ""}`
        : ""
    }` +
    `${best ? `<div class="recap-i">${ico("star")}最幸福的一天：${label(best.date)} ${esc(best.by || "")} ${esc(best.happy)}/10</div>` : ""}` +
    `${es.map((e) => `<div class="recap-i"><b>${label(e.date)}</b>${esc(e.by || "")}：${esc(briefText(say(e)).slice(0, 60))}</div>`).join("")}`;
}
$("reviewText").addEventListener("input", () => {
  if (reviewEditing) return;
  const text = $("reviewText").value;
  if (text.trim()) lsSet(REV_DRAFT_KEY, JSON.stringify({ date: key(today()), text }));
  else lsDel(REV_DRAFT_KEY);
});
$("reviewForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  if ($("reviewSave").disabled) return;
  const text = $("reviewText").value.trim();
  if (!text) return;
  const date = key(today()),
    me = myName(),
    id = date + "_" + me,
    doc = { date, by: me, text, at: nowIso() };
  const first = !store.reviews.some((r) => r.id === id),
    partner = store.reviews.some((r) => r.date === date && r.by !== me);
  $("reviewSave").disabled = true;
  try {
    if (db) await commit(xRef("reviews", id).set(doc));
    store.reviews = store.reviews.filter((r) => r.id !== id).concat([{ id, ...doc }]);
    if (!db) saveLocal();
    reviewEditing = false;
    lsDel(REV_DRAFT_KEY);
    $("reviewText").value = "";
    grow($("reviewText"));
    renderAll();
    saveToast(
      !first
        ? "回顧改好了"
        : partner
          ? `兩個人都寫好了！+${SUNDAY_TASK.xp} XP 📝`
          : `寫好了 📝 等對方也寫就 +${SUNDAY_TASK.xp} XP`,
    );
    if (first) notifyPartner("📝 這週回顧", `${me}寫好了這週回顧`, "#quests", "review-" + date);
  } catch (e) {
    toast(NOSAVE);
  }
  $("reviewSave").disabled = false;
});
