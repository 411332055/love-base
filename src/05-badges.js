// ===== 35：徽章（一起達成的里程碑）=====
// [id, 圖示, 名稱, 說明, 顏色, 目標, 算目前數量的函式]
const BADGES = [
  ["diary-1", "notebook", "第一篇日記", "寫下第一篇日記", "#ff6b9a", 1, (x) => x.diary],
  ["diary-50", "b-half", "日記本寫滿一半", "一起寫了 50 篇日記", "#ff6b9a", 50, (x) => x.diary],
  ["diary-200", "b-books", "厚厚的日記本", "一起寫了 200 篇日記", "#e8467f", 200, (x) => x.diary],
  ["photo-1", "camera", "第一張照片", "傳了第一張照片", "#30b0c7", 1, (x) => x.photos],
  ["photo-100", "b-photos", "百張回憶", "一起傳了 100 張照片", "#0a84ff", 100, (x) => x.photos],
  ["photo-500", "b-album", "相簿塞滿了", "一起傳了 500 張照片", "#5e5ce6", 500, (x) => x.photos],
  ["streak-7", "b-flame1", "連續一週", "兩個人連續 7 天都完成", "#ff9f0a", 7, (x) => x.streak],
  ["streak-30", "flame", "連續一個月", "兩個人連續 30 天都完成", "#ff6a00", 30, (x) => x.streak],
  ["streak-100", "b-flame3", "百日不斷", "兩個人連續 100 天都完成", "#ff3b30", 100, (x) => x.streak],
  ["round-10", "dice", "默契入門", "抽題過關 10 題", "#8e7cf0", 10, (x) => x.rounds],
  ["round-50", "b-dice2", "默契滿分", "抽題過關 50 題", "#6d4fd6", 50, (x) => x.rounds],
  // 以前是「想一起做的事」完成幾件，清單拿掉後改成約會一起走完幾站（以前已經拿到的照算）
  ["wish-1", "check", "第一段路", "約會一起走完 5 站", "#34c759", 5, (x) => Math.max(x.stops, x.wishes >= 1 ? 5 : 0)],
  [
    "wish-10",
    "trophy",
    "行程達人",
    "約會一起走完 30 站",
    "#138a40",
    30,
    (x) => Math.max(x.stops, x.wishes >= 10 ? 30 : 0),
  ],
  ["date-1", "b-calheart", "第一次約會", "排好的約會變成回憶", "#ee5d93", 1, (x) => x.dates],
  ["cap-1", "hourglass", "寫給未來", "打開第一顆時光膠囊", "#bf5af2", 1, (x) => x.caps],
  ["hug-10", "hug", "抱抱達人", "抱回去 10 次", "#ff375f", 10, (x) => x.hugs],
  ["day-100", "b-hearts", "一百天", "在一起 100 天", "#ff2d78", 100, (x) => x.days],
  ["day-365", "crown", "一週年", "在一起 365 天", "#e8a800", 365, (x) => x.days],
];
function badgeStats() {
  const tk = key(today()),
    act = [...activeDays()].sort();
  let best = 0,
    run = 0,
    prev = "";
  for (const d of act) {
    run = prev && key(addDays(fromKey(prev), 1)) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return {
    diary: entries.length,
    photos: Math.max(calAllPhotos().filter((p) => !p.trashed).length, photoHasMore ? phCountNow("all") : 0),
    streak: best,
    rounds: store.rounds.filter((r) => pairOf(r.id).length >= need()).length,
    wishes: store.wishes.filter((w) => w.done).length,
    stops: store.dates.filter((d) => d.done).reduce((n, d) => n + (d.stops || []).length, 0),
    dates: store.dates.filter((d) => d.done).length,
    caps: store.capsules.filter((c) => c.openDate <= tk).length,
    hugs: store.hugs.filter((h) => h.backAt).length,
    days: Math.round((today() - LOVE_START) / 864e5) + 1,
  };
}
const BADGE_SEEN_KEY = "love-base-badges";
// 拿到的徽章點一下會動：火焰閃一閃、沙漏翻過來、相機閃光、骰子滾一圈、愛心跳、皇冠和獎盃晃一下，其他跳一下
const badgeAnim = (n) =>
  /flame/.test(n)
    ? "flick"
    : n === "hourglass"
      ? "flip"
      : /camera|photo|album/.test(n)
        ? "flash"
        : /dice/.test(n)
          ? "roll"
          : /heart|hug/.test(n)
            ? "beat"
            : /crown|trophy/.test(n)
              ? "tilt"
              : "jump";
function badgeTap(ev) {
  const b = ev.target.closest(".badge.on");
  if (!b || (ev.type === "keydown" && ev.key !== "Enter" && ev.key !== " ")) return;
  if (ev.type === "keydown") ev.preventDefault();
  haptic(15);
  b.classList.remove("go");
  void b.offsetWidth;
  b.classList.add("go");
}
// 剛拿到的徽章：第一次在成就頁看到時，一道光從左到右掃過去（只掃一次，記在手機上）
const BADGE_SHINE_KEY = "love-base-badge-shine";
function badgeShine(box) {
  const on = [...box.querySelectorAll(".badge.on[data-id]")].map((b) => b.dataset.id),
    raw = lsGet(BADGE_SHINE_KEY);
  if (raw == null) return lsSet(BADGE_SHINE_KEY, JSON.stringify(on));
  let seen = [];
  try {
    seen = JSON.parse(raw) || [];
  } catch (e) {}
  const fresh = on.filter((id) => !seen.includes(id));
  if (!fresh.length) return;
  fresh.forEach((id) => box.querySelector(`.badge[data-id="${id}"]`)?.classList.add("shine"));
  lsSet(BADGE_SHINE_KEY, JSON.stringify([...seen, ...fresh]));
}
function renderBadges() {
  // 換裝間、聖誕樹紀念不急：等手機有空再畫（打開網站時不跟其他東西搶時間）
  (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(
    () => {
      safeRun(renderWardrobe);
      safeRun(renderXmasKeep);
    },
    { timeout: 1200 },
  );
  const box = $("badgeGrid");
  if (!box) return;
  if (!box._tap) {
    box._tap = 1;
    box.addEventListener("click", badgeTap);
    box.addEventListener("keydown", badgeTap);
    box.addEventListener("animationend", (e) => e.target.closest(".badge")?.classList.remove("go"));
  }
  const st = badgeStats(),
    got = BADGES.filter((b) => b[6](st) >= b[5]);
  $("badgeN").textContent = `${got.length} / ${BADGES.length}`;
  // 拿到的在前面；還沒拿到的灰色，下面寫進度
  const html = [...got, ...BADGES.filter((b) => !got.includes(b))]
    .map((b) => {
      const v = Math.min(b[6](st), b[5]),
        on = got.includes(b);
      return (
        `<div class="badge${on ? " on" : ""}" data-id="${b[0]}" style="--bc:${b[4]};--p:${(v / b[5]).toFixed(3)}" data-a="${badgeAnim(b[1])}" title="${esc(b[3])}"${on ? ' role="button" tabindex="0"' : ""}><i>${ico(b[1])}</i><b>${esc(b[2])}</b>` +
        `<small>${on ? esc(b[3]) : `${v} / ${b[5]}`}</small></div>`
      );
    })
    .join("");
  if (box._html !== html) {
    box._html = html;
    box.innerHTML = html; // esc-ok: 名稱和說明都是程式裡固定的字
  }
  if (dataReady && $("ladder").classList.contains("open")) badgeShine(box);
  // 新拿到的徽章慶祝一次（第一次打開這個功能只記下來，不慶祝以前就有的）
  if (!dataReady) return;
  const seenRaw = lsGet(BADGE_SEEN_KEY),
    ids = got.map((b) => b[0]);
  if (seenRaw == null) return lsSet(BADGE_SEEN_KEY, JSON.stringify(ids));
  const seen = new Set(lsJson(BADGE_SEEN_KEY, [])),
    fresh = got.filter((b) => !seen.has(b[0]));
  if (!fresh.length) return;
  lsSet(BADGE_SEEN_KEY, JSON.stringify([...seen, ...ids.filter((i) => !seen.has(i))]));
  fresh.slice(0, 3).forEach((b) =>
    celebrate({
      icon: ico(b[1]),
      color: b[4],
      title: `拿到徽章「${b[2]}」`,
      sub: b[3],
      btn: "去看徽章",
      act: () => openFor("ladder"),
    }),
  );
}
// 升到新稱號就慶祝一次（每台手機各自記住看過的最高稱號；第一次打開只記下來、不慶祝；XP 變少再升回來也不重播）
const TITLE_SEEN_KEY = "love-base-title-seen";
function checkTitleUp(cur, next) {
  if (!dataReady) return;
  const i = cur ? TITLES.indexOf(cur) : -1,
    seen = lsGet(TITLE_SEEN_KEY);
  if (seen === "" || i <= +seen) {
    if (seen === "") lsSet(TITLE_SEEN_KEY, String(i));
    return;
  }
  lsSet(TITLE_SEEN_KEY, String(i));
  celebrate({
    icon: ico(cur[2]),
    color: cur[3],
    tone: "gold",
    title: `解鎖新稱號「${cur[1]}」`,
    sub: next ? `累積到 ${cur[0]} XP 了！下一個是「${next[1]}」` : `累積到 ${cur[0]} XP，已經是最高的稱號了！`,
    btn: "好耶",
  });
}

// 星期日的「寫這週回顧」（在月曆頁的每週回顧裡）
function renderSundayReview() {
  const t = today(),
    tk = key(t),
    ti = dow(t),
    task = SUNDAY_TASK,
    revs = store.reviews.filter((r) => r.date === tk).sort(byAt),
    myRev = revs.find((r) => r.by === myName()),
    both = new Set(revs.map((r) => r.by)).size >= need();
  $("todayBox").hidden = ti !== 6;
  // 星期日一進月曆就看得到寫這週回顧的地方（一天只自動展開一次，之後照使用者的開關）
  if (ti === 6 && renderSundayReview.opened !== tk) {
    renderSundayReview.opened = tk;
    $("reviewBox").open = true;
  }
  if (ti === 6) renderWeekRecap(t);
  $("todayCard").innerHTML =
    `<div class="tag">今天 · 星期${task.day}</div><h3>${esc(task.name)}` +
    ` <span class="xpchip num" style="font-size:16px">+${task.xp} XP</span></h3>` +
    // 狀態只說現在輪到誰；XP 已經寫在標題旁邊，說明也跟輸入框的提示重複，所以都不再寫一次
    (both || revs.length
      ? `<div class="done-line">${both ? ico("check") + "兩個人都寫好了" : myRev ? "你寫好了，等對方" : "對方寫好了，換你"}</div>`
      : "");
  $("reviewList").innerHTML = revs
    .map(
      (r) =>
        `<div class="rev-row"><span><b>${esc(nameOf(r.by))}</b>${esc(r.text)}</span>` +
        `${r.by === myName() ? `<button type="button" class="btn ghost small ans-edit" id="reviewEdit">${reviewEditing ? ico("x") + "取消修改" : ico("pencil") + "修改回顧"}</button>` : ""}</div>`,
    )
    .join("");
  $("reviewForm").hidden = !!myRev && !reviewEditing;
  if (!myRev && !reviewEditing && document.activeElement !== $("reviewText") && !$("reviewText").value) {
    const rd = lsJson(REV_DRAFT_KEY);
    if (rd && rd.date === tk && rd.text) {
      $("reviewText").value = rd.text;
      grow($("reviewText"));
    }
  }
  if (myRev)
    $("reviewEdit").onclick = () => {
      reviewEditing = !reviewEditing;
      renderSundayReview();
      if (reviewEditing) {
        $("reviewText").value = myRev.text;
        grow($("reviewText"));
        $("reviewText").focus();
      } else {
        $("reviewText").value = "";
        grow($("reviewText"));
      }
    };
}
