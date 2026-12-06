/* ===== 伺服器連線（Firebase） ===== */
const ROOM_KEY = "love-base-room";
function getRoom() {
  return lsGet(ROOM_KEY);
}
function showGate(msg) {
  if ($("splash")) $("splash").hidden = true;
  document.documentElement.classList.remove("boot-in");
  $("gate").hidden = false;
  $("gateMsg").textContent = msg || "";
  $("gateCode").value = getRoom();
  $("gateName").value = NAMES.includes(myName()) ? myName() : "";
  syncPick();
  setTimeout(() => ($("gateCode").value ? $("gateName") : $("gateCode")).focus(), 50);
}
function syncPick() {
  const v = $("gateName").value.trim();
  $("namePick")
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.n === v));
}
$("namePick")
  .querySelectorAll("button")
  .forEach(
    (b) =>
      (b.onclick = () => {
        $("gateName").value = b.dataset.n;
        syncPick();
      }),
  );
$("gateName").addEventListener("input", syncPick);
$("gateForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const code = $("gateCode").value.trim();
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(code)) {
    $("gateMsg").textContent = "暗號要 8～64 個字，只能用英文、數字、- 或 _";
    return;
  }
  const name = $("gateName").value.trim();
  if (!NAMES.includes(name)) {
    $("gateMsg").textContent = "請選「寒冰」或「夏夏」，對方才知道是誰寫的";
    return;
  }
  if (!lsSet(ROOM_KEY, code) || !lsSet(NAME_KEY, name)) {
    $("gateMsg").textContent = "這個瀏覽器不能記住登入資料，可能是無痕模式，請改用一般視窗";
    return;
  }
  location.reload();
});
$("logout").onclick = () => {
  if (!confirmTap($("logout"), "記得暗號嗎？再按一次登出", "登出", 4000)) return;
  lsDel(ROOM_KEY);
  lsDel(NAME_KEY);
  location.reload();
};

