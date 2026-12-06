/* ===== 計分、稱號、連續天數與紀念日 ===== */
// 兩個人當天都有寫日記或傳照片才算連續，或用補簽卡補上的日子
function onTimeDays() {
  return [...dayRecords()].filter(([, r]) => r.onTime.size >= need()).map(([d]) => d);
}
function activeDays() {
  return new Set([...onTimeDays(), ...store.fixes.map((f) => f.day)]);
}
function streakBonus() {
  let bonus = 0,
    run = 0,
    prev = null;
  for (const d of [...activeDays()].map(fromKey).sort((a, b) => a - b)) {
    run = prev && key(addDays(prev, 1)) === key(d) ? run + 1 : 1;
    if (run % STREAK_STEP === 0) bonus += STREAK_BONUS;
    prev = d;
  }
  return bonus;
}
function renderStreak() {
  const a = activeDays(),
    t = today();
  let c = a.has(key(t)) ? t : addDays(t, -1),
    n = 0;
  while (a.has(key(c))) {
    n++;
    c = addDays(c, -1);
  }
  const cards = Math.floor(onTimeDays().length / STREAK_STEP) - store.fixes.length;
  // 一張卡補一天：手上的卡夠補滿整段空缺才能補
  const gap = [];
  let d = c;
  while (cards > 0 && gap.length < cards && !a.has(key(d))) {
    gap.push(d);
    d = addDays(d, -1);
  }
  const repair = gap.length > 0 && a.has(key(d)),
    md = (x) => `${x.getMonth() + 1}/${x.getDate()}`,
    tk = key(t),
    todayWho = new Set([
      ...(dayRecords().get(tk)?.onTime || []),
      ...photosOn(tk)
        .map((p) => p.by)
        .filter(Boolean),
    ]);
  // 左邊大大的連續天數，右邊這週一到週日的小圓點（兩個人都打卡＝填滿，今天只有一個人＝半滿），其他資訊縮小放下面
  // 這週一到週日：還沒到的日子顯示淡淡的空圈
  const mon = addDays(t, -((t.getDay() + 6) % 7));
  const week = [...Array(7)].map((_, i) => {
    const day = addDays(mon, i),
      k = key(day),
      full = a.has(k),
      half = !full && k === tk && todayWho.size > 0;
    return `<i class="stk-d${full ? " on" : half ? " half" : ""}${k === tk ? " now" : ""}${k > tk ? " later" : ""}" title="${md(day)}"><b></b><small>${"日一二三四五六"[day.getDay()]}</small></i>`;
  });
  // 31：內容沒變就不重畫（不然收到新資料時，正在播的慶祝動畫、彩帶會被洗掉）
  const me = myName(),
    hasDateToday = datesOn(tk).some((d) => !d.done);
  const palsHtml = NAMES.map((nm) => {
    const ok = todayWho.has(nm),
      love = nm !== me && store.hugs.some((h) => h.by === nm && !h.backAt),
      st = palStateOf(nm),
      dm = diaryMood(nm),
      mood = love ? "love" : st?.mood || dm || (hasDateToday ? "excited" : ok ? "happy" : "sleepy"),
      stTag =
        nm === me
          ? `<button type="button" class="pal-st${st ? " on" : ""}" data-stpick aria-label="${st ? "修改現在的狀態：" + esc(st.label) : "設定現在的狀態"}">${st ? esc(st.label) : "＋狀態"}</button>`
          : st
            ? `<span class="pal-st on">${esc(st.label)}</span>`
            : "";
    return `<span class="pal${ok ? " ok" : ""}">${face(nm, { mood, deco: avDeco(nm) })}<b>${nm}</b>${ok ? ico("check") : "<small>還沒</small>"}${stTag}</span>`;
  }).join(hasDateToday ? `<span class="date-mid" aria-hidden="true">${ico("heart")}</span>` : "");
  const stkHtml =
    `<div class="stk-top"><div class="stk-n${n ? "" : " zero"}">${ico("flame")}<span>連續</span><b class="num">${n}</b><span>天</span></div>` +
    `<div class="stk-week" aria-label="這週的簽到">${week.join("")}</div></div>` +
    `<div class="stk-sub"><span>再 ${STREAK_STEP - (n % STREAK_STEP)} 天 +${STREAK_BONUS} XP</span><span>${ico("ticket")}補簽卡 ${Math.max(0, cards)} 張</span>` +
    `<span class="stk-who${hasDateToday ? " date-day" : ""}">今天：${palsHtml}</span></div>` +
    `${repair ? `<button class="btn" type="button" id="fixBtn">補上 ${gap.length > 1 ? `${md(gap[gap.length - 1])}～${md(gap[0])}（用 ${gap.length} 張）` : md(c)}</button>` : ""}`;
  if (renderStreak.html !== stkHtml) {
    renderStreak.html = stkHtml;
    $("streak").innerHTML = stkHtml;
  }
  // 27：今天兩個人都完成了 → 一天一次：火焰跳一下、數字從昨天數到今天、撒一點彩帶
  if (dataReady && a.has(tk) && lsGet("love-base-stk-cheer") !== tk) {
    lsSet("love-base-stk-cheer", tk);
    whenFree(() => {
      const box = $("streak"),
        nEl = box.querySelector(".stk-n"),
        num = nEl && nEl.querySelector(".num");
      if (!nEl) return;
      if (num && n > 1) num.textContent = n - 1;
      nEl.classList.remove("cheer");
      void nEl.offsetWidth;
      nEl.classList.add("cheer");
      setTimeout(() => {
        if (num) num.textContent = n;
      }, 420);
      box.style.position ||= "relative";
      confettiBurst(box, 22);
      haptic(35);
      toast(n > 1 ? `今天兩個人都完成了，連續 ${n} 天！` : "今天兩個人都完成了！");
    });
  }
  if (repair)
    $("fixBtn").onclick = async () => {
      try {
        for (const x of gap) await addDoc("fixes", { day: key(x), at: nowIso(), by: myName(), manual: true });
        toast("補簽成功 🎫");
      } catch (e) {
        toast(NOSAVE);
      }
    };
}

