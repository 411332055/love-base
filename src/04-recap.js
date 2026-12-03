// ===== 週年回顧（像 IG 限時動態一頁一頁滑）=====
// year：第幾年（1 開始），不給就用最近一年；點右邊下一頁、點左邊上一頁、按住暫停、往下滑或返回鍵結束
const RECAP_MS = 6500;
let recap = null;
// month：第幾個月（1 開始，例如 11/4～12/3 是第 1 個月）；有給就做「這個月」的回顧
function loveMonthStart(m) {
  return new Date(LOVE_START.getFullYear(), LOVE_START.getMonth() + m - 1, LOVE_START.getDate());
}
// 到今天為止已經「滿」幾個月（12/4 起是 1）
function monthsDone() {
  const t = today();
  let m = (t.getFullYear() - LOVE_START.getFullYear()) * 12 + t.getMonth() - LOVE_START.getMonth();
  if (t.getDate() < LOVE_START.getDate()) m--;
  return Math.max(0, m);
}
// cal＝日曆年（例如 2026）：「我們的 2026」年度回顧，從 1/1（或在一起那天）到 12/31
function recapData(year, month, cal) {
  const y0 = LOVE_START.getFullYear() + year - 1,
    from = cal
      ? new Date(Math.max(new Date(cal, 0, 1), LOVE_START))
      : month
        ? loveMonthStart(month)
        : new Date(y0, LOVE_START.getMonth(), LOVE_START.getDate()),
    to = cal
      ? new Date(cal, 11, 31)
      : month
        ? addDays(loveMonthStart(month + 1), -1)
        : addDays(new Date(y0 + 1, LOVE_START.getMonth(), LOVE_START.getDate()), -1),
    a = key(from),
    b = key(to),
    inR = (k) => String(k) >= a && String(k) <= b,
    es = entries.filter((e) => inR(e.date)),
    ps = calAllPhotos().filter((p) => inR(p.date) && !p.trashed),
    esIds = new Set(es.map((e) => e.id)),
    days = Math.round((Math.min(to, today()) - from) / 864e5) + 1;
  // 數最常出現的字（用「、，, 和 跟」切開）
  // 同一天同一個東西只算一次（兩個人那天都寫「拉麵」算一起吃了一次）；list 是 [日子, 文字]
  const top = (list, n = 3) => {
    const seen = new Set(),
      cnt = new Map();
    list.forEach(([day, t]) =>
      String(t || "")
        .split(/[、，,／/+＋\s]|和|跟/)
        .map((x) => x.trim())
        .filter((x) => x && x.length <= 12)
        .forEach((x) => {
          if (seen.has(day + "|" + x)) return;
          seen.add(day + "|" + x);
          cnt.set(x, (cnt.get(x) || 0) + 1);
        }),
    );
    return [...cnt.entries()].sort((x, y) => y[1] - x[1]).slice(0, n);
  };
  const emo = new Map();
  store.replies
    .filter((r) => r.kind === "emo" && esIds.has(r.entry))
    .forEach((r) => emo.set(reN(r.text), (emo.get(reN(r.text)) || 0) + 1));
  // 每月回顧的「最幸福的一天」看對方的日記（對方哪天最開心）；對方這個月沒打分數才用兩個人的
  const rated = es.filter((e) => e.happy),
    other = NAMES.find((n) => n !== myName()),
    theirs = month ? rated.filter((e) => e.by === other) : [],
    best = [...(theirs.length ? theirs : rated)].sort(
      (x, y) => y.happy - x.happy || String(y.date).localeCompare(String(x.date)),
    )[0],
    funs = es.filter((e) => e.funny),
    rounds = store.rounds.filter((r) => inR(roundDay(r)) && pairOf(r.id).length >= need());
  return {
    year,
    month,
    n: month || year,
    span: month ? "個月" : "年",
    word: cal ? "今年" : month ? "這個月" : "這一年",
    cal: cal || 0,
    title: cal ? String(cal) : `第 ${month || year} ${month ? "個月" : "年"}`,
    next: cal ? `${cal + 1} 也一起吧` : `第 ${(month || year) + 1} ${month ? "個月" : "年"}也一起吧`,
    // 第一個月（或包含在一起那天的年度回顧）：多一頁「我們的第一次」
    firsts: month === 1 || (cal && cal === LOVE_START.getFullYear()) ? firstsOf() : null,
    a,
    b,
    days,
    entries: es.length,
    photos: ps,
    together: togetherDays().filter(inR).length,
    rounds: rounds.length,
    hugs: store.hugs.filter((h) => h.backAt && inR(dayOf(h.backAt))).length,
    miss: missCount(a, b),
    avg: rated.length ? (rated.reduce((s, e) => s + +e.happy, 0) / rated.length).toFixed(1) : "",
    best,
    bestWho: theirs.length ? nameOf(other) : "",
    foods: top(es.map((e) => [e.date, e.food])),
    moods: top(
      es.map((e) => [e.date + e.by, e.mood]),
      2,
    ),
    emo: [...emo.entries()].sort((x, y) => y[1] - x[1]).slice(0, 3),
    fun: funs.length ? funs[Math.floor(funs.length / 2)] : null,
    round: rounds.length ? rounds[rounds.length - 1] : null,
    wishes: store.wishes.filter((w) => w.done && inR(w.doneDate)),
    dates: store.dates.filter((d) => d.done && inR(d.date)).length,
  };
}
const recapPal = (n) => {
  try {
    return face(n, { mood: "happy", deco: avDeco(n) });
  } catch (e) {
    return "";
  }
};
// 我們的第一次：第一篇日記、第一張照片、第一次約會、第一個完成的心願
function firstsOf() {
  const by = (a, b) =>
    String(a.date || "").localeCompare(String(b.date || "")) || String(a.at || "").localeCompare(String(b.at || ""));
  const s0 = key(LOVE_START),
    ok = (k) => !!k && String(k) >= s0;
  return {
    diary: entries.filter((e) => ok(e.date)).sort(by)[0] || null,
    photo:
      calAllPhotos()
        .filter((p) => ok(p.date) && !p.trashed)
        .sort(by)[0] || null,
    date: store.dates.filter((d) => d.done && ok(d.date)).sort(by)[0] || null,
    wish:
      store.wishes
        .filter((w) => w.done && ok(w.doneDate))
        .sort((a, b) => String(a.doneDate).localeCompare(String(b.doneDate)))[0] || null,
  };
}
function recapPages(d) {
  const P = [],
    num = (n, unit) => `<b class="rc-num num" data-to="${+n || 0}">0</b><small>${unit}</small>`;
  P.push({
    c: "c1",
    h: `<div class="rc-pals">${recapPal(NAMES[0])}${recapPal(NAMES[1])}</div><p class="rc-k">我們的</p><h2 class="rc-big">${esc(d.title)}</h2><p>${esc(fullDate(d.a))} ～ ${esc(fullDate(d.b))}</p><p class="rc-k">一起走過 <b class="num">${d.days}</b> 天</p>`,
  });
  if (d.firsts && (d.firsts.diary || d.firsts.photo || d.firsts.date)) {
    const f = d.firsts;
    P.push({
      c: "c9",
      h:
        `<div class="rc-ic">${ico("sparkles")}</div><p class="rc-k">還記得嗎？</p><h2 class="rc-big">我們的第一次</h2>` +
        (f.photo
          ? `<div class="rc-first-ph"><img src="${esc(picCache.get(f.photo.id) || f.photo.th)}" alt=""><small>第一張照片・${esc(shortDate(f.photo.date))}</small></div>`
          : "") +
        `<ul class="rc-firsts">` +
        (f.diary
          ? `<li style="--i:0">${ico("notebook")}<span><b>第一篇日記</b>${esc(shortDate(f.diary.date))}・${esc(f.diary.by || "")}${bookSay(f.diary) ? `<em>「${esc(bookSay(f.diary))}」</em>` : ""}</span></li>`
          : "") +
        (f.date
          ? `<li style="--i:1">${ico("calendar")}<span><b>第一次約會</b>${esc(shortDate(f.date.date))}${f.date.title ? `・${esc(f.date.title)}` : ""}</span></li>`
          : "") +
        (f.wish
          ? `<li style="--i:2">${ico("check")}<span><b>第一個完成的心願</b>${esc(f.wish.text)}</span></li>`
          : "") +
        `</ul>`,
    });
  }
  P.push({
    c: "c2",
    h:
      `<p class="rc-k">${d.word}，我們一起</p><div class="rc-grid">` +
      `<div>${num(d.entries, "篇日記")}</div><div>${num(d.photos.length, "張照片")}</div>` +
      `<div>${num(d.together, "天都完成")}</div><div>${num(d.rounds, "題抽題過關")}</div>` +
      NAMES.filter((n) => d.miss[n])
        .map((n) => `<div>${num(d.miss[n], `次${esc(nameOf(n))}說想你`)}</div>`)
        .join("") +
      (d.hugs ? `<div>${num(d.hugs, "次抱抱")}</div>` : "") +
      (d.dates ? `<div>${num(d.dates, "次約會")}</div>` : "") +
      `</div>`,
  });
  if (d.best)
    P.push({
      c: "c3",
      h:
        `<div class="rc-ic">${ico("star")}</div><p class="rc-k">${d.bestWho ? `${esc(d.bestWho)}最幸福的一天` : "最幸福的一天"}</p><h2 class="rc-big">${esc(mdw(d.best.date))}</h2>` +
        `<p class="rc-stars">${esc(d.best.happy)} / 10</p>` +
        (bookSay(d.best)
          ? `<blockquote>${esc(bookSay(d.best))}<small>— ${esc(d.best.by || "")}</small></blockquote>`
          : "") +
        (d.avg ? `<p class="rc-k">${d.word}平均幸福指數 <b class="num">${d.avg}</b></p>` : ""),
    });
  if (d.foods.length)
    P.push({
      c: "c4",
      h:
        `<div class="rc-ic">${ico("food")}</div><p class="rc-k">最常一起吃的</p>` +
        `<ol class="rc-rank">${d.foods.map(([f, n], i) => `<li style="--i:${i}"><b>${esc(f)}</b><small>${n} 次</small></li>`).join("")}</ol>`,
    });
  if (d.emo.length || d.moods.length)
    P.push({
      c: "c5",
      h:
        (d.emo.length
          ? `<p class="rc-k">最常按給對方的</p><div class="rc-emo">${d.emo
              .map(
                ([e, n], i) =>
                  `<span style="--i:${i};--rc:${(REACT_IC[e] || [, "var(--pink)"])[1]}">${reactIco(e)}<small>${esc(reactLabel(e))} ${n}</small></span>`,
              )
              .join("")}</div>`
          : "") +
        (d.moods.length
          ? `<p class="rc-k">最常寫的心情</p><div class="rc-moods">${d.moods.map(([m, n]) => `<span>${esc(m)}<small>${n} 次</small></span>`).join("")}</div>`
          : ""),
    });
  if (d.fun || d.round) {
    const pr = d.round ? pairOf(d.round.id) : [];
    P.push({
      c: "c6",
      h:
        (d.fun
          ? `<div class="rc-ic">${ico("smile")}</div><p class="rc-k">最好笑的一刻</p><blockquote>${esc(d.fun.funny)}<small>— ${esc(d.fun.by || "")}，${esc(shortDate(d.fun.date))}</small></blockquote>`
          : "") +
        (d.round
          ? `<p class="rc-k">還記得這題嗎？</p><p class="rc-q">${esc(d.round.q)}</p>` +
            pr.map((x) => `<p class="rc-a"><b>${esc(x.by)}</b>${esc(x.text)}</p>`).join("")
          : ""),
    });
  }
  if (d.wishes.length)
    P.push({
      c: "c7",
      h:
        `<div class="rc-ic">${ico("check")}</div><p class="rc-k">一起完成的心願</p><h2 class="rc-big num">${d.wishes.length}</h2>` +
        `<ul class="rc-list">${d.wishes
          .slice(0, 5)
          .map((w, i) => `<li style="--i:${i}">${esc(w.text)}</li>`)
          .join("")}</ul>`,
    });
  const pics = d.photos
    .slice()
    .sort(() => Math.random() - 0.5)
    .slice(0, 9);
  P.push({
    c: "c8",
    h:
      (pics.length
        ? `<div class="rc-pics">${pics.map((p, i) => `<img style="--i:${i}" src="${esc(picCache.get(p.id) || p.th)}" alt="">`).join("")}</div>`
        : `<div class="rc-ic">${ico("heart")}</div>`) +
      `<div class="rc-pals end">${recapPal(NAMES[0])}${recapPal(NAMES[1])}</div>` +
      `<h2 class="rc-big">謝謝你，${d.word}</h2><p class="rc-k">${esc(d.next)}</p>` +
      `<button type="button" class="btn rc-save">${ico("download")}存成圖片</button>`,
  });
  return P;
}
// 挑出最多三張代表照片並載入（優先最幸福那天的、有寫一句話的）
async function recapPickImgs(d) {
  const score = (p) => (d.best && p.date === d.best.date ? 2 : 0) + (p.cap ? 1 : 0),
    pics = [...d.photos]
      .sort((x, y) => score(y) - score(x) || String(y.at || y.date).localeCompare(String(x.at || x.date)))
      .slice(0, 3);
  const imgs = await Promise.all(
    pics.map(
      (p) =>
        new Promise((res) => {
          const im = new Image();
          im.onload = () => res(im);
          im.onerror = () => res(null);
          im.src = picCache.get(p.id) || p.th;
        }),
    ),
  );
  return imgs.filter(Boolean);
}
// 41：回顧存成一張圖（IG 限時動態的 1080×1920）：標題、日期、四個數字、對方最幸福的一天、幾張照片
async function saveRecapImage(d) {
  const W = 1080,
    H = 1920,
    c = document.createElement("canvas"),
    g = c.getContext("2d"),
    font = getComputedStyle(document.body).fontFamily,
    F = (px, wgt = 800) => `${wgt} ${px}px ${font}`;
  c.width = W;
  c.height = H;
  const bg = g.createLinearGradient(0, 0, W * 0.4, H);
  bg.addColorStop(0, "#ff6fa8");
  bg.addColorStop(0.55, "#e8467f");
  bg.addColorStop(1, "#ff9a62");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W * 0.2, H * 0.12, 0, W * 0.2, H * 0.12, W * 0.9);
  glow.addColorStop(0, "rgba(255,255,255,.35)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  const rr = (x, y, w, h, r) => {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
  };
  const text = (t, x, y, px, wgt, a = 1, align = "center") => {
    g.font = F(px, wgt);
    g.fillStyle = `rgba(255,255,255,${a})`;
    g.textAlign = align;
    g.fillText(t, x, y);
  };
  // 文字太長時切成幾行（一個字一個字量）
  const wrap = (t, maxW, px, lines) => {
    g.font = F(px, 600);
    const out = [];
    let cur = "";
    for (const ch of String(t)) {
      if (g.measureText(cur + ch).width > maxW) {
        out.push(cur);
        cur = ch;
        if (out.length === lines) break;
      } else cur += ch;
    }
    if (out.length < lines && cur) out.push(cur);
    if (out.length === lines && String(t).length > out.join("").length)
      out[lines - 1] = out[lines - 1].slice(0, -1) + "…";
    return out;
  };
  await document.fonts?.ready;
  text("我們的", W / 2, 230, 52, 700, 0.85);
  text(d.title, W / 2, 360, 140, 800);
  text(`${fullDate(d.a)} ～ ${fullDate(d.b)}`, W / 2, 440, 40, 600, 0.85);
  const stats = [
    [d.entries, "篇日記"],
    [d.photos.length, "張照片"],
    [d.together, "天都完成"],
    [d.rounds, "題抽題過關"],
  ];
  stats.forEach(([n, l], i) => {
    const x = 90 + (i % 2) * 460,
      y = 520 + Math.floor(i / 2) * 250;
    rr(x, y, 440, 220, 40);
    g.fillStyle = "rgba(255,255,255,.18)";
    g.fill();
    text(String(n), x + 220, y + 125, 110, 800);
    text(l, x + 220, y + 185, 40, 700, 0.9);
  });
  let y = 1100;
  if (d.best) {
    text(`${d.bestWho ? d.bestWho : ""}最幸福的一天`, W / 2, y, 44, 700, 0.85);
    text(`${mdw(d.best.date)} · ${d.best.happy} / 10`, W / 2, y + 80, 64, 800);
    const say = bookSay(d.best);
    if (say) {
      // 引號另外加在頭尾，不會被擠到下一行單獨一個
      const ls = wrap(say, 780, 40, 2);
      ls[0] = "「" + ls[0];
      ls[ls.length - 1] += "」";
      ls.forEach((ln, i) => text(ln, W / 2, y + 150 + i * 56, 40, 600, 0.95));
    }
    y += 300;
  }
  const ok = await recapPickImgs(d),
    S = 280,
    gap = 30,
    x0 = (W - (ok.length * S + (ok.length - 1) * gap)) / 2;
  ok.forEach((im, i) => {
    const s = Math.min(im.naturalWidth, im.naturalHeight),
      x = x0 + i * (S + gap);
    g.save();
    rr(x, y, S, S, 36);
    g.clip();
    g.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, x, y, S, S);
    g.restore();
  });
  text(
    `${NAMES.join(" · ")}　在一起第 ${Math.round((today() - LOVE_START) / 864e5) + 1} 天`,
    W / 2,
    H - 170,
    44,
    700,
    0.95,
  );
  text("我們的戀愛遊戲基地", W / 2, H - 100, 36, 600, 0.75);
  await shareOrSave(c, `戀愛基地_${d.title.replace(/\s/g, "")}回顧.png`);
}
// 做好的圖：手機能分享就叫分享選單（可以存到相簿、傳 LINE），不行就下載
async function shareOrSave(canvas, name) {
  const blob = await new Promise((r) => canvas.toBlob(r, "image/png")),
    file = new File([blob], name, { type: "image/png" });
  try {
    if (canShareFiles() && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "我們的戀愛遊戲基地" });
      return;
    }
  } catch (e) {
    if (e?.name === "AbortError") return;
  }
  downloadBlob(name, blob);
  toast("存好了 ⬇️");
}
// 4：約會回憶卡存成一張圖（1080×1920）：上半封面照＋名稱日期，下面行程、兩個人那天的一句話
async function saveMemImage(id) {
  const d = store.dates.find((x) => x.id === id);
  if (!d) return;
  const W = 1080,
    H = 1920,
    c = document.createElement("canvas"),
    g = c.getContext("2d"),
    font = getComputedStyle(document.body).fontFamily,
    F = (px, wgt = 800) => `${wgt} ${px}px ${font}`,
    ps = calAllPhotos()
      .filter((p) => p.date === d.date && !p.trashed)
      .sort(byAt),
    cover = ps.find((p) => p.cap) || ps[0],
    es = entries.filter((e) => e.date === d.date).sort(byAt),
    line = (e) => e.say || e.mood || e.funny || e.food || e.s1 || e.s2 || "",
    n = Math.round((fromKey(d.date) - LOVE_START) / 864e5) + 1;
  c.width = W;
  c.height = H;
  await document.fonts?.ready;
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#2a1220");
  bg.addColorStop(1, "#14080f");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  const text = (t, x, y, px, wgt, col = "#fff", align = "left") => {
    g.font = F(px, wgt);
    g.fillStyle = col;
    g.textAlign = align;
    g.fillText(t, x, y);
  };
  const cut = (t, px, maxW) => {
    g.font = F(px, 600);
    let o = "";
    for (const ch of String(t)) {
      if (g.measureText(o + ch + "…").width > maxW) return o + "…";
      o += ch;
    }
    return o;
  };
  // 封面
  const CH = 1000;
  const im = cover
    ? await new Promise((res) => {
        const x = new Image();
        x.onload = () => res(x);
        x.onerror = () => res(null);
        x.src = picCache.get(cover.id) || cover.th;
      })
    : null;
  if (im) {
    const r = Math.max(W / im.naturalWidth, CH / im.naturalHeight),
      w = im.naturalWidth * r,
      h = im.naturalHeight * r;
    g.drawImage(im, (W - w) / 2, (CH - h) / 2, w, h);
  } else {
    const pg = g.createLinearGradient(0, 0, W, CH);
    pg.addColorStop(0, "#ff8db4");
    pg.addColorStop(1, "#e83f7a");
    g.fillStyle = pg;
    g.fillRect(0, 0, W, CH);
  }
  const sh = g.createLinearGradient(0, CH * 0.45, 0, CH);
  sh.addColorStop(0, "rgba(20,8,15,0)");
  sh.addColorStop(1, "rgba(20,8,15,1)");
  g.fillStyle = sh;
  g.fillRect(0, 0, W, CH);
  text(cut(d.title || "約會", 84, W - 160), 80, CH - 110, 84, 800);
  text(`${fullDate(d.date)}・在一起第 ${n} 天`, 80, CH - 40, 40, 700, "rgba(255,255,255,.85)");
  // 行程（最多 6 站）
  let y = CH + 90;
  const stops = (d.stops || []).slice(0, 6);
  stops.forEach((st, i) => {
    g.fillStyle = "#ff6b9e";
    g.beginPath();
    g.arc(110, y - 14, 10, 0, Math.PI * 2);
    g.fill();
    if (i < stops.length - 1) g.fillRect(108, y, 4, 58);
    if (st.t) text(st.t, 80 + 60, y, 36, 700, "rgba(255,255,255,.7)");
    text(cut(stopName(st), 40, W - 360), st.t ? 280 : 140, y, 40, 700);
    y += 72;
  });
  // 兩個人那天的一句話
  const said = NAMES.map((nm) => es.find((e) => e.by === nm && line(e))).filter(Boolean);
  y += stops.length ? 30 : 0;
  said.slice(0, 2).forEach((e) => {
    g.fillStyle = e.by === NAMES[0] ? "rgba(56,180,234,.16)" : "rgba(52,199,89,.16)";
    g.beginPath();
    g.roundRect(80, y, W - 160, 130, 30);
    g.fill();
    text(e.by, 120, y + 52, 32, 800, e.by === NAMES[0] ? "#8fdcff" : "#7ee29b");
    text(cut("「" + line(e), 38, W - 280) + "」", 120, y + 104, 38, 600);
    y += 160;
  });
  text("我們的戀愛遊戲基地", W / 2, H - 80, 34, 600, "rgba(255,255,255,.55)", "center");
  await shareOrSave(c, `戀愛基地_${d.date}_${String(d.title || "約會").slice(0, 12)}.png`);
}
function openRecap(year, month, cal) {
  const yrs = bookCount();
  year = Math.max(1, Math.min(+year || yrs, yrs));
  const d = recapData(year, month ? Math.max(1, +month) : 0, +cal || 0);
  if (!d.entries && !d.photos.length) {
    toast(`${d.word}還沒有回憶可以回顧`);
    return;
  }
  const pages = recapPages(d),
    w = $("recap");
  w.innerHTML =
    `<div class="rc-bars">${pages.map(() => `<i><b></b></i>`).join("")}</div>` +
    `<button type="button" class="show-btn rc-x" aria-label="結束回顧">${ico("x")}</button>` +
    pages.map((p) => `<section class="rc-page ${p.c}">${p.h}</section>`).join("");
  w.hidden = false;
  document.documentElement.classList.add("lb-lock");
  history.pushState({ recap: 1 }, "", location.hash);
  recap = { i: -1, n: pages.length, t: 0, held: false, start: 0, left: RECAP_MS, d };
  w.style.setProperty("--dur", RECAP_MS + "ms");
  recapGo(0);
}
function recapGo(i) {
  if (!recap) return;
  if (i >= recap.n) {
    stopRecapByUser();
    return;
  }
  i = Math.max(0, i);
  const w = $("recap"),
    pages = w.querySelectorAll(".rc-page"),
    bars = w.querySelectorAll(".rc-bars i");
  recap.i = i;
  pages.forEach((p, k) => p.classList.toggle("on", k === i));
  bars.forEach((b, k) => {
    b.className = k < i ? "done" : k === i ? "run" : "";
  });
  // 數字從 0 跳到真正的數
  pages[i].querySelectorAll("[data-to]").forEach((el) => {
    const to = +el.dataset.to,
      t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 900);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1 && recap && recap.i === i) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  haptic(10);
  clearTimeout(recap.t);
  recap.start = Date.now();
  recap.left = RECAP_MS;
  // 最後一頁停著（有「存成圖片」），點右邊或往下滑才結束
  if (i < recap.n - 1) recap.t = setTimeout(() => recapGo(i + 1), RECAP_MS);
}
function recapHold(on) {
  if (!recap || recap.held === on) return;
  recap.held = on;
  $("recap").classList.toggle("paused", on);
  if (on) {
    clearTimeout(recap.t);
    recap.left -= Date.now() - recap.start;
  } else {
    recap.start = Date.now();
    if (recap.i < recap.n - 1) recap.t = setTimeout(() => recapGo(recap.i + 1), Math.max(300, recap.left));
  }
}
function stopRecap() {
  if (!recap) return;
  clearTimeout(recap.t);
  recap = null;
  $("recap").hidden = true;
  $("recap").innerHTML = "";
  document.documentElement.classList.remove("lb-lock");
}
function stopRecapByUser() {
  if (history.state && history.state.recap) history.back();
  else stopRecap();
}
(() => {
  const w = $("recap");
  let x0 = null,
    y0 = 0,
    t0 = 0,
    holdT = 0;
  const down = (x, y) => {
    x0 = x;
    y0 = y;
    t0 = Date.now();
    holdT = setTimeout(() => recapHold(true), 220);
  };
  const up = (x, y) => {
    clearTimeout(holdT);
    if (x0 === null || !recap) return;
    const dx = x - x0,
      dy = y - y0,
      held = recap.held;
    x0 = null;
    if (held) {
      recapHold(false);
      return;
    }
    if (dy > 90 && dy > Math.abs(dx)) stopRecapByUser();
    else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) recapGo(recap.i + (dx < 0 ? 1 : -1));
    else if (Date.now() - t0 < 400) recapGo(recap.i + (x < innerWidth / 3 ? -1 : 1));
  };
  w.addEventListener(
    "touchstart",
    (e) => {
      if (e.target.closest(".rc-x,.rc-save")) return;
      down(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true },
  );
  w.addEventListener("touchend", (e) => {
    if (e.target.closest(".rc-x,.rc-save")) return;
    e.preventDefault();
    up(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
  });
  w.addEventListener("mousedown", (e) => {
    if (e.target.closest(".rc-x,.rc-save") || e.button) return;
    down(e.clientX, e.clientY);
  });
  w.addEventListener("mouseup", (e) => {
    if (e.target.closest(".rc-x,.rc-save")) return;
    up(e.clientX, e.clientY);
  });
  w.addEventListener("click", (e) => {
    if (e.target.closest(".rc-x")) stopRecapByUser();
    const sv = e.target.closest(".rc-save");
    if (sv && recap) busyBtn(sv, () => saveRecapImage(recap.d));
  });
  document.addEventListener("keydown", (e) => {
    if (!recap) return;
    if (e.key === "Escape") stopRecapByUser();
    else if (e.key === "ArrowRight") recapGo(recap.i + 1);
    else if (e.key === "ArrowLeft") recapGo(recap.i - 1);
  });
  document.addEventListener("visibilitychange", () => recap && recapHold(document.hidden));
})();
// 特別的日子（週年、生日、紀念日、滿月、七夕，跟月曆標的一樣）：打開網站時慶祝一次（每台手機一天一次），首頁卡片那天會發光
const PARTY_DAY_KEY = "love-base-party-day";
function maybeDayParty() {
  if (!dataReady) return;
  const tk = key(today()),
    sp = specialOf(tk);
  // 12/31：今年最後一天，慶祝卡片直接播「我們的 今年」年度回顧（一天一次）
  if (!sp && tk.slice(5) === "12-31" && lsGet(PARTY_DAY_KEY) !== tk) {
    lsSet(PARTY_DAY_KEY, tk);
    const y = today().getFullYear();
    celebrate({
      icon: ico("sparkles"),
      title: `今年最後一天`,
      sub: `我們的 ${y} 整理好了，一起看看吧`,
      btn: "看年度回顧",
      act: () => openRecap(0, 0, y),
    });
    return;
  }
  $("top").classList.toggle("party-day", !!sp);
  if (!sp || lsGet(PARTY_DAY_KEY) === tk) return;
  lsSet(PARTY_DAY_KEY, tk);
  const me = myName(),
    n = Math.round((fromKey(tk) - LOVE_START) / 864e5) + 1,
    t = sp.text;
  if (/週年/.test(t)) {
    const y = parseInt(t, 10);
    celebrate({
      icon: ico("confetti"),
      title: `在一起 ${y} 週年！`,
      sub: `一起走過 ${n - 1} 天，謝謝你一直都在`,
      btn: "看這一年的回顧",
      act: () => openRecap(y),
    });
  } else if (/生日/.test(t)) {
    const mine = t.includes(me),
      other = NAMES.filter((x) => x !== me && t.includes(x)).join("、");
    celebrate({
      icon: ico("cake"),
      tone: "gold",
      title: mine ? `生日快樂，${me}！` : `今天是${other}的生日！`,
      sub: mine ? (other ? `也祝${other}生日快樂！` : "今天是屬於你的日子") : `記得跟${other}說生日快樂`,
    });
  } else if (/七夕/.test(t)) celebrate({ icon: ico("sparkles"), title: "七夕情人節快樂", sub: "今天要記得說我愛你" });
  else if (/個月/.test(t) && monthsDone() > 0)
    // 34：每月紀念日（在一起滿 N 個月）→ 慶祝卡片可以直接看這個月的回顧
    celebrate({
      icon: ico("heart"),
      title: `${t}！`,
      sub: "這個月的回憶整理好了，一起看看吧",
      btn: "看這個月的回顧",
      act: () => openRecap(0, monthsDone()),
    });
  else celebrate({ icon: ico("heart"), title: `${t}！`, sub: "謝謝你們每一天都在" });
}
