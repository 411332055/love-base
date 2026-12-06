// ===== 照片大圖：打開、左右滑、縮放手勢、寫一句話／回話、下載分享、看這一天 =====
function preloadAdjPics(id) {
  if (!navigator.onLine || lbId !== id) return;
  const i = lbList.indexOf(id);
  const adj = [lbList[i + 1], lbList[i - 1]].filter((x) => x && !picCache.has(x));
  (async () => {
    for (const nextId of adj) {
      if (lbId !== id || !navigator.onLine) break;
      await fetchPicImg(nextId).catch(() => {});
    }
  })();
}
function loadLbFull(id) {
  clearTimeout(lbSlowTimer);
  $("lbRetry").hidden = true;
  $("lbCount").textContent = (lbBaseCount ? lbBaseCount + " · " : "") + "讀取高畫質原圖…";
  lbSlowTimer = setTimeout(() => {
    if (lbId !== id || lbFull) return;
    $("lbCount").textContent = (lbBaseCount ? lbBaseCount + " · " : "") + "網路較慢，仍在讀取原圖…";
    $("lbRetry").hidden = false;
  }, 6000);
  fetchPicImg(id)
    .then((img) => {
      clearTimeout(lbSlowTimer);
      if (lbId !== id) return;
      if (img) {
        lbFull = img;
        lbSwap(img, id);
      }
      $("lbRetry").hidden = true;
      $("lbCount").textContent = lbBaseCount;
      preloadAdjPics(id);
    })
    .catch(() => {
      clearTimeout(lbSlowTimer);
      if (lbId !== id) return;
      $("lbCount").textContent = (lbBaseCount ? lbBaseCount + " · " : "") + "原圖沒載到，先顯示縮圖";
      $("lbRetry").hidden = false;
    });
}
// 換成清楚的大圖：先在背景解碼好再換上去（直接換 src，手機解碼那一下會空白，看起來像閃一下）
function lbSwap(src, id) {
  const im = new Image();
  im.src = src;
  (im.decode ? im.decode() : Promise.resolve())
    .catch(() => {})
    .then(() => {
      if (lbId === id || id === undefined) $("lbImg").src = src;
    });
}
// 大圖的大小照「照片區」算（等比例塞滿）：縮圖只有 420 像素，不算的話縮圖會比較小、換成清楚的那張時突然變大
function lbFit() {
  const img = $("lbImg"),
    st = img.parentElement;
  if (!img.naturalWidth || !st || $("lightbox").hidden) return;
  const r = st.getBoundingClientRect(),
    ratio = img.naturalWidth / img.naturalHeight,
    w = Math.max(1, Math.min(r.width, r.height * ratio)),
    h = w / ratio;
  img.style.width = w.toFixed(1) + "px";
  img.style.height = h.toFixed(1) + "px";
}
$("lbImg").addEventListener("load", lbFit);
addEventListener("resize", () => requestAnimationFrame(lbFit));
// 照片牆篩選條件（大圖的總張數也用同一個）
function phPass(p, f) {
  const me = myName();
  return f === "me"
    ? p.by === me
    : f === "them"
      ? p.by && p.by !== me
      : f === "cap"
        ? !!p.cap
        : f === "fav"
          ? isFav("p", p.id)
          : true;
}
// 照片總張數：全部讀完一次就記在手機（每次打開背景重讀會更新），還沒讀完時大圖右上角先用記下來的總數
const PH_COUNT_KEY = "love-base-ph-count";
function phCounts() {
  return lsJson(PH_COUNT_KEY) || {};
}
function savePhCounts() {
  if (photoHasMore || !phServer) return;
  const c = {};
  ["all", "me", "them", "cap", "fav"].forEach((f) => (c[f] = photos.filter((p) => phPass(p, f)).length));
  c.who = myName();
  c.at = Date.now();
  c.newest = photos.reduce((m, p) => (String(p.at || "") > m ? String(p.at) : m), "");
  lsSet(PH_COUNT_KEY, JSON.stringify(c));
}
// 某個篩選現在大概有幾張：上次全部讀完時記下的張數，加上之後新傳的（最新 30 張一定都在手機裡）
function phCountNow(f) {
  const c = phCounts();
  if (c.who !== myName() || typeof c[f] !== "number") return 0;
  return c[f] + photos.filter((p) => String(p.at || "") > (c.newest || "") && phPass(p, f)).length;
}
function lbTotal() {
  const n = lbList.length;
  if (!lbFrom || lbFrom.id !== "wall" || !photoHasMore) return n;
  return Math.max(n, phCountNow(phFilter));
}
function lbCountText() {
  const i = lbList.indexOf(lbId);
  // 還在背景讀、手機也還沒記過總數：先寫「30+」，讓人知道後面還有
  const t = lbTotal(),
    more = lbFrom && lbFrom.id === "wall" && photoHasMore && t === lbList.length;
  return lbList.length > 1 || t > 1 ? `${i + 1} / ${t}${more ? "+" : ""}` : "";
}
// 打開網站後在背景慢慢把更早的照片全部讀進來（一次 30 張、中間休息一下），照片牆、大圖、月曆、成就的張數就是完整的
let bgPhStarted = false,
  phServer = false; // 照片清單已經拿到雲端的版本（不是手機裡的舊快取），才知道還有沒有更早的