// 所有 XP 都要兩個人一起達成：日期 -> 誰寫了日記、誰傳了照片、誰當天就完成
let _dayRecs = null,
  _totalXP = null;
function dayRecords() {
  if (_dayRecs) return _dayRecs;
  const m = new Map(),
    get = (d) => {
      if (!m.has(d)) m.set(d, { diary: new Set(), photo: new Set(), onTime: new Set() });
      return m.get(d);
    };
  entries.forEach((e) => {
    if (!e.by) return;
    const r = get(e.date);
    r.diary.add(e.by);
    if (dayOf(e.at) === e.date) r.onTime.add(e.by);
  });
  store.wrote.forEach((w) => {
    if (!w.by) return;
    const r = get(w.date);
    r.diary.add(w.by);
    if (dayOf(w.at) === w.date) r.onTime.add(w.by);
  });
  store.bonus.forEach((b) => {
    if (!b.by) return;
    const r = get(b.date);
    r.photo.add(b.by);
    if (dayOf(b.at) === b.date) r.onTime.add(b.by);
  });
  _dayRecs = m;
  return m;
}
const whoDid = (r) => new Set([...r.diary, ...r.photo]);
function togetherDays() {
  return [...dayRecords()].filter(([, r]) => whoDid(r).size >= need()).map(([d]) => d);
}
function totalXP() {
  if (_totalXP !== null) return _totalXP;
  let xp = 0;
  for (const [d, r] of dayRecords()) {
    if (d < DIARY_XP_END && r.diary.size >= need()) xp += DIARY_XP;
    if (r.photo.size >= need()) xp += PHOTO_BONUS;
  }
  const reviews = new Map();
  store.reviews.forEach((r) => {
    if (!r.by) return;
    if (!reviews.has(r.date)) reviews.set(r.date, new Set());
    reviews.get(r.date).add(r.by);
  });
  for (const who of reviews.values()) if (who.size >= need()) xp += SUNDAY_TASK.xp;
  const passed = new Set(store.passed.map((p) => p.id));
  store.rounds.forEach((r) => {
    if (pairOf(r.id).length >= need()) passed.add(r.id);
  });
  xp += passed.size * DRAW_XP;
  _totalXP = xp + streakBonus();
  return _totalXP;
}

