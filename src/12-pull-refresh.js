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

const ptrMix = (a, b, t) => a + (b - a) * t;
// 繪製下拉刷新的小人、繩子、愛心填滿與頁面位移（純 GPU transform，不觸發重排）
function ptrDrawFrame(dom, st, wrap) {
  const { el, p1, p2, r1, r2, r3, r4, heart, hclip, fill } = dom,
    set = (k, node, prop, v) => {
      if (st.last[k] === v) return;
      st.last[k] = v;
      node.style[prop] = v;
    },
    rope = (k, node, ax, ay, bx, by) => {
      const len = Math.max(0, Math.hypot(bx - ax, by - ay)),
        ang = (Math.atan2(-(bx - ax), by - ay) * 180) / Math.PI;
      set(
        k,
        node,
        "transform",
        `translate3d(${ax.toFixed(1)}px,${ay.toFixed(1)}px,0) rotate(${ang.toFixed(2)}deg) scaleY(${(len / 200).toFixed(4)})`,
      );
    },
    cx = st.W / 2,
    gap = 34,
    p = Math.max(0, Math.min(1, st.d / PTR_FULL)),
    hp = st.loading ? 1 : Math.max(0, (p - 0.3) / 0.7),
    lean = p > 0.45 ? (p - 0.45) * 40 : 0,
    g = st.ub && st.m > 0 ? st.ub : null,
    sc = st.busy ? 0 : scrollY - (g ? g.sy0 : st.scroll0),
    y = st.d - 58 - sc;
  let a1 = cx - gap,
    a2 = cx + gap,
    ay = -4,
    ey = y + 15,
    ex = st.sway,
    px = st.sway;
  if (g) {
    a1 = ptrMix(a1, g.x1, st.m);
    a2 = ptrMix(a2, g.x2, st.m);
    ay = ptrMix(ay, g.ay - sc, st.m);
    ey = ptrMix(ey, y + 15, st.m);
    ex = st.sway * (1 - st.m);
    px = st.sway * ptrMix(1, 0.15, st.m);
  }
  const x1 = a1 + px,
    x2 = a2 + px;
  p1.style.transform = `translate3d(${x1.toFixed(1)}px,${y}px,0) translate(-50%,0) rotate(${(st.sway * 0.35 + lean).toFixed(1)}deg)`;
  p2.style.transform = `translate3d(${x2.toFixed(1)}px,${y}px,0) translate(-50%,0) rotate(${(st.sway * 0.35 - lean).toFixed(1)}deg)`;
  rope("r1", r1, a1, ay, a1 + ex, ey);
  rope("r2", r2, a2, ay, a2 + ex, ey);
  const sy = g ? g.top + st.d - sc : 0,
    fy = y + 46,
    low = g && sy > fy + 1 ? st.m * st.lowK : 0;
  rope("r3", r3, x1, fy, x1 + (a1 - x1) * low, fy + (sy - fy) * low);
  rope("r4", r4, x2, fy, x2 + (a2 - x2) * low, fy + (sy - fy) * low);
  set("r3o", r3, "opacity", low > 0.02 ? "1" : "0");
  set("r4o", r4, "opacity", low > 0.02 ? "1" : "0");
  heart.style.transform = `translate3d(${((x1 + x2) / 2).toFixed(1)}px,${(y + 6).toFixed(1)}px,0) translate(-50%,0) scale(${(0.35 + 0.65 * hp).toFixed(3)})`;
  set("ho", heart, "opacity", p > 0.3 ? "1" : "0");
  const pct = (100 - 100 * hp).toFixed(1);
  if (hclip) {
    set("hc", hclip, "transform", `translate3d(0,${pct}%,0)`);
    set("hf", fill, "transform", `translate3d(0,-${pct}%,0)`);
  } else set("hf", fill, "clipPath", `inset(${pct}% 0 0 0)`);
  set("w", wrap, "transform", st.d > 0.5 ? `translate3d(0,${st.d.toFixed(1)}px,0)` : "");
  st.last.wd = st.d > 0.5 ? st.d : 0;
  set("o", el, "opacity", st.d > 4 || g ? "1" : "0");
  const nextStage = st.force || (st.loading ? "half" : p >= 1 ? "full" : p > 0.45 ? "half" : "start");
  if (nextStage !== st.stage) {
    const was = st.stage;
    st.stage = nextStage;
    el.dataset.st = nextStage;
    el.classList.toggle("full", nextStage === "full");
    if (nextStage === "full" && was && !st.busy) haptic(18);
  }
}

