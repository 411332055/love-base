// 離線提示條：兩個小角色打瞌睡；每一頁滑到最底：兩個小角色從下面的選單後面探出頭揮手
// 往下拉重新整理（彈力繩）：兩個小角色掛在畫面頂端的彈力繩上，往下拉繩子被拉長、越拉越緊；手指左右晃它們跟著盪。
// 拉到一半兩個人轉向對方、中間的愛心慢慢填滿；拉滿愛心發光、變愛心眼、輕震一下；
// 放開：拉滿就被彈上去、愛心炸開、重新整理網頁；沒拉滿就像彈力繩一樣彈幾下縮回去。
// 只在「加到主畫面」打開時才有（瀏覽器本身就有下拉更新，兩個會打架）。
// 下拉重新整理的常數：拉滿距離、最大拉伸、更新中懸掛高度、最少動畫時間與換版逾時
const PTR_FULL = 96,
  PTR_MAX = 150,
  PTR_HOLD = 74,
  PTR_SWAY_MAX = 40,
  PTR_MIN_WAIT_MS = 700,
  PTR_RELOAD_MS = 900,
  PTR_DATA_TIMEOUT_MS = 6000,
  PTR_SHOW_FALLBACK_MS = 7000;

// 建立（或沿用剛換版前畫好的）.ptr2 元素與繩子、小人、愛心參照
function ptrInitDom() {
  const reuse = document.querySelector(".ptr2"),
    el = reuse || document.createElement("div");
  el.className = el.className || "ptr2";
  el.setAttribute("aria-hidden", "true");
  if (!reuse) {
    el.innerHTML =
      `<i class="ptr-r r1"></i><i class="ptr-r r2"></i><i class="ptr-r r3"></i><i class="ptr-r r4"></i>` +
      `<div class="ptr-p p1"></div><div class="ptr-p p2"></div>` +
      `<div class="ptr-h"><svg viewBox="0 0 24 24"><path class="hb" d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/></svg>` +
      `<span class="hclip"><svg class="hfill" viewBox="0 0 24 24"><path class="hf" d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/></svg></span></div>`; // esc-ok: 自己畫的角色和固定圖形
    document.body.append(el);
  }
  const p1 = el.querySelector(".p1"),
    p2 = el.querySelector(".p2"),
    r1 = el.querySelector(".r1"),
    r2 = el.querySelector(".r2"),
    // 有牌子時繩子分兩段：上段吊到小人頭上、下段從小人腳下接到牌子（線不會從小人身上穿過去）
    [r3, r4] = ["r3", "r4"].map((c) => {
      let r = el.querySelector("." + c);
      if (!r) {
        r = document.createElement("i");
        r.className = "ptr-r " + c;
        r2.after(r);
      }
      return r;
    });
  return {
    el,
    p1,
    p2,
    r1,
    r2,
    r3,
    r4,
    heart: el.querySelector(".ptr-h"),
    hclip: el.querySelector(".hclip"),
    fill: el.querySelector(".hfill"),
  };
}
// 量「有新版」牌子兩條繩子在畫面上的位置（跟 style.css 的 .update-bar::before/::after 一樣：左右 22%、往上 90px）
function ptrMeasureUb(r1, lastWd) {
  const bar = $("updateBar");
  if (!bar || bar.hidden) return null;
  const r = bar.getBoundingClientRect(),
    st = parseFloat(getComputedStyle(r1).top) || 0,
    iw = r.width - 2,
    top = r.top + 1 - st - (lastWd || 0); // 頁面往下移之前的位置
  return { x1: r.left + 2 + 0.22 * iw, x2: r.right - 2 - 0.22 * iw, top, ay: top - 90, st, sy0: scrollY };
}
// 愛心炸開動畫（拉滿更新完成時）
function ptrBurstHearts(heart) {
  const r = heart.getBoundingClientRect();
  for (let i = 0; i < 9; i++) {
    const h = document.createElement("i");
    h.className = "ptr-bit";
    h.innerHTML = ico("heart");
    h.style.left = r.left + r.width / 2 + "px";
    h.style.top = r.top + r.height / 2 + "px";
    document.body.append(h);
    const a = (i / 9) * Math.PI * 2,
      dist = 50 + Math.random() * 30;
    h.animate(
      [
        { transform: "translate(-50%,-50%) scale(.4)", opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.cos(a) * dist}px),calc(-50% + ${Math.sin(a) * dist}px)) scale(1)`,
          opacity: 0,
        },
      ],
      { duration: 700, easing: "cubic-bezier(.2,.7,.3,1)" },
    ).onfinish = () => h.remove();
  }
}

function bindPull() {
  const R = document.documentElement,
    wrap = document.querySelector(".wrap"),
    { el, p1, p2, r1, r2, r3, r4, heart, hclip, fill } = ptrInitDom();
  // 三種表情先畫好、拉的時候只切換（不在拉的途中重畫角色）；等手機有空再畫，真的要用到前還沒畫就當場畫
  const moods = (n) =>
    ["normal", "excited", "love"].map((m) => `<span class="pm pm-${m}">${face(n, { mood: m })}</span>`).join("");
  const fillPals = () => {
    if (p1.firstChild) return;
    p1.innerHTML = moods(NAMES[0]); // esc-ok: 自己畫的角色
    p2.innerHTML = moods(NAMES[1]); // esc-ok: 自己畫的角色
  };
  (window.requestIdleCallback || ((fn) => setTimeout(fn, 2500)))(fillPals, { timeout: 5000 });
  let sy = null,
    sx = 0,
    d = 0,
    sway = 0,
    stage = "",
    raf = 0,
    busy = false,
    W = innerWidth,
    ub = null, // 有新版的牌子時：牌子兩條繩子的位置（小人改吊在這兩條繩子上，繩子接得起來）
    m = 0, // 1 = 吊在牌子的繩子上，0 = 一般的樣子（中間兩條）；換版本前會慢慢變回 0
    calm = 0, // 換版本前讓搖晃慢慢停下來（新頁面從不晃的樣子接著開始）
    scroll0 = 0, // 開始拉的時候頁面捲到哪
    lowK = 1, // 下段繩子（小人到牌子）還剩多少：牌子收起來時一起往上收
    loading = false, // 放開後正在更新：吊在半空中晃、愛心當讀取中
    force = "", // 指定表情（更新完的愛心眼、沒網路的難過臉）
    last = {}; // 上一格設過的值：一樣就不再設，少做一點事
  const setStage = (st) => {
    if (st === stage) return;
    const was = stage;
    stage = st;
    el.dataset.st = st;
    el.classList.toggle("full", st === "full");
    if (st === "full" && was && !busy) haptic(18);
  };
  // 把現在的長度 d、左右晃 sway 畫出來
  const set = (k, node, prop, v) => {
    if (last[k] === v) return;
    last[k] = v;
    node.style[prop] = v;
  };
  // 繩子：從頂端的釘子 (ax,0) 拉到頭頂 (bx,by)；虛線一起被拉長，看起來像彈力繩
  const rope = (k, node, ax, ay, bx, by) => {
    const len = Math.max(0, Math.hypot(bx - ax, by - ay)),
      ang = (Math.atan2(-(bx - ax), by - ay) * 180) / Math.PI;
    set(
      k,
      node,
      "transform",
      `translate3d(${ax.toFixed(1)}px,${ay.toFixed(1)}px,0) rotate(${ang.toFixed(2)}deg) scaleY(${(len / 200).toFixed(4)})`,
    );
  };
  const mix = (a, b, t) => a + (b - a) * t;
  const draw = () => {
    const cx = W / 2,
      gap = 34,
      p = Math.max(0, Math.min(1, d / PTR_FULL)),
      hp = loading ? 1 : Math.max(0, (p - 0.3) / 0.7),
      lean = p > 0.45 ? (p - 0.45) * 40 : 0, // 拉過一半兩個人轉向對方
      g = ub && m > 0 ? ub : null;
    // 改純 transform 收起牌子後，牌子高度不變、不需要每格呼叫 getBoundingClientRect() 強制重排
    // 拉到一半改成往上滑、頁面捲動了：牌子和空隙跟著頁面往上跑，小人和繩子也要跟著（不然會留在原地穿過牌子）
    const sc = busy ? 0 : scrollY - (g ? g.sy0 : scroll0),
      y = d - 58 - sc; // 角色吊在被拉開的空隙裡（頁面整個往下移 d）
    // 一般：繩子從頂端吊到小人頭上。有牌子：繩子從牌子繩子的頂端一路接到牌子上，小人抓在繩子中間
    let a1 = cx - gap,
      a2 = cx + gap,
      ay = -4,
      ey = y + 15,
      ex = sway,
      px = sway;
    if (g) {
      a1 = mix(a1, g.x1, m);
      a2 = mix(a2, g.x2, m);
      ay = mix(ay, g.ay - sc, m);
      ey = mix(ey, y + 15, m); // 上段：吊到小人頭上
      ex = sway * (1 - m); // 牌子不會左右晃，繩子下端固定在牌子上
      px = sway * mix(1, 0.15, m);
    }
    const x1 = a1 + px,
      x2 = a2 + px;
    p1.style.transform = `translate3d(${x1.toFixed(1)}px,${y}px,0) translate(-50%,0) rotate(${(sway * 0.35 + lean).toFixed(1)}deg)`;
    p2.style.transform = `translate3d(${x2.toFixed(1)}px,${y}px,0) translate(-50%,0) rotate(${(sway * 0.35 - lean).toFixed(1)}deg)`;
    rope("r1", r1, a1, ay, a1 + ex, ey);
    rope("r2", r2, a2, ay, a2 + ex, ey);
    // 下段：小人腳下 → 牌子上緣（牌子跟著頁面往下移 d）；沒有牌子、或小人已經在牌子下面就收起來
    const sy = g ? g.top + d - sc : 0,
      fy = y + 46,
      low = g && sy > fy + 1 ? m * lowK : 0;
    rope("r3", r3, x1, fy, x1 + (a1 - x1) * low, fy + (sy - fy) * low);
    rope("r4", r4, x2, fy, x2 + (a2 - x2) * low, fy + (sy - fy) * low);
    set("r3o", r3, "opacity", low > 0.02 ? "1" : "0");
    set("r4o", r4, "opacity", low > 0.02 ? "1" : "0");
    heart.style.transform = `translate3d(${((x1 + x2) / 2).toFixed(1)}px,${(y + 6).toFixed(1)}px,0) translate(-50%,0) scale(${(0.35 + 0.65 * hp).toFixed(3)})`;
    set("ho", heart, "opacity", p > 0.3 ? "1" : "0");
    // 愛心填滿：外框往下移、裡面愛心反向往上移（純 GPU transform，完全不重繪）
    const pct = (100 - 100 * hp).toFixed(1);
    if (hclip) {
      set("hc", hclip, "transform", `translate3d(0,${pct}%,0)`);
      set("hf", fill, "transform", `translate3d(0,-${pct}%,0)`);
    } else set("hf", fill, "clipPath", `inset(${pct}% 0 0 0)`);
    // 直接改 .wrap 本身（改根元素的變數會讓整頁每一格都重算樣式，很卡）
    set("w", wrap, "transform", d > 0.5 ? `translate3d(0,${d.toFixed(1)}px,0)` : "");
    last.wd = d > 0.5 ? d : 0;
    set("o", el, "opacity", d > 4 || g ? "1" : "0"); // 有牌子時繩子一開始就要在（接替牌子自己的繩子）
    setStage(force || (loading ? "half" : p >= 1 ? "full" : p > 0.45 ? "half" : "start"));
  };
  // 放開後：用彈簧算位置，一格一格畫（上下彈幾下再縮回去）
  const spring = (to, done) => {
    cancelAnimationFrame(raf);
    let v = 0,
      vs = 0,
      last = performance.now();
    const step = (now) => {
      const dt = Math.min(32, now - last) / 1000;
      last = now;
      v += (-(d - to) * 170 - v * 9) * dt;
      d += v * dt;
      vs += (-sway * 120 - vs * 7) * dt;
      sway += vs * dt;
      draw();
      if (Math.abs(d - to) < 0.5 && Math.abs(v) < 4 && Math.abs(sway) < 0.5) {
        d = to;
        sway = 0;
        draw();
        raf = 0;
        if (!busy) wrap.classList.remove("ptr-go");
        return done && done();
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  // ===== 放開之後（也給「馬上更新」用）=====
  // 1. 吊在半空中（頁面留一點空隙），兩個人輕輕左右盪、愛心一直跳 → 這段就是「更新中」
  const ubPull = (on) => {
    const bar = $("updateBar");
    if (on && bar && bar.dataset.done) {
      hideUpdatedBar();
      return;
    }
    if (on && !ub) {
      lowK = 1;
      ub = ptrMeasureUb(r1, last.wd);
      m = ub ? 1 : 0;
    }
    if (!on && ub) {
      // 收回來：牌子的繩子跟小人的繩子在同一個位置，直接換回去（不淡入淡出才不會閃）
      ub = null;
      m = 0;
      el.classList.add("ubm");
      draw();
      requestAnimationFrame(() => el.classList.remove("ubm"));
    }
    el.classList.toggle("ubm", !!ub);
    if (bar) bar.classList.toggle("ub-pull", on);
  };
  const startHold = () => {
    fillPals();
    busy = true;
    loading = true;
    wrap.classList.add("ptr-go");
    el.classList.add("loading");
    cancelAnimationFrame(raf);
    const t0 = performance.now();
    let v = 0,
      lastT = t0;
    const hold = (now) => {
      const dt = Math.min(32, now - lastT) / 1000;
      lastT = now;
      v += (-(d - PTR_HOLD) * 170 - v * 12) * dt;
      d += v * dt;
      sway =
        9 *
        Math.sin((now - t0) / 280) *
        Math.min(1, (now - t0) / 500) *
        (calm ? Math.max(0, 1 - (now - calm) / 450) : 1);
      draw();
      raf = requestAnimationFrame(hold);
    };
    raf = requestAnimationFrame(hold);
  };
  const finish = (ok) => {
    ubPull(false);
    d = 0;
    force = "";
    draw();
    el.classList.remove("fly");
    wrap.classList.remove("ptr-go");
    busy = false;
    window.__ptrDone = ok;
  };
  // 2. 收尾：愛心炸開、變愛心眼、俐落彈出頂端；畫完最後一格再交給下一格跑 after（不搶主執行緒）
  const flyAway = (after) => {
    cancelAnimationFrame(raf);
    raf = 0;
    loading = false;
    el.classList.remove("loading");
    force = "full";
    haptic(18);
    ptrBurstHearts(heart);
    el.classList.add("fly");
    spring(-90, () => {
      finish(1);
      if (after) requestAnimationFrame(after);
    });
  };
  // 有新版本：吊著晃一下就重新載入；新頁面一打開會接著從「吊著」開始，然後彈上去（換版本也是同一段動畫）
  const updateNow = () => {
    // 真的要換版本了才把牌子收起來：慢慢縮掉（不是一下子不見，頁面才不會跳）
    const bar = $("updateBar");
    if (!bar.hidden) {
      bar.classList.add("ub-out");
      setTimeout(() => ((bar.hidden = true), bar.classList.remove("ub-out", "ub-pull")), 320);
    }
    // 繩子從牌子的位置慢慢移回中間、搖晃停下來 → 換版本前最後一格 = 新頁面打開的第一格
    const t0 = performance.now(),
      m0 = m;
    calm = t0 + 150;
    const back = (now) => {
      lowK = 1 - Math.min(1, (now - t0) / 280); // 跟牌子縮掉同一段時間
      const t = Math.min(1, Math.max(0, (now - t0 - 120) / 480));
      m = m0 * (1 - t * t * (3 - 2 * t));
      if (t < 1) requestAnimationFrame(back);
    };
    if (m0) requestAnimationFrame(back);
    // 頁面內容先淡掉（新頁面等資料好了才淡回來，中間不會看到讀取中的灰色格子）
    setTimeout(() => wrap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" }), 640);
    try {
      sessionStorage.setItem("love-base-upd", "1");
    } catch (e) {}
    setTimeout(() => {
      try {
        sessionStorage.setItem("love-base-ptr", el.outerHTML); // 新頁面一打開就先畫這一格
      } catch (e) {}
      window.__noReload ? (window.__reloaded = 1) : location.reload();
    }, PTR_RELOAD_MS);
  };
  const run = () => {
    if (busy) return;
    haptic(25);
    ubPull(true);
    startHold();
    if (window.__updReady && !busyOps && !hasActiveUpload()) return updateNow();
    // 真的去更新；最少給 0.7 秒（太快會像閃一下），雲端回話了才收尾
    const minWait = new Promise((r) => setTimeout(r, navigator.onLine ? PTR_MIN_WAIT_MS : 0)); // 沒網路就不用假裝在等
    try {
      swReg && swReg.update(); // 有新版本的話會跳出新版的牌子
    } catch (e) {}
    Promise.all([syncNow(), minWait]).then(([ok]) => {
      if (window.__updReady && !busyOps && !hasActiveUpload()) return updateNow(); // 等的時候剛好抓到新版本：直接換
      if (!ok) {
        // 沒網路：難過臉，慢慢縮回去
        cancelAnimationFrame(raf);
        loading = false;
        el.classList.remove("loading");
        force = "sad";
        draw();
        toast("沒有網路，等等再拉一次");
        return setTimeout(() => spring(0, () => finish(-1)), 450);
      }
      flyAway(() => {
        renderVer++;
        renderAll();
        prerenderIdle(); // 其他分頁也趁空檔先畫好，切過去才不會卡
        toast("都是最新的了");
      });
    });
  };
  window.__ptrRun = run;
  // 小人吊在牌子繩子上時頁面一捲動就重畫一次（繩子跟著牌子，不會慢一格）
  addEventListener("scroll", () => ub && m > 0 && !busy && draw(), { passive: true });
  // 剛換好新版本：一打開就是「吊著」的樣子，接著彈上去
  try {
    if (sessionStorage.getItem("love-base-upd")) {
      sessionStorage.removeItem("love-base-upd");
      sessionStorage.removeItem("love-base-ptr");
      d = PTR_HOLD;
      startHold();
      // 開頁前已經先把頁面往下移、內容先藏起來了（index.html），現在交給動畫接手；內容等資料好了才淡進來
      wrap.style.opacity = "0";
      R.classList.remove("ptr-resume");
      let shown = false;
      const show = () => {
        if (shown) return;
        shown = true;
        wrap.style.opacity = "";
        wrap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
      };
      setTimeout(show, PTR_SHOW_FALLBACK_MS); // 保險：怎樣都會出現
      // 等資料真的載好（畫面不再是讀取中的樣子）再彈上去：換版本前後是同一段動畫，中間不會重來一次
      const t0 = Date.now();
      const wait = () =>
        (typeof dataReady !== "undefined" && dataReady) || Date.now() - t0 > PTR_DATA_TIMEOUT_MS
          ? setTimeout(
              () => (
                show(),
                flyAway(() => whatsNew().then((t) => (t ? showUpdatedBar(t) : toast("更新好了，現在是新版"))))
              ),
              200,
            )
          : setTimeout(wait, 120);
      wait();
    }
  } catch (e) {}
  const can = (t) =>
    (isStandalone() || window.__ptrForce) &&
    !busy &&
    scrollY <= 0 &&
    !t.closest(
      "input,textarea,select,.react-pick,#hearts,.chart,.ph-stage,.swipe,.pop-wrap,.lightbox,.recap,.tabbar",
    ) &&
    !R.classList.contains("lb-lock") &&
    !R.classList.contains("pop-lock") &&
    !R.classList.contains("boot-in") &&
    $("lightbox").hidden &&
    $("gate").hidden;
  document.addEventListener(
    "touchstart",
    (ev) => {
      sy = ev.touches.length === 1 && can(ev.target) ? ev.touches[0].clientY : null;
      W = innerWidth;
      sx = sy == null ? 0 : ev.touches[0].clientX;
      if (sy != null && !busy) scroll0 = scrollY;
      if (sy != null) (cancelAnimationFrame(raf), (raf = 0));
    },
    { passive: true },
  );
  document.addEventListener(
    "touchmove",
    (ev) => {
      if (sy == null) return;
      const t = ev.touches[0],
        dy = t.clientY - sy,
        dx = t.clientX - sx;
      if (dy <= 0 || scrollY > 0) {
        (cancelAnimationFrame(raf), (raf = 0));
        if (d > 0) spring(0, () => ubPull(false));
        else (wrap.classList.remove("ptr-go"), ubPull(false));
        sy = null;
        return;
      }
      // 越拉越緊：手指拉越遠，繩子長得越慢；一個畫面只畫一次（觸控事件比畫面更新還密）
      d = PTR_MAX * (1 - Math.exp(-dy / 170));
      wrap.classList.add("ptr-go");
      fillPals();
      ubPull(true); // 新版的牌子：繩子先收起來，畫面上只留兩個小人的兩條繩子
      sway = Math.max(-PTR_SWAY_MAX, Math.min(PTR_SWAY_MAX, dx * 0.35));
      if (!raf) raf = requestAnimationFrame(() => ((raf = 0), draw()));
    },
    { passive: true },
  );
  const end = () => {
    if (sy == null) return;
    sy = null;
    (cancelAnimationFrame(raf), (raf = 0));
    if (d < 0.5) return wrap.classList.remove("ptr-go");
    if (d >= PTR_FULL) return run();
    spring(0, () => ubPull(false));
  };
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", end, { passive: true });
}
