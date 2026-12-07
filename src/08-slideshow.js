// ===== 照片輪播 =====
// 照片牆按 ▷：照現在的篩選，從最舊播到最新（像在看我們的故事）；可切換播放速度（慢／中／快），照片淡入淡出加慢慢放大
// 點畫面暫停／繼續（留在同一張），左右滑換張，下方可開大圖或看那天，✕ 或返回鍵結束；會先載好下一張的大圖
const SHOW_SPEEDS = [
  { id: "slow", label: "慢", ms: 7000 },
  { id: "mid", label: "中", ms: 4600 },
  { id: "fast", label: "快", ms: 2800 },
];
const SHOW_SPEED_KEY = "love-base-show-speed";
const SHOW_PAUSE_SVG =
  '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5m0 1a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z"/><path d="M14 5m0 1a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v12a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1z"/></svg>';
let show = null;
function syncShowPauseBtn() {
  const b = $("showPauseBtn");
  if (!b) return;
  const paused = !!show?.paused;
  b.innerHTML = paused ? ico("play") : SHOW_PAUSE_SVG; // esc-ok: 固定圖示 SVG
  b.setAttribute("aria-label", paused ? "繼續輪播" : "暫停輪播");
  b.setAttribute("aria-pressed", String(paused));
}
function showSpeedObj() {
  const id = lsGet(SHOW_SPEED_KEY);
  return SHOW_SPEEDS.find((x) => x.id === id) || SHOW_SPEEDS[1];
}
function syncShowSpeed() {
  const sp = showSpeedObj(),
    w = $("slideshow"),
    b = $("showSpeed");
  if (w) w.style.setProperty("--dur", sp.ms + "ms");
  if (b) b.textContent = "速度：" + sp.label;
}
function startShow(list) {
  if (!list.length) {
    toast("還沒有照片可以播");
    return;
  }
  show = { list, i: 0, t: 0, paused: false };
  const w = $("slideshow");
  w.hidden = false;
  w.classList.remove("paused");
  $("showPaused").hidden = true;
  $("showStage").innerHTML = "";
  document.documentElement.classList.add("lb-lock");
  history.pushState({ show: 1 }, "", location.hash);
  syncShowSpeed();
  syncShowPauseBtn();
  showGo(0);
}
function stopShow() {
  if (!show) return;
  clearTimeout(show.t);
  show = null;
  $("slideshow").hidden = true;
  $("showStage").innerHTML = "";
  document.documentElement.classList.remove("lb-lock");
}
function stopShowByUser() {
  if (history.state && history.state.show) history.back();
  else stopShow();
}
async function showGo(i) {
  if (!show) return;
  const s = show;
  s.i = (i + s.list.length) % s.list.length;
  clearTimeout(s.t);
  const p = s.list[s.i],
    my = s.i;
  // 先放縮圖（馬上有東西），大圖到了再換上去
  const stage = $("showStage"),
    bg = document.createElement("img"),
    im = document.createElement("img");
  bg.className = "blur";
  bg.alt = "";
  bg.src = picCache.get(p.id) || p.th;
  im.alt = p.cap || `${p.by} 的照片`;
  im.src = picCache.get(p.id) || p.th;
  const dir = s.i % 4;
  im.style.setProperty("--kx", ["-2%", "2%", "1.5%", "-1.5%"][dir]);
  im.style.setProperty("--ky", ["-1.5%", "1%", "-1%", "1.5%"][dir]);
  stage.append(bg, im);
  requestAnimationFrame(() => {
    bg.classList.add("on");
    im.classList.add("on");
  });
  // 舊的那兩張淡出後拿掉
  [...stage.children].slice(0, -2).forEach((x) => {
    x.classList.remove("on");
    x.style.opacity = "0";
    setTimeout(() => x.remove(), 1200);
  });
  fetchPicImg(p.id)
    .then((img) => {
      if (img && show === s && s.i === my) {
        im.src = img;
        bg.src = img;
      }
    })
    .catch(() => {});
  const nx = s.list[(s.i + 1) % s.list.length];
  if (nx) fetchPicImg(nx.id).catch(() => {});
  $("showCount").textContent = `${s.i + 1} / ${s.list.length}`;
  const cap = $("showCap");
  cap.innerHTML = `<b>${esc(mdw(p.date))} · ${esc(p.by || "")}</b>${p.cap ? `<span>${esc(p.cap)}</span>` : ""}`;
  cap.classList.remove("fade");
  void cap.offsetWidth;
  cap.classList.add("fade");
  const bar = $("showBar");
  bar.classList.remove("run");
  void bar.offsetWidth;
  bar.classList.add("run");
  $("showOpenDay").hidden = !isDay(p.date);
  const ms = showSpeedObj().ms;
  s.start = Date.now();
  s.left = ms;
  if (!s.paused) s.t = setTimeout(() => showGo(s.i + 1), ms);
}
function showToggle() {
  if (!show) return;
  clearTimeout(show.t);
  if (!show.paused) {
    show.left = Math.max(300, show.left - (Date.now() - show.start));
    show.paused = true;
  } else {
    show.paused = false;
    show.start = Date.now();
    const s = show;
    s.t = setTimeout(() => showGo(s.i + 1), Math.max(300, s.left));
  }
  $("slideshow").classList.toggle("paused", show.paused);
  $("showPaused").hidden = !show.paused;
  syncShowPauseBtn();
  haptic(12);
}
document.addEventListener("click", (ev) => {
  const yb = ev.target.closest("[data-recapy]");
  if (yb) return openRecap(0, 0, +yb.dataset.recapy);
  const b = ev.target.closest("[data-recap]");
  if (b) openRecap(+b.dataset.recap, +b.dataset.recapm || 0);
});
// 輪播要從最早的照片開始播：雲端還有更早的照片沒讀進來，就先全部讀完再開始（按鈕先轉圈圈）
let playLoading = false;
async function loadAllPhotos() {
  for (let w = 0; !phServer && w < 25; w++) await new Promise((r) => setTimeout(r, 200)); // 等雲端版本，才知道還有沒有更早的
  for (let guard = 0; photoHasMore && guard < 200; guard++) {
    if (wallLoading) {
      await new Promise((r) => setTimeout(r, 250));
      continue;
    }
    const before = photoCursor;
    await loadMorePhotos(true);
    if (photoCursor === before && photoHasMore) break; // 沒讀到（離線、失敗）：就播已經有的
  }
}
$("phPlay").onclick = async () => {
  if (playLoading) return;
  if (photoHasMore && db) {
    const b = $("phPlay"),
      ic = b.innerHTML;
    playLoading = true;
    b.classList.add("busy");
    b.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/></svg>';
    try {
      await loadAllPhotos();
    } finally {
      playLoading = false;
      b.classList.remove("busy");
      b.innerHTML = ic;
    }
    if (!shownNow($("phPlay"))) return; // 讀的時候已經離開照片頁：不要突然開始播
  }
  // 篩選用手指滑動切換時，畫面上的選項會先亮、真正切換晚一點才生效：照畫面上亮的那一個來播
  const on = $("phFilter").querySelector('[aria-pressed="true"]');
  if (on && on.dataset.pf !== phFilter) {
    phFilter = on.dataset.pf;
    renderWall();
  }
  const me = myName(),
    list = photos
      .filter((p) =>
        phFilter === "me"
          ? p.by === me
          : phFilter === "them"
            ? p.by && p.by !== me
            : phFilter === "cap"
              ? !!p.cap
              : phFilter === "fav"
                ? isFav("p", p.id)
                : true,
      )
      .slice()
      .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.at).localeCompare(String(b.at)));
  startShow(list);
};
function closeShowForAction() {
  const fromShow = !!(history.state && history.state.show);
  stopShow();
  if (fromShow) history.replaceState(null, "", location.hash);
}
$("showPauseBtn").onclick = (e) => {
  e.stopPropagation();
  showToggle();
};
$("showSpeed").onclick = (e) => {
  e.stopPropagation();
  const idx = SHOW_SPEEDS.findIndex((x) => x.id === showSpeedObj().id),
    next = SHOW_SPEEDS[(idx + 1) % SHOW_SPEEDS.length];
  lsSet(SHOW_SPEED_KEY, next.id);
  sliderTick();
  syncShowSpeed();
  if (show) {
    const bar = $("showBar");
    bar.classList.remove("run");
    void bar.offsetWidth;
    bar.classList.add("run");
    show.left = next.ms;
    show.start = Date.now();
    clearTimeout(show.t);
    if (!show.paused) {
      const s = show;
      s.t = setTimeout(() => showGo(s.i + 1), next.ms);
    }
  }
  toast(`播放速度：${next.label}`, 1400);
};
$("showOpenLb").onclick = (e) => {
  e.stopPropagation();
  if (!show) return;
  const p = show.list[show.i],
    ids = show.list.map((x) => x.id);
  closeShowForAction();
  if (p) openPhoto(p.id, ids);
};
$("showOpenDay").onclick = (e) => {
  e.stopPropagation();
  if (!show) return;
  const d = show.list[show.i]?.date;
  closeShowForAction();
  if (isDay(d)) openDay(d);
};
$("showClose").onclick = (e) => {
  e.stopPropagation();
  stopShowByUser();
};
(() => {
  // 跟 IG 限時動態一樣：點右邊下一張、點左邊上一張、按住暫停（放開繼續）、左右滑換張、往下滑結束
  const w = $("slideshow");
  let x0 = null,
    y0 = 0,
    t0 = 0,
    holdT = 0,
    held = false;
  const hold = (on) => {
    if (!show || held === on || show.paused) return;
    held = on;
    w.classList.toggle("paused", on);
    if (on) {
      clearTimeout(show.t);
      show.left -= Date.now() - show.start;
    } else {
      show.start = Date.now();
      const s = show;
      s.t = setTimeout(() => showGo(s.i + 1), Math.max(300, s.left));
    }
  };
  const down = (x, y, ev) => {
    if (ev.target.closest(".show-btn,.show-ctrl")) return;
    x0 = x;
    y0 = y;
    t0 = Date.now();
    holdT = setTimeout(() => hold(true), 220);
  };
  const up = (x, y) => {
    clearTimeout(holdT);
    if (x0 === null || !show) return;
    const dx = x - x0,
      dy = y - y0,
      wasHeld = held;
    x0 = null;
    if (wasHeld) {
      hold(false);
      return;
    }
    if (dy > 90 && dy > Math.abs(dx)) stopShowByUser();
    else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      haptic(10);
      showGo(show.i + (dx < 0 ? 1 : -1));
    } else if (Date.now() - t0 < 400 && Math.hypot(dx, dy) < 12) {
      haptic(8);
      // 暫停中點一下就繼續；不然點左邊三分之一上一張、其他地方下一張
      if (show.paused) showToggle();
      else showGo(show.i + (x < innerWidth / 3 ? -1 : 1));
    }
  };
  w.addEventListener("touchstart", (e) => down(e.touches[0].clientX, e.touches[0].clientY, e), { passive: true });
  w.addEventListener("touchend", (e) => {
    if (e.target.closest(".show-btn,.show-ctrl")) return;
    e.preventDefault();
    up(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
  });
  w.addEventListener("touchcancel", () => {
    clearTimeout(holdT);
    x0 = null;
    hold(false);
  });
  w.addEventListener("mousedown", (e) => !e.button && down(e.clientX, e.clientY, e));
  w.addEventListener("mouseup", (e) => !e.target.closest(".show-btn,.show-ctrl") && up(e.clientX, e.clientY));
  document.addEventListener("keydown", (e) => {
    if (!show) return;
    if (e.key === "Escape") stopShowByUser();
    else if (e.key === "ArrowRight") showGo(show.i + 1);
    else if (e.key === "ArrowLeft") showGo(show.i - 1);
    else if (e.key === " ") {
      e.preventDefault();
      showToggle();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (show && document.hidden && !show.paused) showToggle();
  });
})();
// 使用者自己關大圖時，順便退掉打開時加的那一筆返回紀錄（Android 返回手勢會先關大圖）
function closePhotoByUser() {
  if (history.state && history.state.lb) history.back();
  else closePhoto();
}
$("lbClose").onclick = closePhotoByUser;
$("lightbox").addEventListener("click", (ev) => {
  if (ev.target.id === "lightbox") closePhotoByUser();
});
document.addEventListener("keydown", (ev) => {
  if ($("lightbox").hidden || ev.target.tagName === "INPUT") return;
  if (ev.key === "Escape") closePhotoByUser();
  else if (ev.key === "ArrowLeft") lbStep(-1);
  else if (ev.key === "ArrowRight") lbStep(1);
});
$("lbDel").onclick = async () => {
  const b = $("lbDel"),
    id = lbId;
  if (!id || !confirmTap(b, "再按一次", "刪除")) return;
  const item = findPhoto(id),
    mark = trashMark();
  try {
    await commit(db.collection("photos").doc(id).update({ trashed: mark }));
    if (item && !trash.photos.some((x) => x.id === id)) trash.photos.push({ ...item, trashed: mark });
    photos = photos.filter((p) => p.id !== id);
    calPhotos = calPhotos.filter((p) => p.id !== id);
    capPhotos = capPhotos.filter((p) => p.id !== id);
    dropPicCache(id);
    lbNoZoom = true;
    closePhotoByUser();
    renderAll();
    trashedToast("photos", id);
  } catch (e) {
    toast("刪除失敗，請再試一次");
  }
};
const isCapPhoto = (p) => String(p?.entry || "").startsWith("cap_");
let capPhotos = [];
const capPhLoaded = new Set();
function putCapPhotos(list) {
  const m = new Map(capPhotos.map((p) => [p.id, p]));
  list.forEach((p) => {
    if (!p.trashed && isCapPhoto(p)) m.set(p.id, p);
  });
  capPhotos = [...m.values()];
}
function findPhoto(id) {
  return calAllPhotos().find((x) => x.id === id) || capPhotos.find((x) => x.id === id);
}
function loadCapPhotos(capId) {
  if (!db || !capId || capPhLoaded.has(capId)) return;
  capPhLoaded.add(capId);
  db.collection("photos")
    .where("entry", "==", "cap_" + capId)
    .get()
    .then((s) => {
      const got = s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => !p.trashed);
      if (got.length) {
        putCapPhotos(got);
        renderCapsules();
      }
    })
    .catch(() => capPhLoaded.delete(capId));
}
let photoLive = [],
  photoOlder = [],
  photoCursor = null,
  photoHasMore = false;