// 下拉物理回彈動畫（往 target 彈，完成時呼 done）
function ptrSpring(st, wrap, draw, to, done) {
  cancelAnimationFrame(st.raf);
  let v = 0,
    vs = 0,
    last = performance.now();
  const step = (now) => {
    const dt = Math.min(32, now - last) / 1000;
    last = now;
    v += (-(st.d - to) * 170 - v * 9) * dt;
    st.d += v * dt;
    vs += (-st.sway * 120 - vs * 7) * dt;
    st.sway += vs * dt;
    draw();
    if (Math.abs(st.d - to) < 0.5 && Math.abs(v) < 4 && Math.abs(st.sway) < 0.5) {
      st.d = to;
      st.sway = 0;
      draw();
      st.raf = 0;
      if (!st.busy) wrap.classList.remove("ptr-go");
      return done && done();
    }
    st.raf = requestAnimationFrame(step);
  };
  st.raf = requestAnimationFrame(step);
}

// 換版重新載入後接手懸停並飛走顯示更新提示
function ptrBindResume(R, st, wrap, startHold, flyAway) {
  try {
    if (!sessionStorage.getItem("love-base-upd")) return;
    sessionStorage.removeItem("love-base-upd");
    sessionStorage.removeItem("love-base-ptr");
    st.d = PTR_HOLD;
    startHold();
    wrap.style.opacity = "0";
    R.classList.remove("ptr-resume");
    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      wrap.style.opacity = "";
      wrap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
    };
    setTimeout(show, PTR_SHOW_FALLBACK_MS);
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
  } catch (e) {}
}

