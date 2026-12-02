// 備份的「回憶冊」版面：網站下載的備份、Google Apps Script 每月自動備份都用這一份（自己完整、不依賴網站的其他程式，
// tools/build.mjs 會把它接進 app.min.js，也接在 tools/gas/backup.gs 後面）。
// data：備份的原始資料 { done, diary, photos, pics }（done 裡的每月封存 x~arch~ 會先攤開）
// o：{ names: [寒冰, 夏夏], start: "2026-11-04", today: "YYYY-MM-DD", month: "YYYY-MM"（只做那個月；不給＝全部）,
//      year: "YYYY"（年度回憶冊：每個月一張精華卡，不放每一天，檔案才不會太大）,
//      full: 完整備份（第一頁多「怎麼補回資料」）, tail: 放在 </body> 前面的字（還原用的資料） }
function memoryBook(data, o) {
  const esc = (s) =>
    String(s == null ? "" : s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const N = o.names || [],
    month = o.month || "",
    year = month ? "" : o.year || "",
    scope = month || year,
    live = (obj) =>
      Object.keys(obj || {})
        .map((id) => Object.assign({ id: id }, obj[id]))
        .filter((x) => x && !x.trashed);
  // 每月封存攤回一筆一筆（原本就有的那筆優先）
  const done = {};
  Object.keys(data.done || {}).forEach((k) => {
    const v = data.done[k];
    if (k.indexOf("x~arch~") === 0) Object.keys((v && v.items) || {}).forEach((ik) => (done["x~" + ik] = v.items[ik]));
  });
  Object.keys(data.done || {}).forEach((k) => {
    if (k.indexOf("x~arch~") !== 0) done[k] = data.done[k];
  });
  const xs = (c) =>
    Object.keys(done)
      .filter((k) => k.indexOf("x~" + c + "~") === 0)
      .map((k) => Object.assign({ id: k.split("~").slice(2).join("~") }, done[k]))
      .filter((x) => x && !x.trashed)
      .sort((a, b) => String(a.at || "").localeCompare(String(b.at || "")));
  const pics = data.pics || {},
    diary = live(data.diary).sort((a, b) => (String(a.date) + a.at).localeCompare(String(b.date) + b.at)),
    photos = live(data.photos).sort((a, b) => String(a.at || "").localeCompare(String(b.at || ""))),
    replies = xs("replies"),
    hugs = xs("hugs"),
    dates = xs("dates"),
    rounds = xs("rounds"),
    answers = xs("answers"),
    caps = xs("capsules"),
    wishes = xs("wishes");
  const inM = (k) => /^\d{4}-\d{2}-\d{2}$/.test(String(k || "")) && (!scope || String(k).indexOf(scope) === 0);
  const ymd = (k) => String(k).split("-").map(Number),
    utc = (k) => {
      const p = ymd(k);
      return Date.UTC(p[0], p[1] - 1, p[2]);
    },
    dayN = (k) => Math.round((utc(k) - utc(o.start)) / 864e5) + 1,
    wd = (k) => "日一二三四五六"[new Date(utc(k)).getUTCDay()],
    md = (k) => {
      const p = ymd(k);
      return p[1] + "/" + p[2];
    },
    dayOfAt = (at) => {
      const t = new Date(at);
      if (isNaN(t)) return "";
      const d = new Date(t.getTime() + 8 * 3600e3);
      return d.toISOString().slice(0, 10);
    };
  // 線條圖示（跟網站同一套風格，不用表情符號）
  const IC = {
    heart: '<path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/>',
    star: '<path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z"/>',
    camera:
      '<path d="M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2"/><path d="M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/>',
    book: '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-11a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1m3 0v18"/>',
    pin: '<path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z"/>',
    msg: '<path d="M8 9h8"/><path d="M8 13h6"/><path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12z"/>',
    dice: '<path d="M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z"/><path d="M8.5 8.5l0 .01"/><path d="M12 12l0 .01"/><path d="M15.5 15.5l0 .01"/>',
    glass:
      '<path d="M6.5 7h11"/><path d="M6.5 17h11"/><path d="M6 20v-2a6 6 0 1 1 12 0v2a1 1 0 0 1 -1 1h-10a1 1 0 0 1 -1 -1z"/><path d="M6 4v2a6 6 0 1 0 12 0v-2a1 1 0 0 0 -1 -1h-10a1 1 0 0 0 -1 1z"/>',
    flame:
      '<path d="M12 10.941c2.333 -3.308 .167 -7.823 -1 -8.941c0 3.395 -2.235 5.299 -3.667 6.706c-1.43 1.408 -2.333 3.621 -2.333 5.588c0 3.704 3.134 6.706 7 6.706s7 -3.002 7 -6.706c0 -1.712 -1.232 -4.403 -2.333 -5.588c-2.084 3.353 -3.257 3.353 -4.667 2.235"/>',
    check: '<path d="M5 12l5 5l10 -10"/>',
  };
  const ic = (n) =>
    '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
    IC[n] +
    "</svg>";
  const who = (n) => (n === N[0] ? "a" : n === N[1] ? "b" : "c"),
    img = (p) => (p && (p.th || (pics[p.id] && pics[p.id].img))) || "";
  // 每一天的東西
  const days = {};
  const day = (k) => (days[k] = days[k] || { es: [], ps: [], ds: [], rs: [], caps: [], ws: [] });
  diary.filter((e) => inM(e.date)).forEach((e) => day(e.date).es.push(e));
  photos.filter((p) => inM(p.date)).forEach((p) => day(p.date).ps.push(p));
  dates.filter((d) => d.done && inM(d.date)).forEach((d) => day(d.date).ds.push(d));
  rounds.forEach((r) => {
    const k = r.day || dayOfAt(r.at);
    const as = answers.filter((a) => a.round === r.id);
    if (inM(k) && new Set(as.map((a) => a.by)).size >= 2) day(k).rs.push([r, as]);
  });
  caps.filter((c) => inM(c.openDate) && c.openDate <= o.today).forEach((c) => day(c.openDate).caps.push(c));
  wishes.filter((w) => w.done && inM(w.doneDate)).forEach((w) => day(w.doneDate).ws.push(w));
  const keys = Object.keys(days).sort();
  // 數字
  const both = keys.filter((k) => {
      const s = new Set(days[k].es.map((e) => e.by).concat(days[k].ps.map((p) => p.by)));
      return N.every((n) => s.has(n));
    }).length,
    missBy = {};
  hugs.forEach((h) => {
    const ds = h.days || {};
    const ks = Object.keys(ds).length ? ds : { [dayOfAt(h.at)]: h.n || 1 };
    Object.keys(ks).forEach((k) => {
      if (inM(k)) missBy[h.by] = (missBy[h.by] || 0) + (+ks[k] || 0);
    });
  });
  const missN = Object.keys(missBy).reduce((s, k) => s + missBy[k], 0),
    rated = keys
      .map((k) => {
        const v = days[k].es.filter((e) => +e.happy > 0).map((e) => +e.happy);
        return [k, v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0];
      })
      .filter((x) => x[1]),
    best = rated.slice().sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]))[0];
  const allPs = keys.reduce((a, k) => a.concat(days[k].ps), []),
    cover = allPs.filter((p) => p.cap)[0] || (best && days[best[0]].ps[0]) || allPs[0];
  const title = month
    ? ymd(month + "-01")[0] + " 年 " + ymd(month + "-01")[1] + " 月"
    : year
      ? year + " 年"
      : keys.length
        ? "從 " + md(keys[0]) + " 到 " + md(keys[keys.length - 1])
        : "我們的回憶";
  const stat = (n, l, icn) => '<div class="st">' + ic(icn) + "<b>" + esc(n) + "</b><span>" + esc(l) + "</span></div>";
  // 一篇日記：照網站的欄位
  const lines = (e) =>
    [
      ["心情", e.mood],
      ["吃了", e.food],
      ["最好笑", e.funny],
      ["想對你說", e.say],
    ]
      .filter((x) => x[1])
      .map((x) => '<p><i class="lb">' + x[0] + "</i>" + esc(x[1]) + "</p>")
      .join("") +
    (e.s1 || e.s2
      ? '<p class="q">今天雖然' + esc(e.s1 || "＿＿") + "，但因為有你" + esc(e.s2 || "＿＿") + "。</p>"
      : "");
  const repl = (id) =>
    replies
      .filter((r) => r.entry === id && r.kind === "text")
      .map((r) => '<p class="re ' + who(r.by) + '"><b>' + esc(r.by) + "</b>" + esc(r.text) + "</p>")
      .join("");
  const photoGrid = (ps) =>
    ps.length
      ? '<div class="ph' +
        (ps.length === 1 ? " one" : "") +
        '">' +
        ps
          .map(
            (p) =>
              "<figure>" +
              (img(p) ? '<img src="' + esc(img(p)) + '" alt="" loading="lazy">' : "") +
              (p.cap ? "<figcaption>" + esc(p.cap) + "</figcaption>" : "") +
              repl(p.id) +
              "</figure>",
          )
          .join("") +
        "</div>"
      : "";
  const dayCard = (k) => {
    const D = days[k],
      entryPh = (e) => D.ps.filter((p) => p.entry === e.id),
      loose = D.ps.filter((p) => !p.entry || !D.es.some((e) => e.id === p.entry));
    return (
      '<article class="day" id="d' +
      esc(k) +
      '"><header><b>' +
      esc(md(k)) +
      "</b><span>（" +
      wd(k) +
      "）" +
      (dayN(k) > 0 ? "・在一起第 " + dayN(k) + " 天" : "") +
      "</span></header>" +
      D.ds
        .map(
          (d) =>
            '<div class="date"><h4>' +
            ic("pin") +
            esc(d.title || "約會") +
            "</h4>" +
            ((d.stops || []).length
              ? "<ol>" +
                d.stops
                  .map((s) => "<li>" + (s.t ? "<i>" + esc(s.t) + "</i>" : "") + esc(s.text || "") + "</li>")
                  .join("") +
                "</ol>"
              : "") +
            "</div>",
        )
        .join("") +
      photoGrid(loose) +
      (D.es.length
        ? '<div class="es">' +
          D.es
            .map(
              (e) =>
                '<div class="e ' +
                who(e.by) +
                '"><h5>' +
                esc(e.by) +
                (e.happy ? '<span class="hp">' + ic("star") + esc(e.happy) + "/10</span>" : "") +
                "</h5>" +
                lines(e) +
                photoGrid(entryPh(e)) +
                repl(e.id) +
                "</div>",
            )
            .join("") +
          "</div>"
        : "") +
      D.rs
        .map(
          (x) =>
            '<div class="qa"><h4>' +
            ic("dice") +
            esc(x[0].q) +
            "</h4>" +
            x[1].map((a) => '<p class="' + who(a.by) + '"><b>' + esc(a.by) + "</b>" + esc(a.text) + "</p>").join("") +
            "</div>",
        )
        .join("") +
      D.caps
        .map(
          (c) =>
            '<div class="cap"><h4>' +
            ic("glass") +
            "打開時光膠囊・" +
            esc(c.by) +
            "寫的</h4><p>" +
            esc(c.text) +
            "</p></div>",
        )
        .join("") +
      D.ws.map((w) => '<p class="wish">' + ic("check") + "一起做到了：" + esc(w.text) + "</p>").join("") +
      "</article>"
    );
  };
  // 依月份分段（完整備份有很多個月，前面放目錄）
  const months = [];
  keys.forEach((k) => {
    const m = k.slice(0, 7);
    if (months[months.length - 1] !== m) months.push(m);
  });
  const mName = (m) => ymd(m + "-01")[0] + " 年 " + ymd(m + "-01")[1] + " 月";
  // 年度回憶冊：每個月一張精華卡（數字、最多 6 張照片、最幸福的一天、兩個人各一句想對對方說的話）
  const happyOf = (k) => {
    const r = rated.filter((x) => x[0] === k)[0];
    return r ? r[1] : 0;
  };
  const pickPs = (ks, n) => {
    const ps = ks.reduce((a, k) => a.concat(days[k].ps.filter((p) => img(p))), []);
    const seen = {},
      out = [];
    ps.filter((p) => p.cap)
      .concat(ps.slice().sort((a, b) => happyOf(b.date) - happyOf(a.date)))
      .forEach((p) => {
        if (out.length < n && !seen[p.id]) {
          seen[p.id] = 1;
          out.push(p);
        }
      });
    return out.sort((a, b) => String(a.date + a.at).localeCompare(String(b.date + b.at)));
  };
  const yearCard = (m) => {
    const ks = keys.filter((k) => k.indexOf(m) === 0),
      es = ks.reduce((a, k) => a.concat(days[k].es), []),
      pn = ks.reduce((s, k) => s + days[k].ps.length, 0),
      dn = ks.reduce((s, k) => s + days[k].ds.length, 0),
      bm = ks.filter((k) => happyOf(k)).sort((a, b) => happyOf(b) - happyOf(a) || b.localeCompare(a))[0],
      says = N.map(
        (n) =>
          es
            .filter((e) => e.by === n && e.say)
            .sort((a, b) => (+b.happy || 0) - (+a.happy || 0) || String(b.date).localeCompare(String(a.date)))[0],
      ).filter(Boolean);
    return (
      '<article class="day ym"><div class="ymn">' +
      "<span>" +
      ic("book") +
      es.length +
      " 篇日記</span>" +
      "<span>" +
      ic("camera") +
      pn +
      " 張照片</span>" +
      (dn ? "<span>" + ic("pin") + dn + " 次約會</span>" : "") +
      "</div>" +
      photoGrid(pickPs(ks, 6)).replace(/<p class="re[^]*?<\/p>/g, "") +
      (bm
        ? '<p class="wish">' +
          ic("star") +
          "最幸福的一天：" +
          esc(md(bm)) +
          "（" +
          wd(bm) +
          "）・" +
          esc(happyOf(bm).toFixed(1)) +
          " 分</p>"
        : "") +
      says
        .map(
          (e) =>
            '<div class="e ' +
            who(e.by) +
            '"><h5>' +
            esc(e.by) +
            '想對你說<span class="hp">' +
            esc(md(e.date)) +
            "</span></h5><p>" +
            esc(e.say) +
            "</p></div>",
        )
        .join("") +
      "</article>"
    );
  };
  const body = months
    .map(
      (m) =>
        '<section id="m' +
        esc(m) +
        '">' +
        (month ? "" : '<h2 class="mh">' + esc(mName(m)) + "</h2>") +
        (year
          ? yearCard(m)
          : keys
              .filter((k) => k.indexOf(m) === 0)
              .map(dayCard)
              .join("")) +
        "</section>",
    )
    .join("");
  const toc =
    !month && months.length > 1
      ? '<nav class="toc">' +
        months
          .map(
            (m) =>
              '<a href="#m' +
              esc(m) +
              '">' +
              esc(mName(m)) +
              "<span>" +
              keys.filter((k) => k.indexOf(m) === 0).length +
              " 天</span></a>",
          )
          .join("") +
        "</nav>"
      : "";
  const css =
    ":root{--bg:#fff5f8;--card:#fff;--fg:#2c1422;--mu:#78526a;--line:#f0d5e1;--pk:#bd2659;--a:#0b8fcc;--b:#138a40;--sa:#e6f4fb;--sb:#e8f6ec}" +
    "@media (prefers-color-scheme:dark){:root{--bg:#0d0811;--card:#1f1220;--fg:#fdf2f7;--mu:#d3bacb;--line:#3a2234;--pk:#ff6b9e;--a:#8fdcff;--b:#7ee29b;--sa:#132532;--sb:#12271a}}" +
    ":root{color-scheme:light dark}*{box-sizing:border-box}html{background:var(--bg)}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.7 'Huninn',ui-rounded,'SF Pro Rounded',-apple-system,'PingFang TC','Noto Sans CJK TC',system-ui,sans-serif;-webkit-font-smoothing:antialiased}" +
    "main{max-width:720px;margin:0 auto;padding:18px 14px 60px}.ic{width:18px;height:18px;flex:none;vertical-align:-3px}" +
    ".cover{position:relative;border-radius:28px;overflow:hidden;color:#fff;background:linear-gradient(145deg,#ff8db4,#e83f7a 55%,#ff9a62);box-shadow:0 18px 40px -18px rgba(200,40,100,.6);margin-bottom:18px}" +
    ".cover>img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}.cover .t{position:relative;padding:22px 22px 20px;text-align:center}" +
    ".cover>img+.t{position:absolute;left:0;right:0;bottom:0;padding-top:70px;background:linear-gradient(transparent,rgba(30,8,20,.72))}" +
    ".cover small{display:block;font-weight:700;opacity:.9;letter-spacing:.08em}.cover h1{margin:2px 0 4px;font-size:34px;line-height:1.2}.cover p{margin:0;font-weight:700;opacity:.92}" +
    ".stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:10px;margin:0 0 18px}" +
    ".st{display:flex;flex-direction:column;align-items:center;gap:2px;padding:14px 8px;border-radius:20px;background:var(--card);border:1px solid var(--line);text-align:center}" +
    ".st .ic{color:var(--pk);width:22px;height:22px}.st b{font-size:26px;line-height:1.2}.st span{font-size:13px;color:var(--mu);font-weight:700}" +
    ".best{display:flex;align-items:center;gap:10px;padding:14px 16px;border-radius:20px;background:linear-gradient(135deg,rgba(255,107,158,.16),rgba(255,180,90,.14));border:1px solid var(--line);margin:0 0 18px;font-weight:700}.best .ic{color:var(--pk)}" +
    ".toc{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}.toc a{display:flex;gap:8px;align-items:center;padding:8px 14px;border-radius:99px;background:var(--card);border:1px solid var(--line);color:var(--fg);text-decoration:none;font-weight:700}.toc span{color:var(--mu);font-size:13px}" +
    ".mh{position:sticky;top:0;z-index:2;margin:26px 0 12px;padding:10px 4px;background:var(--bg);font-size:22px}" +
    ".day{background:var(--card);border:1px solid var(--line);border-radius:24px;padding:16px;margin:0 0 14px;box-shadow:0 8px 24px -18px rgba(150,30,80,.35)}" +
    ".day>header{display:flex;align-items:baseline;gap:6px;margin:0 0 10px}.day>header b{font-size:22px;color:var(--pk)}.day>header span{color:var(--mu);font-weight:700;font-size:14px}" +
    ".es{display:grid;gap:10px}@media (min-width:600px){.es{grid-template-columns:1fr 1fr}}" +
    ".e{border-radius:18px;padding:12px 14px}.e.a{background:var(--sa)}.e.b{background:var(--sb)}.e.c{background:var(--bg)}" +
    ".e h5{display:flex;align-items:center;justify-content:space-between;margin:0 0 4px;font-size:15px}.e.a h5{color:var(--a)}.e.b h5{color:var(--b)}" +
    ".hp{display:inline-flex;align-items:center;gap:3px;color:var(--pk);font-size:14px}.hp .ic{width:15px;height:15px}" +
    ".e p{margin:4px 0;white-space:pre-wrap;overflow-wrap:anywhere}.lb{display:inline-block;min-width:4.5em;font-style:normal;color:var(--mu);font-size:13px;font-weight:700}" +
    ".q{padding:8px 12px;border-radius:14px;background:rgba(255,107,158,.12);font-weight:700}" +
    ".re{margin:6px 0 0;padding:6px 10px;border-radius:12px;background:var(--bg);font-size:14px}.re b{margin-right:6px}.re.a b{color:var(--a)}.re.b b{color:var(--b)}" +
    ".ph{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.ph.one{grid-template-columns:1fr}" +
    ".ph figure{margin:0}.ph img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:14px}.ph.one img{aspect-ratio:4/3}" +
    "figcaption{font-size:13px;color:var(--mu);padding:4px 2px 0;font-weight:700}" +
    ".date,.qa,.cap{margin:10px 0;padding:12px 14px;border-radius:18px;background:var(--bg);border:1px solid var(--line)}" +
    ".date h4,.qa h4,.cap h4{display:flex;align-items:center;gap:6px;margin:0 0 6px;font-size:15px}.date h4 .ic,.qa h4 .ic,.cap h4 .ic{color:var(--pk)}" +
    ".date ol{margin:0;padding-left:20px}.date li i{font-style:normal;color:var(--mu);font-weight:700;margin-right:8px}" +
    ".qa p{margin:4px 0}.qa p b{margin-right:8px}.qa p.a b{color:var(--a)}.qa p.b b{color:var(--b)}.cap p{margin:0;white-space:pre-wrap}" +
    ".wish{display:flex;align-items:center;gap:6px;margin:8px 0 0;font-weight:700}.wish .ic{color:var(--b)}" +
    ".ymn{display:flex;flex-wrap:wrap;gap:8px 16px;margin:0 0 6px;font-weight:700;color:var(--mu)}.ymn span{display:inline-flex;align-items:center;gap:5px}.ymn .ic{color:var(--pk)}.ym .e{margin-top:10px}.ym figcaption{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.ym .wish .ic{color:var(--pk)}" +
    ".cover .cl{display:grid;grid-template-columns:1fr 1fr;gap:2px}.cover .cl img{display:block;width:100%;aspect-ratio:1;object-fit:cover}.cover>.cl+.t{position:absolute;left:0;right:0;bottom:0;padding-top:70px;background:linear-gradient(transparent,rgba(30,8,20,.72))}" +
    // 列印／存成 PDF：一律用淺色、每一天不要被切成兩半、背景色照印
    "@media print{:root{--bg:#fff;--card:#fff;--fg:#2c1422;--mu:#78526a;--line:#f0d5e1;--pk:#bd2659;--a:#0b6f9e;--b:#138a40;--sa:#e6f4fb;--sb:#e8f6ec}" +
    "html,body{background:#fff}main{max-width:none;padding:0}.mh{position:static;break-after:avoid}.day,.st,.best,.e,figure{break-inside:avoid}.day{box-shadow:none}" +
    ".cover,.e,.q,.best,.st,.re,.date,.qa,.cap{-webkit-print-color-adjust:exact;print-color-adjust:exact}.toc{display:none}}" +
    ".foot{margin-top:28px;padding:14px 16px;border-radius:18px;border:1px dashed var(--line);color:var(--mu);font-size:14px;text-align:center}";
  const head =
    '<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>" +
    esc((scope ? "回憶冊 " + title + (year ? "度" : "") : "戀愛基地備份 " + o.today) + "・" + N.join("・")) +
    '</title><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Huninn&display=swap"><style>' +
    css +
    "</style></head><body><main>";
  // 年度封面：四個不同月份各挑一張拼起來（不夠四張就用一張大的）
  const yearCover = year
    ? months
        .map(
          (m) =>
            pickPs(
              keys.filter((k) => k.indexOf(m) === 0),
              1,
            )[0],
        )
        .filter(Boolean)
        .filter((p, i, a) => a.length <= 4 || i % Math.ceil(a.length / 4) === 0)
        .slice(0, 4)
    : [];
  const nums =
    '<div class="stats">' +
    stat(
      keys.reduce((s, k) => s + days[k].es.length, 0),
      "篇日記",
      "book",
    ) +
    stat(allPs.length, "張照片", "camera") +
    stat(both, "天兩個人都完成", "flame") +
    (missN ? stat(missN, "次想你", "heart") : "") +
    (dates.filter((d) => d.done && inM(d.date)).length
      ? stat(dates.filter((d) => d.done && inM(d.date)).length, "次約會", "pin")
      : "") +
    "</div>";
  const bestHtml = best
    ? '<div class="best">' +
      ic("star") +
      "<span>最幸福的一天：" +
      '<a href="' +
      (year ? "#m" + esc(best[0].slice(0, 7)) : "#d" + esc(best[0])) +
      '" style="color:inherit">' +
      esc(md(best[0])) +
      "（" +
      wd(best[0]) +
      "）</a>・平均 " +
      esc(best[1].toFixed(1)) +
      " 分</span></div>"
    : "";
  return (
    head +
    '<header class="cover">' +
    (yearCover.length === 4
      ? '<div class="cl">' + yearCover.map((p) => '<img src="' + esc(img(p)) + '" alt="">').join("") + "</div>"
      : cover && img(cover)
        ? '<img src="' + esc(img(cover)) + '" alt="">'
        : "") +
    '<div class="t"><small>' +
    esc(N.join(" ・ ")) +
    "</small><h1>" +
    esc(month ? title + "回憶冊" : year ? title + "度回憶冊" : "我們的回憶冊") +
    "</h1><p>" +
    esc(
      scope
        ? keys.length && dayN(keys[keys.length - 1]) > 0
          ? "在一起第 " + Math.max(1, dayN(keys[0])) + "～" + dayN(keys[keys.length - 1]) + " 天"
          : ""
        : title,
    ) +
    "</p></div></header>" +
    nums +
    bestHtml +
    toc +
    body +
    (keys.length ? "" : '<p class="foot">這段時間還沒有紀錄。</p>') +
    '<p class="foot">' +
    (o.full
      ? "這是完整備份（" +
        esc(o.today) +
        "）。要補回資料時，到網站「更多 → 設定 → 資料備份 → 從備份檔補回資料」選這個檔案。"
      : "我們的戀愛遊戲基地・" + esc(o.today) + " 製作") +
    "</p></main>" +
    (o.tail || "") +
    "</body></html>"
  );
}