function mergePhotos() {
  const liveIds = new Set(photoLive.map((p) => p.id)),
    all = [...photoLive, ...photoOlder.filter((p) => !liveIds.has(p.id) && !p.trashed)];
  putCapPhotos(all.filter(isCapPhoto));
  photos = all.filter((p) => !isCapPhoto(p));
}
function subPhotos() {
  if (!db) return;
  if (photoUnsub) photoUnsub();
  photoUnsub = db
    .collection("photos")
    .orderBy("date", "desc")
    .limit(photoLimit)
    .onSnapshot(
      { includeMetadataChanges: true },
      (s) => {
        syncBroken.photos = false;
        pendingSync.photos = !!s.metadata?.hasPendingWrites;
        updateSyncStatus();
        // 雲端確認過了（手機快取的照片跟雲端一樣時，這一次只有狀態變、沒有照片變，下面會直接跳過）
        if (!s.metadata?.fromCache) phServer = true;
        if (photoLive.length && typeof s.docChanges === "function" && !s.docChanges().length) return;
        const prev = new Map(photoLive.map((p) => [p.id, p]));
        const next = s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => !p.trashed);
        const nextIds = new Set(next.map((p) => p.id));
        prev.forEach((old, id) => {
          if (!nextIds.has(id)) dropPicCache(id);
        });
        next.forEach((p) => {
          const old = prev.get(p.id);
          if (old && (old.at !== p.at || old.th !== p.th)) dropPicCache(p.id);
        });
        photoLive = next;
        if (!photoOlder.length) {
          photoCursor = s.docs[s.docs.length - 1] || null;
          photoHasMore = s.docs.length >= photoLimit;
        }
        mergePhotos();
        photoErr = "";
        renderAll();
        syncPhotoBonus();
        requestAnimationFrame(wallLoaded);
      },
      (e) => {
        wallLoaded();
        photoErr = e && e.code === "permission-denied" ? "rules" : "net";
        if (photoErr === "net") syncBroken.photos = true;
        updateSyncStatus();
        renderAll();
      },
    );
}

const NAME_KEY = "love-base-name",
  NAMES = ["寒冰", "夏夏"];
// 兩個人的小頭像（日記署名、表情回應、回顧）：也是小角色，戴著換裝間選的配件和節日裝扮（不會動、點了也不會跳）
const avatar = (n) =>
  NAMES.includes(n)
    ? face(n).replace('<span class="av ', '<span aria-hidden="true" class="av av-mini ').replace(' role="img"', "")
    : "";
function myName() {
  return lsGet(NAME_KEY);
}