function bindPull() {
  const R = document.documentElement,
    wrap = document.querySelector(".wrap"),
    dom = ptrInitDom(),
    { el, p1, p2, r1, heart } = dom;
  const moods = (n) =>
    ["normal", "excited", "love"].map((m) => `<span class="pm pm-${m}">${face(n, { mood: m })}</span>`).join("");
  const fillPals = () => {
    if (p1.firstChild) return;
    p1.innerHTML = moods(NAMES[0]); // esc-ok: 自己畫的角色
    p2.innerHTML = moods(NAMES[1]); // esc-ok: 自己畫的角色
  };
  (window.requestIdleCallback || ((fn) => setTimeout(fn, 2500)))(fillPals, { timeout: 5000 });
  const st = {
    sy: null,
    sx: 0,
    d: 0,
    sway: 0,
    stage: "",
    raf: 0,
    busy: false,
    W: innerWidth,
    ub: null,
    m: 0,
    calm: 0,
    scroll0: 0,
    lowK: 1,
    loading: false,
    force: "",
    last: {},
  };
  const draw = () => ptrDrawFrame(dom, st, wrap);
  const spring = (to, done) => ptrSpring(st, wrap, draw, to, done);
  const ubPull = (on) => {
    const bar = $("updateBar");
    if (on && bar && bar.dataset.done) {
      hideUpdatedBar();
      return;
    }
    if (on && !st.ub) {
      st.lowK = 1;
      st.ub = ptrMeasureUb(r1, st.last.wd);
      st.m = st.ub ? 1 : 0;
    }
    if (!on && st.ub) {
      st.ub = null;
      st.m = 0;
      el.classList.add("ubm");
      draw();
      requestAnimationFrame(() => el.classList.remove("ubm"));
    }
    el.classList.toggle("ubm", !!st.ub);
    if (bar) bar.classList.toggle("ub-pull", on);
  };
  const startHold = () => {
    fillPals();
    st.busy = true;
    st.loading = true;
    wrap.classList.add("ptr-go");
    el.classList.add("loading");
    cancelAnimationFrame(st.raf);
    const t0 = performance.now();
    let v = 0,
      lastT = t0;
    const hold = (now) => {
      const dt = Math.min(32, now - lastT) / 1000;
      lastT = now;
      v += (-(st.d - PTR_HOLD) * 170 - v * 12) * dt;
      st.d += v * dt;
      st.sway =
        9 *
        Math.sin((now - t0) / 280) *
        Math.min(1, (now - t0) / 500) *
        (st.calm ? Math.max(0, 1 - (now - st.calm) / 450) : 1);
      draw();
      st.raf = requestAnimationFrame(hold);
    };
    st.raf = requestAnimationFrame(hold);
  };
  const finish = (ok) => {
    ubPull(false);
    st.d = 0;
    st.force = "";
    draw();
    el.classList.remove("fly");
    wrap.classList.remove("ptr-go");
    st.busy = false;
    window.__ptrDone = ok;
  };
  const flyAway = (after) => {
    cancelAnimationFrame(st.raf);
    st.raf = 0;
    st.loading = false;
    el.classList.remove("loading");
    st.force = "full";
    haptic(18);
    ptrBurstHearts(heart);
    el.classList.add("fly");
    spring(-90, () => {
      finish(1);
      if (after) requestAnimationFrame(after);
    });
  };
  const updateNow = () => {
    const bar = $("updateBar");
    if (!bar.hidden) {
      bar.classList.add("ub-out");
      setTimeout(() => ((bar.hidden = true), bar.classList.remove("ub-out", "ub-pull")), 320);
    }
    const t0 = performance.now(),
      m0 = st.m;
    st.calm = t0 + 150;
    const back = (now) => {
      st.lowK = 1 - Math.min(1, (now - t0) / 280);
      const t = Math.min(1, Math.max(0, (now - t0 - 120) / 480));
      st.m = m0 * (1 - t * t * (3 - 2 * t));
      if (t < 1) requestAnimationFrame(back);
    };
    if (m0) requestAnimationFrame(back);
    setTimeout(() => wrap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" }), 640);
    try {
      sessionStorage.setItem("love-base-upd", "1");
    } catch (e) {}
    setTimeout(() => {
      try {
        sessionStorage.setItem("love-base-ptr", el.outerHTML);
      } catch (e) {}
      window.__noReload ? (window.__reloaded = 1) : location.reload();
    }, PTR_RELOAD_MS);
  };
  const run = () => {
    if (st.busy) return;
    haptic(25);
    ubPull(true);
    startHold();
    if (window.__updReady && !busyOps && !hasActiveUpload()) return updateNow();
    const minWait = new Promise((r) => setTimeout(r, navigator.onLine ? PTR_MIN_WAIT_MS : 0));
    try {
      swReg && swReg.update();
    } catch (e) {}
    Promise.all([syncNow(), minWait]).then(([ok]) => {
      if (window.__updReady && !busyOps && !hasActiveUpload()) return updateNow();
      if (!ok) {
        cancelAnimationFrame(st.raf);
        st.loading = false;
        el.classList.remove("loading");
        st.force = "sad";
        draw();
        toast("沒有網路，等等再拉一次");
        return setTimeout(() => spring(0, () => finish(-1)), 450);
      }
      flyAway(() => {
        renderVer++;
        renderAll();
        prerenderIdle();
        toast("都是最新的了");
      });
    });
  };
  window.__ptrRun = run;
  addEventListener("scroll", () => st.ub && st.m > 0 && !st.busy && draw(), { passive: true });
  ptrBindResume(R, st, wrap, startHold, flyAway);
  const can = (t) =>
    (isStandalone() || window.__ptrForce) &&
    !st.busy &&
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
      st.sy = ev.touches.length === 1 && can(ev.target) ? ev.touches[0].clientY : null;
      st.W = innerWidth;
      st.sx = st.sy == null ? 0 : ev.touches[0].clientX;
      if (st.sy != null && !st.busy) st.scroll0 = scrollY;
      if (st.sy != null) (cancelAnimationFrame(st.raf), (st.raf = 0));
    },
    { passive: true },
  );
  document.addEventListener(
    "touchmove",
    (ev) => {
      if (st.sy == null) return;
      const t = ev.touches[0],
        dy = t.clientY - st.sy,
        dx = t.clientX - st.sx;
      if (dy <= 0 || scrollY > 0) {
        (cancelAnimationFrame(st.raf), (st.raf = 0));
        if (st.d > 0) spring(0, () => ubPull(false));
        else (wrap.classList.remove("ptr-go"), ubPull(false));
        st.sy = null;
        return;
      }
      st.d = PTR_MAX * (1 - Math.exp(-dy / 170));
      wrap.classList.add("ptr-go");
      fillPals();
      ubPull(true);
      st.sway = Math.max(-PTR_SWAY_MAX, Math.min(PTR_SWAY_MAX, dx * 0.35));
      if (!st.raf) st.raf = requestAnimationFrame(() => ((st.raf = 0), draw()));
    },
    { passive: true },
  );
  const end = () => {
    if (st.sy == null) return;
    st.sy = null;
    (cancelAnimationFrame(st.raf), (st.raf = 0));
    if (st.d < 0.5) return wrap.classList.remove("ptr-go");
    if (st.d >= PTR_FULL) return run();
    spring(0, () => ubPull(false));
  };
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", end, { passive: true });
}