// 每次讀完全部照片都算 Firestore 的讀取次數（免費額度一天 5 萬次），照片越多越貴：一天最多整個讀一次，
// 其他時候用記下來的張數＋之後新傳的；要看更早的照片時照片牆、大圖還是會一批一批載
const PH_FULL_EVERY = 20 * 3600 * 1000;
function bgLoadPhotos() {
  if (bgPhStarted || !db) return;
  bgPhStarted = true;
  const c = phCounts();
  if (c.who === myName() && c.at && Date.now() - c.at < PH_FULL_EVERY) return;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  const step = () => {
    if (!phServer) return setTimeout(step, 2000);
    if (!photoHasMore) return savePhCounts();
    const c = navigator.connection;
    if (!navigator.onLine || (c && c.saveData)) return setTimeout(step, 15000);
    if (wallLoading) return setTimeout(step, 1500);
    idle(
      () =>
        loadMorePhotos(true)
          .then(() => requestAnimationFrame(() => requestAnimationFrame(lbSyncList))) // 正在看大圖：張數跟著變完整
          .finally(() => setTimeout(step, 1200)),
      { timeout: 3000 },
    );
  };
  setTimeout(step, 2500);
}
// 從照片牆打開的大圖：滑到剩最後幾張、雲端還有更早的照片，就自動載入下一批接在後面（不用退出去滑照片牆）
let lbSrcBox = null, // 剛點的那張縮圖在哪一區（點縮圖時設，openPhoto 拿走）
  lbFrom = null, // 這次大圖是從哪一區打開的
  lbExtending = false;