(async () => {
  const configured = FIREBASE_CONFIG.apiKey && !FIREBASE_CONFIG.apiKey.startsWith("請貼上");
  if (!configured || !window.firebase) {
    loadLocal();
    renderAll();
    $("status").textContent = configured ? "連不上伺服器 · 先存在這台裝置" : "尚未設定伺服器 · 只存在這台裝置";
    R.classList.add("ready");
    return;
  }
  const room = getRoom();
  if (!room || !NAMES.includes(myName())) {
    $("status").textContent = room ? "請選你是誰" : "請輸入你們的暗號";
    R.classList.add("ready");
    showGate();
    return;
  }
  $("meLabel").hidden = false;
  $("meLabel").textContent = "你是 " + myName() + " ·";
  firebase.initializeApp(FIREBASE_CONFIG);
  const fs = firebase.firestore();
  if (typeof fs.settings === "function") {
    try {
      fs.settings({ experimentalAutoDetectLongPolling: true });
    } catch (e) {}
  }
  fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  db = fs.collection("rooms").doc(room);
  updateSyncStatus();
  $("logout").hidden = false;
  initSeen();
  let got = { done: false, diary: false },
    cloudSynced = false;
  const finishBoot = () => {
    if (dataReady) return;
    clearTimeout(timer);
    dataReady = true;
    safeRun(presenceStart);
    safeRun(bgLoadPhotos);
    R.classList.add("ready");
    prerenderIdle();
    setTimeout(maybeDayParty, 600);
    updateSyncStatus();
    renderToday();
    recoverUnsavedDiary();
    if (pendingCalTarget) {
      const d = pendingCalTarget;
      pendingCalTarget = "";
      requestAnimationFrame(() => focusCalTarget(d));
    }
    if (pendingNavTarget) {
      const t = pendingNavTarget;
      pendingNavTarget = "";
      requestAnimationFrame(() => focusNavTarget(t));
    }
  };
  const timer = setTimeout(() => {
    finishBoot();
    $("status").textContent = navigator.onLine ? "暫時連不上，資料可能不是最新" : OFFLINE_TEXT;
  }, 10000);
  const hasCachedData = () => entries.length > 0 || Object.values(store).some((a) => a.length > 0);
  const ready = (src) => {
    // 離線或手機已有快取資料時，收到雙快照就直接顯示畫面，不用被骨架卡住 10 秒
    if (!dataReady && hasSnap.done && hasSnap.diary && (!navigator.onLine || hasCachedData())) finishBoot();
    if (!got.done || !got.diary) return;
    if (!cloudSynced) {
      cloudSynced = true;
      finishBoot();
      setTimeout(origWarm, 3000); // 先叫醒 Google 的程式，之後下載原圖不用等它睡醒
      setTimeout(prefetchRecentPics, 20000); // 最近的照片大圖存進手機，沒網路也看得到
      setTimeout(prefetchPartnerOrigs, 8000);
      purgeExpired();
      syncPhotoBonus();
      syncDiaryMarks();
      syncDrawMarks();
      origFlush(); // 上次沒傳完的原圖繼續傳
      return;
    }
    if (src === "done") {
      syncDrawMarks();
      purgeExpired();
    } else if (src === "diary") {
      syncDiaryMarks();
    }
  };
  const upsertById = (arr, item) => {
    const i = arr.findIndex((x) => x.id === item.id);
    if (i >= 0) arr[i] = item;
    else arr.push(item);
  };
  const removeById = (arr, id) => {
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) arr.splice(i, 1);
  };
  const parseXId = (docId) => {
    if (!docId || !docId.startsWith("x~")) return null;
    const p = docId.indexOf("~", 2);
    if (p < 0) return null;
    const c = docId.slice(2, p),
      id = docId.slice(p + 1);
    return c && id && store[c] ? [c, id] : null;
  };
  const isIncremental = (hadSnap, s, changes) =>
    hadSnap && Array.isArray(changes) && (changes.length < s.docs.length || changes.some((ch) => ch.type !== "added"));
  let hasSnap = { done: false, diary: false },
    doneUnsub = null,
    diaryUnsub = null;
  const subDone = () => {
    if (doneUnsub) doneUnsub();
    hasSnap.done = false;
    doneUnsub = db.collection("done").onSnapshot(
      { includeMetadataChanges: true },
      (s) => {
        syncBroken.done = false;
        // 「在線上」每分鐘存一次，不算在「還有資料在傳」裡（不然上面的狀態會一直閃「正在傳上雲端」）
        pendingSync.done =
          !!s.metadata?.hasPendingWrites &&
          s.docs.some((d) => d.metadata?.hasPendingWrites && !d.id.startsWith("x~presence~"));
        updateSyncStatus();
        const changes = typeof s.docChanges === "function" ? s.docChanges() : null;
        const onlyPres =
          hasSnap.done && changes && changes.length && changes.every((ch) => ch.doc.id.startsWith("x~presence~"));
        if (hasSnap.done && changes && !changes.length) {
          if (!s.metadata?.fromCache && !got.done) {
            got.done = true;
            ready("done");
          }
          return;
        }
        if (isIncremental(hasSnap.done, s, changes)) {
          changes.forEach((ch) => {
            const d = ch.doc;
            if (d.id.startsWith(ARCH_PREFIX)) {
              if (ch.type !== "removed") unpackArch(d.data());
              return;
            }
            const parsed = parseXId(d.id);
            if (!parsed) return;
            const [c, id] = parsed;
            if (ch.type === "removed") {
              // 被打包進每月封存的舊紀錄：原本那筆刪掉了，但資料還在封存裡，不要拿掉
              const kept = archIdx.get(c + "~" + id);
              if (kept) return upsertById(store[c], { ...kept });
              removeById(store[c], id);
              if (trash[c]) removeById(trash[c], id);
              return;
            }
            const item = { id, ...d.data() };
            if (item.trashed) {
              removeById(store[c], id);
              if (trash[c]) upsertById(trash[c], item);
            } else {
              if (trash[c]) removeById(trash[c], id);
              upsertById(store[c], item);
            }
          });
        } else {
          Object.keys(store).forEach((c) => (store[c] = []));
          ["wishes", "capsules", "custom", "dates"].forEach((c) => (trash[c] = []));
          archIdx.clear();
          // 先攤開每月封存，再放一般的紀錄（同一筆兩邊都有時用一般的）
          s.docs.forEach((d) => d.id.startsWith(ARCH_PREFIX) && unpackArch(d.data()));
          s.docs.forEach((d) => {
            const parsed = parseXId(d.id);
            if (!parsed) return;
            const [c, id] = parsed,
              v = d.data();
            if (v.trashed) {
              if (trash[c]) trash[c].push({ id, ...v });
            } else if (archIdx.has(c + "~" + id)) upsertById(store[c], { id, ...v });
            else store[c].push({ id, ...v });
          });
        }
        hasSnap.done = true;
        if (!s.metadata?.fromCache) got.done = true;
        ready("done");
        // 只有「誰在線上」變了：只更新那個小標籤，不用整個畫面重畫（省電）
        if (onlyPres) safeRun(renderPresence);
        else renderAll();
      },
      () => {
        clearTimeout(timer);
        syncBroken.done = true;
        updateSyncStatus();
      },
    );
  };
  const subDiary = () => {
    if (diaryUnsub) diaryUnsub();
    hasSnap.diary = false;
    diaryUnsub = db.collection("diary").onSnapshot(
      { includeMetadataChanges: true },
      (s) => {
        syncBroken.diary = false;
        pendingSync.diary = !!s.metadata?.hasPendingWrites;
        updateSyncStatus();
        // 38：還沒傳上雲端的日記（沒網路時寫的）：卡片上標一朵小雲，傳上去就消失
        const pend = s.docs
          .filter((d) => d.metadata?.hasPendingWrites)
          .map((d) => d.id)
          .join(",");
        if (pend !== diaryPending.join(",")) {
          diaryPending = pend ? pend.split(",") : [];
          if (hasSnap.diary) renderAll();
        }
        const changes = typeof s.docChanges === "function" ? s.docChanges() : null;
        if (hasSnap.diary && changes && !changes.length) {
          if (!s.metadata?.fromCache && !got.diary) {
            got.diary = true;
            ready("diary");
          }
          return;
        }
        if (isIncremental(hasSnap.diary, s, changes)) {
          changes.forEach((ch) => {
            const d = ch.doc;
            if (ch.type === "removed") {
              removeById(entries, d.id);
              removeById(trash.diary, d.id);
              return;
            }
            const item = { id: d.id, ...d.data() };
            if (item.trashed) {
              removeById(entries, d.id);
              upsertById(trash.diary, item);
            } else {
              removeById(trash.diary, d.id);
              upsertById(entries, item);
            }
          });
        } else {
          const all = s.docs.map((d) => ({ id: d.id, ...d.data() }));
          entries = all.filter((e) => !e.trashed);
          trash.diary = all.filter((e) => e.trashed);
        }
        hasSnap.diary = true;
        if (!s.metadata?.fromCache) got.diary = true;
        ready("diary");
        renderAll();
      },
      () => {
        clearTimeout(timer);
        syncBroken.diary = true;
        updateSyncStatus();
      },
    );
  };
  resubscribeBroken = () => {
    if (syncBroken.done) {
      syncBroken.done = false;
      subDone();
    }
    if (syncBroken.diary) {
      syncBroken.diary = false;
      subDiary();
    }
    if (syncBroken.photos) {
      syncBroken.photos = false;
      subPhotos();
      subPhotoTrash();
    }
  };
  subDone();
  subPhotos();
  subPhotoTrash();
  subDiary();
})();