function nextAnniv() {
  const t = today(),
    m = LOVE_START.getMonth(),
    d = LOVE_START.getDate();
  let n = new Date(t.getFullYear(), m, d);
  if (n <= t) n = new Date(t.getFullYear() + 1, m, d);
  return n;
}
// 生日倒數：存在 done 的 x~birthdays~名字，只記月和日
function bdayOf(n) {
  return store.birthdays.find((b) => b.id === n);
}
function renderBdays() {
  const t = today();
  // 生日記在手機裡，開場動畫（index.html 開頭，資料還沒載入）才知道今天是不是誰的生日
  lsSet("love-base-bdays", JSON.stringify(store.birthdays.map((b) => [b.id, b.m, b.d])));
  // 週年和兩個人的生日倒數：縮短成小膠囊排在同一行（完整的說法放在 title 和讀螢幕軟體）
  const aLeft = Math.round((nextAnniv() - t) / 864e5),
    aDay = `${LOVE_START.getMonth() + 1}/${LOVE_START.getDate()}`;
  $("bdays").innerHTML =
    `<span title="距離 ${aDay} 週年還有 ${aLeft} 天" aria-label="距離 ${aDay} 週年還有 ${aLeft} 天">${ico("heart")}週年<b class="num">${aLeft}</b>天</span>` +
    NAMES.map((n) => {
      const b = bdayOf(n);
      if (!b || !b.m || !b.d) return "";
      let nx = new Date(t.getFullYear(), b.m - 1, b.d);
      if (nx < t) nx = new Date(t.getFullYear() + 1, b.m - 1, b.d);
      const left = Math.round((nx - t) / 864e5),
        who = n === myName() ? "我" : n,
        full = left === 0 ? `今天是${who}的生日！` : `${who}的生日還有 ${left} 天`;
      return left === 0
        ? `<span class="today">${ico("gift")}${full}</span>`
        : `<span title="${full}" aria-label="${full}">${ico("gift")}${who}<b class="num">${left}</b>天</span>`;
    }).join("");
  const bdayFilled = NAMES.filter((n) => bdayOf(n)?.m && bdayOf(n)?.d).length;
  if ($("bdayState"))
    $("bdayState").textContent =
      bdayFilled === NAMES.length ? "已設定" : bdayFilled ? `已填 ${bdayFilled}/${NAMES.length}` : "還沒填";
  const f = $("bdayForm");
  if (f.contains(document.activeElement)) return;
  f.innerHTML = NAMES.map((n) => {
    const b = bdayOf(n) || {};
    return (
      `<div class="bday-row"><b>${esc(n)}</b><select data-bm="${esc(n)}" aria-label="${esc(n)}的生日月份">` +
      `<option value="">月</option>${[...Array(12)].map((_, i) => `<option value="${i + 1}" ${b.m === i + 1 ? "selected" : ""}>${i + 1} 月</option>`).join("")}` +
      `</select><select data-bd="${esc(n)}" aria-label="${esc(n)}的生日日期">` +
      `<option value="">日</option>${[...Array(31)].map((_, i) => `<option value="${i + 1}" ${b.d === i + 1 ? "selected" : ""}>${i + 1} 日</option>`).join("")}` +
      `</select></div>`
    );
  }).join("");
  f.querySelectorAll("select").forEach((sel) => (sel.onchange = () => saveBday(sel.dataset.bm || sel.dataset.bd)));
}
async function saveBday(n) {
  const m = Number(document.querySelector(`[data-bm="${n}"]`).value),
    d = Number(document.querySelector(`[data-bd="${n}"]`).value);
  if (!m || !d) return;
  if (new Date(2024, m - 1, d).getMonth() !== m - 1) {
    toast(`${m} 月沒有 ${d} 日`);
    return;
  }
  const doc = { m, d, by: myName(), at: nowIso() };
  store.birthdays = store.birthdays.filter((b) => b.id !== n).concat([{ id: n, ...doc }]);
  try {
    if (db) await commit(xRef("birthdays", n).set(doc));
    else saveLocal();
    toast(`${n}的生日記好了 🎂`);
  } catch (e) {
    toast(NOSAVE);
  }
  document.activeElement && document.activeElement.blur();
  renderBdays();
}
// 首頁大字：平常是「在一起第 N 天」；特別日子跟月曆、慶祝卡片看同一份規則（specialOf）
function renderAnniv() {
  const t = today(),
    n = Math.round((t - LOVE_START) / 864e5) + 1,
    sp = specialOf(key(t)),
    tag = `<span class="anniv-tag">${ico("sparkles")}紀念日</span>`,
    m = sp && sp.text.match(/^在一起滿 (\d+) 個月$/);
  $("anniv").innerHTML = /週年$/.test(sp?.text || "")
    ? `${ico("sparkles")}今天是我們的 ${t.getFullYear() - LOVE_START.getFullYear()} 週年！`
    : m
      ? `在一起滿<span class="num">${m[1]}</span>個月${tag}`
      : /^在一起第/.test(sp?.text || "")
        ? `在一起第<span class="num">${n}</span>天${tag}`
        : `在一起第<span class="num">${n}</span>天`;
}