// 照片牆多載了照片（大圖自己載的、或背景讀的）：大圖的清單和右上角張數馬上跟著更新
function lbSyncList() {
  if (!lbFrom || lbFrom.id !== "wall" || $("lightbox").hidden) return;
  const ids = [...lbFrom.querySelectorAll("[data-open]")].map((x) => x.dataset.open).filter((i) => findPhoto(i));
  if (ids.includes(lbId) && ids.length > lbList.length) {
    lbList = ids;
    $("lbNext").hidden = lbList.indexOf(lbId) === lbList.length - 1;
    preloadAdjPics(lbId);
  }
  lbBaseCount = lbCountText();
  $("lbCount").textContent = lbBaseCount;
}
function lbExtend() {
  if (lbExtending || !lbFrom || lbFrom.id !== "wall" || !photoHasMore || $("lightbox").hidden) return;
  if (lbList.indexOf(lbId) < lbList.length - 5) return;
  lbExtending = true;
  loadMorePhotos()
    .then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    .then(() => {
      lbExtending = false;
      if ($("lightbox").hidden) return;
      lbSyncList();
      lbExtend(); // 這批剛好沒有符合篩選的（例如只看我的）：再載下一批
    })
    .catch(() => (lbExtending = false));
}
// list：同一組照片的 id，可以左右切換
function openPhoto(id, list) {
  const p = findPhoto(id);
  if (!p) return;
  clearTimeout(lbSlowTimer);
  lbId = id;
  scheduleOrigPrefetch(p);
  const cached = picCache.get(id) || "";
  lbFull = cached;
  if (list) lbList = list.filter((i) => !!findPhoto(i));
  if (!lbList.includes(id)) lbList = [id];
  const i = lbList.indexOf(id),
    many = lbList.length > 1;
  if (list) {
    lbFrom = lbSrcBox;
    lbSrcBox = null;
  }
  lbBaseCount = lbCountText();
  $("lbCount").textContent = lbBaseCount;
  $("lbRetry").hidden = true;
  $("lbPrev").hidden = !many || i === 0;
  $("lbNext").hidden = !many || i === lbList.length - 1;
  $("lbImg").src = cached || p.th;
  $("lbImg").alt = p.by + " 的照片";
  lbResetZoom();
  const sd = shortDate(p.date),
    mine = p.by === myName(),
    hasDate = /^\d{4}-\d{2}-\d{2}$/.test(String(p.date || "")),
    canJump = hasDate && !isCapPhoto(p) && !(view === "calendar" && calDay === p.date);
  const capEl = $("lbCap");
  capEl.textContent = "";
  if (sd && canJump) {
    const jb = document.createElement("button");
    jb.type = "button";
    jb.className = "lb-date-btn";
    jb.dataset.lbjump = "1";
    jb.setAttribute("aria-label", "看這一天的回憶");
    jb.textContent = sd;
    capEl.append(jb, ` · ${p.by}${mine ? "（我）" : ""}${p.cap ? "\n「" + p.cap + "」" : ""}`);
  } else {
    capEl.textContent = `${sd ? sd + " · " : ""}${p.by}${mine ? "（我）" : ""}${p.cap ? "\n「" + p.cap + "」" : ""}`;
  }
  $("lbCapForm").hidden = true;
  // 同一個按鈕：自己的照片還沒寫字、對方也還沒留言 →「寫一句話」；其他 →「回一句話」
  // 自己的照片的那句話（寫過的要改、還沒寫的要寫）：點照片下面的字
  const theyTalked = store.replies.some((r) => r.entry === id && r.kind === "text" && r.by !== myName()),
    capMode = mine && !p.cap && !theyTalked;
  $("lbCapEdit").hidden = false;
  $("lbCapEdit").classList.remove("on");
  $("lbCapEdit").dataset.mode = capMode ? "cap" : "reply";
  $("lbCapEdit").innerHTML = capMode ? ico("pencil") + "寫一句話" : ico("message") + "回一句話";
  $("lbCap").classList.toggle("can-edit", mine && (!!p.cap || !capMode));
  if (mine && !p.cap && !capMode) {
    // 按鈕拿去回話了：下面多一行「寫一句話」可以點
    const add = document.createElement("small");
    add.className = "cap-add";
    add.textContent = "✏️ 點這裡幫照片寫一句話";
    $("lbCap").append("\n", add);
  }
  $("lbDay").hidden = !canJump;
  const del = $("lbDel");
  del.hidden = !mine;
  delete del.dataset.confirm;
  del.textContent = "刪除";
  $("lbShare").hidden = !canShareFiles();
  syncLbFav();
  renderLbTalk();
  if ($("lightbox").hidden) history.pushState({ lb: 1 }, "", location.hash);
  const wasHidden = $("lightbox").hidden;
  $("lightbox").hidden = false;
  document.documentElement.classList.add("lb-lock");
  lbFit(); // 縮圖已經在記憶體裡時 load 不一定會再觸發，先算一次
  if (wasHidden && lbOriginEl) lbZoomIn(lbOriginEl);
  lbOriginEl = null;
  if (!cached) loadLbFull(id);
  lbExtend();
  // 32：左右兩張的原圖馬上在背景一起抓（不用等這張抓完），滑過去時就是清楚的
  setTimeout(() => preloadAdjPics(id), cached ? 0 : 250);
}
// 3：照片也能回應：大圖下面按表情、回一句話（存成 replies，entry＝照片 id，跟日記回應同一套）
function renderLbTalk() {
  const box = $("lbTalk"),
    id = lbId,
    me = myName();
  if (!box || !id || !db) {
    if (box) box.innerHTML = "";
    return;
  }
  const rs = store.replies.filter((r) => r.entry === id).sort(byAt),
    texts = rs.filter((r) => r.kind === "text"),
    emos = rs.filter((r) => r.kind === "emo"),
    ems = [...new Set([...REACTS, ...emos.map((r) => reN(r.text))])];
  const html =
    (texts.length ? `<div class="replies">${texts.map((r) => replyHtml(r, me)).join("")}</div>` : "") +
    `<div class="lb-react">${ems
      .map((em) => {
        const who = [...new Set(emos.filter((r) => reN(r.text) === em).map((r) => r.by))],
          mine = who.includes(me);
        return (
          `<button type="button" class="react-btn${who.length ? " has" : ""}${mine ? " on" : ""}" data-react="${esc(id)}" data-em="${em}"${reactStyle(em)} ` +
          `aria-pressed="${mine}" aria-label="${reactLabel(em)}">${reactIco(em)}${who.length ? `<small>${who.map((n) => avatar(n)).join("")}</small>` : ""}</button>`
        );
      })
      .join(
        "",
      )}<button type="button" class="react-btn react-more" data-reactmore="${esc(id)}" aria-label="更多表情" aria-haspopup="menu">${ico("plus")}</button></div>`;
  if (box._html === html && box._id === id) return;
  box._html = html;
  box._id = id;
  box.innerHTML = html; // esc-ok: replyHtml/reactIco 裡的文字都已轉義
}
async function sendLbReply(id, text) {
  const me = myName(),
    p = findPhoto(id);
  await addDoc("replies", { entry: id, kind: "text", text, by: me, at: nowIso() });
  notifyPartner(
    "💬 照片回應",
    `${me}回應了你的照片：「${text.slice(0, 30)}」`,
    "#calendar:" + (p?.date || ""),
    "ph-reply-" + id,
  );
}
$("lbRetry").onclick = () => {
  if (lbId && !lbFull) loadLbFull(lbId);
};
$("lbFav").onclick = () => {
  if (lbId) toggleFav("p", lbId, $("lbFav"));
};
function lbStep(n) {
  const i = lbList.indexOf(lbId) + n;
  if (i >= 0 && i < lbList.length) {
    sliderTick();
    openPhoto(lbList[i]);
    return true;
  }
  return false;
}
$("lbPrev").onclick = () => lbStep(-1);
$("lbNext").onclick = () => lbStep(1);
// 大圖手勢：雙指捏合縮放、連點兩下放大／還原、輕點一下隱藏或顯示按鈕（純淨看圖）、放大時單指拖曳視角、未放大時左右滑換張與下滑關閉
let lbResetZoom = () => {},
  lbKeepTouch = false, // 滑到一半換張時，不要把手指正在做的手勢清掉
  lbTapTimer = 0,
  lastTouchEnd = 0;
function setLbClean(on) {
  $("lightbox")?.classList.toggle("lb-clean", !!on);
}
const cancelLbTap = () => {
  clearTimeout(lbTapTimer);
  lbTapTimer = 0;
};
const toggleLbCleanSoon = () => {
  if (!$("lbCapForm").hidden) return;
  cancelLbTap();
  lbTapTimer = setTimeout(() => {
    lbTapTimer = 0;
    setLbClean(!$("lightbox").classList.contains("lb-clean"));
  }, 260);
};
(() => {
  let mode = "",
    x0 = null,
    y0 = 0,
    dx = 0,
    dy = 0,
    axis = "",
    raf = 0,
    zScale = 1,
    zX = 0,
    zY = 0,
    pDist = 0,
    pMidX = 0,
    pMidY = 0,
    pScale = 1,
    pX = 0,
    pY = 0,
    cx0 = 0,
    cy0 = 0,
    lastTap = 0,
    tapX = 0,
    tapY = 0,
    moved = false;
  const im = $("lbImg"),
    stage = document.querySelector("#lightbox .stage"),
    // 3：左右滑時旁邊那張跟著手指一起滑進來（像相簿）
    peek = document.createElement("img");
  peek.className = "peek";
  peek.alt = "";
  peek.draggable = false;
  peek.hidden = true;
  stage.prepend(peek);
  let peekDir = 0,
    switching = false, // 剛放開、正在換成下一張（預覽那張還蓋在中間）：這段時間不能動預覽，不然中間會閃出別張
    queued = 0; // 換到一半又滑了一次：記下方向，換好再接著換
  const peekGap = () => stage.offsetWidth + 20;
  function setPeek(dir) {
    if (dir === peekDir) return;
    peekDir = dir;
    const nid = dir ? lbList[lbList.indexOf(lbId) + dir] : null,
      p = nid && findPhoto(nid);
    if (!p) {
      peek.hidden = true;
      return;
    }
    peek.src = picCache.get(nid) || p.th;
    peek.hidden = false;
    // 原圖還沒到：先放縮圖，原圖一到就換上（手指還在拖也一樣）
    if (!picCache.has(nid))
      fetchPicImg(nid)
        .then((img) => {
          if (img && peekDir === dir && !peek.hidden) peek.src = img;
        })
        .catch(() => {});
  }
  function hidePeek() {
    peekDir = 0;
    peek.hidden = true;
    peek.style.transition = "none";
    peek.style.transform = "";
  }
  function clampPan(x, y, s) {
    if (s <= 1) return [0, 0];
    const mx = Math.max(0, (im.offsetWidth * (s - 1)) / 2),
      my = Math.max(0, (im.offsetHeight * (s - 1)) / 2);
    return [Math.max(-mx, Math.min(mx, x)), Math.max(-my, Math.min(my, y))];
  }
  function applyZoom(animate) {
    im.style.transition = animate ? "transform .22s cubic-bezier(.22,1,.36,1),opacity .2s ease" : "none";
    im.style.opacity = "";
    im.style.cursor = zScale > 1 ? "grab" : "";
    im.style.transform =
      zScale > 1 ? `translate3d(${zX.toFixed(1)}px,${zY.toFixed(1)}px,0) scale(${zScale.toFixed(3)})` : "";
  }
  lbResetZoom = () => {
    if (!lbKeepTouch) {
      mode = "";
      x0 = null;
    }
    zScale = 1;
    zX = zY = 0;
    im.style.transition = "none";
    im.style.transform = "";
    im.style.opacity = "";
    im.style.cursor = "";
    const lb = $("lightbox");
    if (lb) {
      lb.classList.remove("lb-drag-y");
      lb.style.backgroundColor = "";
    }
  };
  function toggleZoomAt(clientX, clientY) {
    sliderTick();
    if (zScale > 1.05) {
      zScale = 1;
      zX = zY = 0;
    } else {
      const r = im.getBoundingClientRect(),
        cX = r.left + r.width / 2,
        cY = r.top + r.height / 2;
      zScale = 2.5;
      [zX, zY] = clampPan((cX - clientX) * (zScale - 1), (cY - clientY) * (zScale - 1), zScale);
    }
    applyZoom(true);
  }
  function paint() {
    raf = 0;
    if (switching) return; // 換好以後會再畫一次（跟上手指現在的位置）
    if (mode === "pinch" || mode === "pan") {
      applyZoom(false);
      return;
    }
    if (x0 === null) return;
    if (axis === "y") {
      const lb = $("lightbox"),
        pull = Math.max(0, dy),
        prog = Math.min(1, pull / 260),
        x = dx * 0.35,
        y = Math.max(-30, dy * 0.82),
        s = Math.max(0.76, 1 - prog * 0.24);
      im.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${s.toFixed(3)})`;
      im.style.opacity = "";
      if (lb) {
        lb.classList.add("lb-drag-y");
        lb.style.backgroundColor = `rgba(10,6,10,${(0.82 * (1 - prog * 0.85)).toFixed(2)})`;
      }
    } else if (axis === "x") {
      const i = lbList.indexOf(lbId),
        atEdge = (dx > 0 && i <= 0) || (dx < 0 && i >= lbList.length - 1);
      const x = dx * (atEdge ? 0.18 : 1);
      im.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      setPeek(atEdge || !dx ? 0 : dx < 0 ? 1 : -1);
      if (peekDir) {
        peek.style.transition = "none";
        peek.style.transform = `translate3d(${(x + peekDir * peekGap()).toFixed(1)}px,0,0)`;
      }
    }
  }
  stage.addEventListener(
    "touchstart",
    (e) => {
      if (e.target.closest("button")) return;
      im.style.transition = "none";
      if (e.touches.length === 2) {
        cancelLbTap();
        const [t0, t1] = e.touches,
          r = im.getBoundingClientRect();
        mode = "pinch";
        moved = true;
        x0 = null;
        pDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        pMidX = (t0.clientX + t1.clientX) / 2;
        pMidY = (t0.clientY + t1.clientY) / 2;
        pScale = zScale;
        pX = zX;
        pY = zY;
        cx0 = r.left + r.width / 2 - zX;
        cy0 = r.top + r.height / 2 - zY;
        return;
      }
      if (e.touches.length !== 1) return;
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      dx = dy = 0;
      axis = "";
      moved = false;
      if (zScale > 1.02) {
        mode = "pan";
        pX = zX;
        pY = zY;
      } else {
        mode = "swipe";
      }
    },
    { passive: true },
  );
  stage.addEventListener(
    "touchmove",
    (e) => {
      if (mode === "pinch" && e.touches.length === 2) {
        const [t0, t1] = e.touches,
          dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY),
          midX = (t0.clientX + t1.clientX) / 2,
          midY = (t0.clientY + t1.clientY) / 2,
          ns = Math.max(1, Math.min(4, pScale * (dist / Math.max(12, pDist)))),
          ratio = ns / pScale;
        zScale = ns;
        [zX, zY] = clampPan(midX - cx0 - (pMidX - cx0 - pX) * ratio, midY - cy0 - (pMidY - cy0 - pY) * ratio, ns);
        if (!raf) raf = requestAnimationFrame(paint);
        return;
      }
      if (x0 === null || e.touches.length !== 1) return;
      dx = e.touches[0].clientX - x0;
      dy = e.touches[0].clientY - y0;
      if (Math.hypot(dx, dy) >= 8) moved = true;
      if (mode === "pan") {
        [zX, zY] = clampPan(pX + dx, pY + dy, zScale);
        if (!raf) raf = requestAnimationFrame(paint);
        return;
      }
      if (!axis) {
        if (!moved) return;
        axis = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
      }
      if (!raf) raf = requestAnimationFrame(paint);
    },
    { passive: true },
  );
  stage.addEventListener(
    "touchend",
    (e) => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (mode === "pinch") {
        if (e.touches.length === 1 && zScale > 1.02) {
          mode = "pan";
          x0 = e.touches[0].clientX;
          y0 = e.touches[0].clientY;
          pX = zX;
          pY = zY;
          return;
        }
        if (zScale < 1.05) {
          zScale = 1;
          zX = zY = 0;
        } else {
          [zX, zY] = clampPan(zX, zY, zScale);
        }
        applyZoom(true);
        mode = "";
        return;
      }
      if (e.touches.length > 0 || x0 === null) return;
      const endX = x0,
        endY = y0;
      x0 = null;
      if (!moved && e.changedTouches.length === 1) {
        const now = Date.now();
        if (now - lastTap < 280 && Math.hypot(endX - tapX, endY - tapY) < 40) {
          cancelLbTap();
          lastTap = 0;
          mode = "";
          toggleZoomAt(endX, endY);
          return;
        }
        lastTap = now;
        tapX = endX;
        tapY = endY;
        lastTouchEnd = now;
        if (!e.target.closest("button, a, input")) toggleLbCleanSoon();
      }
      if (mode === "pan") {
        mode = "";
        [zX, zY] = clampPan(zX, zY, zScale);
        applyZoom(true);
        return;
      }
      mode = "";
      if (switching) {
        // 上一張還在換：這一下先記著，換好馬上接著換（不動蓋在中間的預覽）
        if (axis === "x" && Math.abs(dx) > 45) queued = dx < 0 ? 1 : -1;
        return;
      }
      const nextIdx = lbList.indexOf(lbId) + (dx < 0 ? 1 : -1);
      if (axis === "x" && Math.abs(dx) > 45 && nextIdx >= 0 && nextIdx < lbList.length) {
        const dir = dx < 0 ? 1 : -1,
          ease = "transform .24s cubic-bezier(.22,1,.36,1)";
        if (peekDir === dir && !peek.hidden) {
          im.style.transition = ease;
          im.style.transform = `translate3d(${-dir * peekGap()}px,0,0)`;
          peek.style.transition = ease;
          peek.style.transform = "translate3d(0,0,0)";
          switching = true;
          queued = 0;
          setTimeout(() => {
            // 換成下一張時，大圖會移回中間、換新圖片；新圖還沒畫好的那一格會露出上一張（看起來閃一下）
            // → 先藏著，等新圖解碼好再跟蓋在上面的那張同一格交換
            im.style.visibility = "hidden";
            // 換到一半手指又按下去了：留著這次手勢（換好再跟上手指）
            lbKeepTouch = true;
            try {
              lbResetZoom();
              lbStep(dir);
            } finally {
              lbKeepTouch = false;
            }
            let shown = false;
            const swap = () => {
              if (shown) return;
              shown = true;
              lbFit();
              requestAnimationFrame(() => {
                im.style.visibility = "";
                hidePeek();
                switching = false;
                if (queued) {
                  const q = queued;
                  queued = 0;
                  lbResetZoom();
                  lbStep(q);
                } else if (x0 !== null && axis === "x" && !raf) raf = requestAnimationFrame(paint);
              });
            };
            (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(swap);
            setTimeout(swap, 500); // 保險：解碼太久也不會一直藏著
          }, 240);
        } else {
          hidePeek();
          lbResetZoom();
          lbStep(dir);
        }
      } else if (axis === "y" && dy > 55) {
        const lb = $("lightbox");
        sliderTick();
        if (lb) {
          lb.classList.add("lb-out");
          lb.style.backgroundColor = "";
        }
        im.style.transition = "transform .17s cubic-bezier(.22,1,.36,1),opacity .17s ease-out";
        im.style.transform = `translate3d(${(dx * 0.45).toFixed(1)}px,${Math.max(180, dy + 110).toFixed(0)}px,0) scale(.72)`;
        im.style.opacity = "0";
        setTimeout(() => {
          // 不要在關掉前先還原樣式，等 closePhotoNow() 隱藏整個大圖後再清，避免關掉瞬間閃回或重播縮回動畫
          lbNoZoom = true;
          closePhotoByUser();
        }, 170);
      } else {
        const lb = $("lightbox");
        if (lb) {
          lb.classList.remove("lb-drag-y");
          lb.style.backgroundColor = "";
        }
        if (peekDir) {
          peek.style.transition = "transform .22s cubic-bezier(.22,1,.36,1)";
          peek.style.transform = `translate3d(${peekDir * peekGap()}px,0,0)`;
          setTimeout(hidePeek, 230);
        }
        applyZoom(true);
      }
    },
    { passive: true },
  );
  im.addEventListener("click", () => {
    if (Date.now() - lastTouchEnd < 500) return;
    toggleLbCleanSoon();
  });
  im.addEventListener("dblclick", (e) => {
    cancelLbTap();
    e.preventDefault();
    toggleZoomAt(e.clientX, e.clientY);
  });
  stage.addEventListener(
    "wheel",
    (e) => {
      if ($("lightbox").hidden) return;
      e.preventDefault();
      const ns = Math.max(1, Math.min(4, zScale * (e.deltaY < 0 ? 1.18 : 0.85)));
      zScale = ns < 1.05 ? 1 : ns;
      [zX, zY] = clampPan(zX, zY, zScale);
      applyZoom(false);
    },
    { passive: false },
  );
  let mousePan = false;
  im.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || zScale <= 1.02) return;
    mousePan = true;
    x0 = e.clientX;
    y0 = e.clientY;
    pX = zX;
    pY = zY;
    im.style.cursor = "grabbing";
    im.setPointerCapture?.(e.pointerId);
  });
  im.addEventListener("pointermove", (e) => {
    if (!mousePan) return;
    [zX, zY] = clampPan(pX + e.clientX - x0, pY + e.clientY - y0, zScale);
    applyZoom(false);
  });
  const endMousePan = () => {
    if (!mousePan) return;
    mousePan = false;
    x0 = null;
    im.style.cursor = zScale > 1 ? "grab" : "";
  };
  im.addEventListener("pointerup", endMousePan);
  im.addEventListener("pointercancel", endMousePan);
})();
// 寫一句話／回一句話：按了按鈕才出現打字框（同一個位置），寫照片說明和回話共用
function lbOpenText(mode) {
  const p = findPhoto(lbId);
  if (!p) return;
  cancelLbTap();
  setLbClean(false);
  const f = $("lbCapForm"),
    t = $("lbCapText");
  f.dataset.mode = mode;
  t.maxLength = mode === "cap" ? 60 : 200;
  t.placeholder = mode === "cap" ? "幫照片寫一句話" : "回一句話…";
  t.setAttribute("aria-label", mode === "cap" ? "照片說明" : "回應這張照片");
  f.querySelector("[type=submit]").textContent = mode === "cap" ? "存" : "送出";
  f.hidden = false;
  $("lbCapEdit").classList.add("on"); // 按鈕留在原位、亮起來（不消失，旁邊的按鈕才不會跟著移）
  t.value = mode === "cap" ? p.cap || "" : "";
  t.focus();
}
// 再按一次同一個按鈕就收起來
$("lbCapEdit").onclick = () =>
  $("lbCapForm").hidden ? lbOpenText($("lbCapEdit").dataset.mode || "cap") : lbCloseText();
// 自己寫過的那句話：點它就可以改；點日期小按鈕直接看那一天的回憶
$("lbCap").onclick = (ev) => {
  if (ev.target.closest("[data-lbjump]")) {
    ev.stopPropagation();
    $("lbDay").click();
    return;
  }
  if ($("lbCap").classList.contains("can-edit") && $("lbCapForm").hidden) lbOpenText("cap");
};
$("lbDay").onclick = () => {
  const p = findPhoto(lbId);
  if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(String(p.date || ""))) return;
  const d = p.date;
  // 照片大圖關掉時會退一步瀏覽紀錄：等退完再打開那一天，免得那一筆被退掉
  if (history.state && history.state.lb)
    window.addEventListener("popstate", () => setTimeout(() => openDay(d)), { once: true });
  else setTimeout(() => openDay(d));
  lbNoZoom = true; // 下面要打開那一天的卡片，不用縮回縮圖
  closePhotoByUser();
};
function lbCloseText() {
  $("lbCapForm").hidden = true;
  $("lbCapEdit").classList.remove("on");
}
$("lbCapClose").onclick = lbCloseText;
$("lbCapForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const id = lbId,
    cap = $("lbCapText").value.trim(),
    p = findPhoto(id);
  if (!p) return;
  if ($("lbCapForm").dataset.mode === "reply") {
    if (!cap) return;
    $("lbCapText").value = "";
    lbCloseText();
    try {
      await sendLbReply(id, cap);
    } catch (e) {
      toast(NOSAVE);
    }
    return;
  }
  try {
    await commit(db.collection("photos").doc(id).update({ cap }));
    [photos, calPhotos, capPhotos].forEach((l) => {
      const x = l.find((y) => y.id === id);
      if (x) x.cap = cap;
    });
    openPhoto(id);
    renderAll();
    toast("寫好了 ✏️");
  } catch (e) {
    toast(NOSAVE);
  }
});
// 照片大圖：下載（直接存成檔案）和分享（叫出手機的分享選單）
function lbFile() {
  return photoFile(lbId);
}
// 讓下載原圖快一點：
// 1. 打開網站、回到網站、打開大圖時先送一個很小的請求叫醒 Google 的程式（閒置一陣子後第一次叫要多等 1～3 秒），4 分鐘內只叫一次
// 2. 在同一張大圖停 0.6 秒，就先在背景把原圖抓好，按下載／分享時直接用；手機開了省數據或確定在用行動網路就不先抓
let origPreT = 0;
function origWarm() {
  if (!origUrl() || !navigator.onLine || Date.now() - (origWarm.at || 0) < 240000) return;
  origWarm.at = Date.now();
  origPost({ a: "ping" }, origUrl(), 20000).catch(() => {});
}
function scheduleOrigPrefetch(p) {
  clearTimeout(origPreT);
  if (!p || !p.orig || !origUrl()) return;
  origWarm();
  const c = navigator.connection;
  if ((c && (c.saveData || c.type === "cellular")) || photoFiles.has(p.id)) return;
  origPreT = setTimeout(() => {
    if (lbId !== p.id) return;
    photoFile(p.id, true)
      .then((f) => {
        // 原圖沒抓到（雲端掛了）就不要記著壓小的版本，按下載時再試一次原圖
        if (f && !f.orig) photoFiles.delete(p.id);
      })
      .catch(() => {});
  }, 600);
}
// 下載／分享用的照片檔先記著（最多 4 張）：先按下載再按分享、或連按兩下，都不用再跟伺服器抓一次
const photoFiles = new Map();
function photoFile(id, quiet) {
  if (photoFiles.has(id)) return photoFiles.get(id);
  const job = loadPhotoFile(id, quiet).then(
    (f) => {
      // 有原圖卻只拿到網站上的版本（雲端太慢或掛了）就不要記著，下次按還會再試原圖
      if (!f || (!f.orig && f.p && f.p.orig)) photoFiles.delete(id);
      return f;
    },
    (e) => {
      photoFiles.delete(id);
      throw e;
    },
  );
  if (photoFiles.size >= 4) photoFiles.delete(photoFiles.keys().next().value);
  photoFiles.set(id, job);
  return job;
}
// 拿一張照片的原圖檔（大圖已經載好就直接用，不然去伺服器抓；抓不到就用縮圖）
async function loadPhotoFile(id, quiet) {
  const p = findPhoto(id);
  if (!p) return null;
  // 有存原圖就拿原圖（Google 雲端），拿不到再用網站上壓小的版本
  if (p.orig && origUrl()) {
    if (!quiet) toast("下載原圖中…", 2500);
    const o = await origFetch(p, !quiet);
    if (o) {
      const name = `love-base-${p.date}-${p.by}.${o.ext}`;
      return { p, blob: o.blob, name, file: new File([o.blob], name, { type: o.blob.type }), orig: true };
    }
  }
  let src = lbId === id ? lbFull : "";
  if (!src && db) {
    const img = await fetchPicImg(p.id).catch(() => "");
    if (img) {
      src = img;
      if (lbId === p.id) {
        lbFull = img;
        lbSwap(img, p.id);
      }
    }
  }
  const blob = await (await fetch(src || p.th)).blob(),
    type = blob.type || "image/jpeg",
    name = `love-base-${p.date}-${p.by}.${imgExt(type)}`;
  return { p, blob, name, file: new File([blob], name, { type }) };
}
const canShareFiles = () => {
  try {
    return !!(navigator.canShare && navigator.canShare({ files: [new File([""], "x.jpg", { type: "image/jpeg" })] }));
  } catch (e) {
    return false;
  }
};
// 按鈕在忙的時候：只把圖示換成轉圈，文字不變（換字會讓按鈕變寬、整排跳位置），一下就好的話不換（免得閃一下）；按第二次不會重複做
async function busyBtn(b, fn) {
  if (b.classList.contains("busy")) return;
  const html = b.innerHTML;
  b.classList.add("busy");
  const t = setTimeout(() => (b.innerHTML = ico("refresh") + esc(b.textContent.trim())), 150);
  try {
    return await fn();
  } finally {
    clearTimeout(t);
    b.innerHTML = html; // esc-ok: 放回按鈕原本的內容
    b.classList.remove("busy");
  }
}
function sharePhoto(f) {
  const sd = shortDate(f.p.date),
    text = `${sd ? sd + " " : ""}${f.p.by}${f.p.cap ? "：「" + f.p.cap + "」" : ""}`;
  const data = { files: [f.file], title: "我們的戀愛遊戲基地", text };
  return navigator.share(navigator.canShare(data) ? data : { files: [f.file] });
}
$("lbSave").onclick = () =>
  busyBtn($("lbSave"), async () => {
    try {
      const f = await lbFile();
      if (!f) return;
      downloadBlob(f.name, f.blob);
      toast("下載好了 ⬇️");
    } catch (e) {
      toast("下載不了，可以長按照片再選「儲存」");
    }
  });
$("lbShare").onclick = () =>
  busyBtn($("lbShare"), async () => {
    let f;
    try {
      f = await lbFile();
      if (!f) return;
      await sharePhoto(f);
    } catch (e) {
      if (e && e.name === "AbortError") return;
      // iPhone 規定按下去後要馬上叫出分享選單；原圖抓比較久就會被擋，這時候給一個按鈕再點一次（照片已經準備好了）
      if (f && e && e.name === "NotAllowedError")
        toast("照片準備好了", 8000, { label: "分享", icon: "send", fn: () => sharePhoto(f).catch(() => {}) });
      else toast("分享不了，可以先下載再分享");
    }
  });
// ===== 大圖從縮圖長出來、關掉時縮回縮圖（像 iPhone 相簿）=====
// 大圖先縮成縮圖的大小和位置（用 clip-path 裁成縮圖的形狀），再放大回來；關掉時反過來。
let lbOriginEl = null,
  lbClosing = null,
  lbNoZoom = false;
function lbThumbFor(id) {
  if (!id) return null;
  return (
    [...document.querySelectorAll(`[data-open="${CSS.escape(id)}"]`)].find(
      (e) => !e.closest("#lightbox") && shownNow(e),
    ) || null
  );
}
function lbZoomAnim(fromEl, dir) {
  const img = $("lbImg");
  if (!fromEl || !img.naturalWidth || !img.animate || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return null;
  const t = (fromEl.querySelector("img") || fromEl).getBoundingClientRect(),
    r = img.getBoundingClientRect();
  if (!t.width || !r.width || t.bottom < 0 || t.top > innerHeight) return null;
  const s = Math.max(t.width / r.width, t.height / r.height),
    dx = t.left + t.width / 2 - (r.left + r.width / 2),
    dy = t.top + t.height / 2 - (r.top + r.height / 2),
    cx = Math.max(0, (r.width - t.width / s) / 2),
    cy = Math.max(0, (r.height - t.height / s) / 2);
  const small = {
      transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${s.toFixed(4)})`,
      clipPath: `inset(${cy.toFixed(1)}px ${cx.toFixed(1)}px round ${(10 / s).toFixed(1)}px)`,
    },
    big = { transform: "none", clipPath: "inset(0px 0px round 16px)" };
  return img.animate(dir === "in" ? [small, big] : [big, small], {
    duration: dir === "in" ? 340 : 260,
    easing: dir === "in" ? "cubic-bezier(.2,.9,.25,1)" : "cubic-bezier(.4,0,.6,1)",
  });
}
function lbZoomIn(el) {
  const lb = $("lightbox"),
    img = $("lbImg");
  // lb-zoom 會關掉大圖原本的淡入動畫；長完以後也要一直留著（拿掉的話那個淡入會重播一次，看起來像閃一下），關大圖時才拿掉
  lb.classList.add("lb-zoom");
  const done = () => {};
  const go = () => {
    const a = lbZoomAnim(el, "in");
    a ? (a.onfinish = a.oncancel = done) : done();
  };
  if (img.complete && img.naturalWidth) requestAnimationFrame(go);
  else {
    img.addEventListener("load", () => requestAnimationFrame(go), { once: true });
    setTimeout(done, 600);
  }
}
function closePhoto() {
  // 縮回現在這張的縮圖（左右滑換過照片也找得到）；找不到縮圖（不在畫面上）就直接關
  // 往下滑關掉（照片已經飛走、變透明了）或刪掉照片時直接關，不縮回去
  const instant = lbNoZoom || $("lbImg").style.opacity === "0";
  lbNoZoom = false;
  if (!$("lightbox").hidden && !lbClosing && !instant) {
    const a = lbZoomAnim(lbThumbFor(lbId), "out");
    if (a) {
      $("lightbox").classList.add("lb-out");
      lbClosing = a;
      a.onfinish = a.oncancel = () => {
        lbClosing = null;
        $("lightbox").classList.remove("lb-out");
        closePhotoNow();
      };
      return;
    }
  }
  if (lbClosing) return;
  closePhotoNow();
}
function closePhotoNow() {
  cancelLbTap();
  setLbClean(false);
  $("lightbox").classList.remove("lb-zoom", "lb-drag-y", "lb-out");
  $("lightbox").style.backgroundColor = "";
  clearTimeout(lbSlowTimer);
  clearTimeout(origPreT);
  setTimeout(prefetchPartnerOrigs, 3000); // 看大圖時背景先抓停下來了，關掉後接著抓
  lbResetZoom();
  $("lightbox").hidden = true;
  $("lbRetry").hidden = true;
  document.documentElement.classList.remove("lb-lock");
  lbId = null;
  lbList = [];
  lbFull = "";
  lbBaseCount = "";
  $("lbImg").removeAttribute("src");
}