// 28：點首頁「在一起第 N 天」→ 數字彈一下、冒愛心，輪流說一個小知識
let annivTip = 0;
function annivTap() {
  const el = $("anniv"),
    n = Math.round((today() - LOVE_START) / 864e5) + 1,
    mins = Math.max(1, Math.round((Date.now() - LOVE_START) / 6e4)),
    fmt = (v) => v.toLocaleString("zh-Hant"),
    next = [30, 50, 100, 200, 300, 365, 500, 520, 600, 700, 730, 800, 900, 1000, 1095, 1314].find((m) => m > n),
    tips = [
      `在一起 ${fmt(Math.floor(mins / 60))} 個小時了`,
      `在一起 ${fmt(mins)} 分鐘了`,
      `一起看過 ${fmt(n)} 次日出`,
      next ? `再 ${next - n} 天就是第 ${next} 天` : `已經一起走過 ${fmt(n)} 天`,
      `心跳了大約 ${fmt(Math.round(mins * 72))} 下，每一下都算數`,
    ];
  const num = el.querySelector(".num");
  if (num) {
    num.classList.remove("pop");
    void num.offsetWidth;
    num.classList.add("pop");
  }
  popFloat(num || el, "💕");
  toast(tips[annivTip++ % tips.length]);
}
$("anniv").onclick = annivTap;
$("anniv").setAttribute("role", "button");
function renderHUD() {
  renderAnniv();
  renderBdays();
  const xp = totalXP();
  $("xp").textContent = xp;
  let cur = null,
    next = TITLES[0],
    prev = 0;
  for (const t of TITLES) {
    if (xp >= t[0]) {
      cur = t;
      prev = t[0];
    } else {
      next = t;
      break;
    }
  }
  if (cur && cur === TITLES[TITLES.length - 1]) next = null;
  $("curTitle").innerHTML = cur ? titleBadge(cur) + esc(cur[1]) : "尚未解鎖";
  if (next) {
    $("nextText").textContent = `再 ${next[0] - xp} XP 解鎖「${next[1]}」`;
    $("barFill").style.width = Math.max(3, ((xp - prev) / (next[0] - prev)) * 100) + "%";
  } else {
    $("nextText").textContent = "已經滿等了，繼續累積回憶吧！";
    $("barFill").style.width = "100%";
  }
  const shownTitle = cur || TITLES[0];
  const rung = (t, st) =>
    `<div class="rung ${xp >= t[0] ? "on" : ""}"><span class="need num">${t[0]} XP</span><span class="name">${titleBadge(t)}${esc(t[1])}</span>` +
    `<span class="st">${st || (xp >= t[0] ? "已解鎖" : "未解鎖")}</span></div>`;
  $("ladderList").innerHTML = rung(shownTitle, cur ? "最近達成" : "下一個");
  $("ladderRest").innerHTML = TITLES.filter((t) => t !== shownTitle)
    .map((t) => rung(t))
    .join("");
  $("ladderN").textContent = `${TITLES.length - 1} 個`;
  checkTitleUp(cur, next);
  renderBadges();
}
