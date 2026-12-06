/* ===== 資料備份、還原與空間管理 ===== */
async function exportBackup(full) {
  if (!db || !navigator.onLine) {
    toast("要連上網路才能備份");
    return;
  }
  $("bkText").disabled = $("bkFull").disabled = true;
  bkMsg("整理資料中…");
  await withBusy(async () => {
    try {
      const data = {};
      for (const c of BK_COLLS) {
        if (c === "pics" && !full) continue;
        const s = await db.collection(c).get();
        data[c] = {};
        s.docs.forEach((d) => (data[c][d.id] = d.data()));
      }
      saveFile(
        `戀愛基地備份_${key(today())}${full ? "_完整" : ""}.html`,
        backupHtml({ app: "love-base", version: 2, exportedAt: nowIso(), full, data }),
      );
      lsSet(BK_KEY, key(today()));
      try {
        await addDoc("backups", { full, by: myName(), at: nowIso() });
      } catch (e) {}
      showLastBackup(true);
      toast("備份下載好了 💾");
    } catch (e) {
      bkMsg("備份失敗，請確認網路後再試一次。");
    }
  });
  $("bkText").disabled = $("bkFull").disabled = false;
}
async function prepRestore(text) {
  $("bkConfirm").hidden = true;
  bkPending = [];
  let b;
  try {
    b = JSON.parse(backupPayload(text));
  } catch (e) {
    bkMsg("這個檔案讀不出來，請選下載的備份檔。");
    return;
  }
  if (b?.app !== "love-base" || !b.data) {
    bkMsg("這不是基地的備份檔。");
    return;
  }
  if (!db || !navigator.onLine) {
    bkMsg("要連上網路才能補回資料。");
    return;
  }
  bkMsg("比對中…");
  try {
    let trashedPhotos = new Set();
    for (const c of BK_COLLS) {
      if (!b.data[c]) continue;
      const s = await db.collection(c).get();
      if (c === "photos") trashedPhotos = new Set(s.docs.filter((d) => d.data()?.trashed).map((d) => d.id));
      const have = new Set(
        s.docs.filter((d) => !d.data()?.trashed && !(c === "pics" && trashedPhotos.has(d.id))).map((d) => d.id),
      );
      for (const [id, v] of Object.entries(b.data[c])) {
        if (v?.trashed || (c === "pics" && b.data.photos?.[id]?.trashed)) continue;
        if (!have.has(id)) bkPending.push([c, id, v]);
      }
    }
  } catch (e) {
    bkMsg("比對失敗，請確認網路後再試一次。");
    return;
  }
  if (!bkPending.length) {
    bkMsg("備份裡的資料目前都還在，不用補回。");
    return;
  }
  $("bkConfirm").textContent = `補回 ${bkPending.length} 筆資料`;
  $("bkConfirm").hidden = false;
  bkMsg(`備份日期 ${dayOf(b.exportedAt)}。只會補回目前沒有的資料，現有內容不會被改動；已經刪掉的東西也會一起回來。`);
}
async function applyRestore() {
  const list = bkPending;
  let ok = 0;
  $("bkConfirm").disabled = true;
  await withBusy(async () => {
    try {
      for (const [c, id, v] of list) {
        await db.collection(c).doc(id).set(v);
        ok++;
        bkMsg(`補回中… ${ok} / ${list.length}`);
      }
      bkMsg(`補回完成，共 ${ok} 筆。`);
      toast("資料補回來了 💾");
    } catch (e) {
      bkMsg(`補到第 ${ok} 筆時失敗了，請確認網路後再選一次備份檔。`);
    }
  });
  bkPending = [];
  $("bkConfirm").hidden = true;
  $("bkConfirm").disabled = false;
}
$("bkText").onclick = () => exportBackup(false);
$("bkFull").onclick = () => exportBackup(true);

// 一個月的照片原圖打包成 zip（不壓縮，照片本來就是 JPG／WebP），檔名例如 2026-11-03_寒冰_1.jpg
const zipMsg = (t) => ($("zipMsg").textContent = t);
function fillZipMonths() {
  const sel = $("zipMonth"),
    now = today(),
    list = [];
  for (let d = new Date(LOVE_START.getFullYear(), LOVE_START.getMonth(), 1); d <= now; d.setMonth(d.getMonth() + 1)) {
    list.push(key(d).slice(0, 7));
  }
  const keep = sel.value,
    years = [...new Set(list.map((m) => m.slice(0, 4)))].reverse();
  sel.innerHTML =
    list
      .reverse()
      .map((m) => `<option value="${m}">${+m.slice(0, 4)} 年 ${+m.slice(5)} 月</option>`)
      .join("") +
    `<optgroup label="整年">${years.map((y) => `<option value="${y}">${y} 年度回憶冊</option>`).join("")}</optgroup>`;
  if (keep && years.includes(keep)) sel.value = keep;
  if (keep && list.includes(keep)) sel.value = keep;
}
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(b) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function makeZip(files) {
  const enc = new TextEncoder(),
    parts = [],
    central = [];
  let off = 0;
  for (const f of files) {
    const name = enc.encode(f.name),
      crc = crc32(f.data),
      [y, mo, d] = f.date.split("-").map(Number),
      dosDate = ((y - 1980) << 9) | (mo << 5) | d,
      dosTime = 12 << 11;
    const head = new DataView(new ArrayBuffer(30));
    head.setUint32(0, 0x04034b50, true);
    head.setUint16(4, 20, true);
    head.setUint16(6, 0x0800, true);
    head.setUint16(10, dosTime, true);
    head.setUint16(12, dosDate, true);
    head.setUint32(14, crc, true);
    head.setUint32(18, f.data.length, true);
    head.setUint32(22, f.data.length, true);
    head.setUint16(26, name.length, true);
    parts.push(head, name, f.data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(4, 20, true);
    cen.setUint16(6, 20, true);
    cen.setUint16(8, 0x0800, true);
    cen.setUint16(12, dosTime, true);
    cen.setUint16(14, dosDate, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, f.data.length, true);
    cen.setUint32(24, f.data.length, true);
    cen.setUint16(28, name.length, true);
    cen.setUint32(42, off, true);
    central.push(cen, name);
    off += 30 + name.length + f.data.length;
  }
  const size = central.reduce((a, p) => a + p.byteLength, 0),
    end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, off, true);
  return new Blob([...parts, ...central, end], { type: "application/zip" });
}
function dataUrlBytes(url) {
  const bin = atob(url.slice(url.indexOf(",") + 1)),
    out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
$("bkBox").addEventListener("toggle", () => {
  if ($("bkBox").open) fillZipMonths();
});
$("bookGo").onclick = () => busyBtn($("bookGo"), () => openBook($("zipMonth").value));
$("bookSave").onclick = () => {
  if (!bookNow.html) return;
  saveFile(bookName(bookNow.m), bookNow.html);
  toast("回憶冊下載好了");
};
$("bookPdf").onclick = () => bookNow.html && printBook(bookNow.html);
$("zipGo").onclick = async () => {
  const m = $("zipMonth").value;
  if (!m) return;
  if (m.length === 4) return zipMsg("照片原圖一次一個月打包，請選單一月份。");
  if (!db || !navigator.onLine) {
    zipMsg("要連上網路才能下載照片。");
    return;
  }
  $("zipGo").disabled = true;
  zipMsg("找照片中…");
  await withBusy(async () => {
    try {
      const s = await db
        .collection("photos")
        .where("date", ">=", m + "-01")
        .where("date", "<=", m + "-31")
        .get();
      const list = s.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((p) => !p.trashed)
        .sort((a, b) => (a.date + (a.at || "")).localeCompare(b.date + (b.at || "")));
      if (!list.length) {
        zipMsg("這個月還沒有照片。");
      } else {
        const files = [],
          seq = {};
        let miss = 0;
        let origN = 0;
        for (const p of list) {
          const o = await origFetch(p);
          if (o) {
            const k = p.date + "_" + (p.by || "照片");
            seq[k] = (seq[k] || 0) + 1;
            files.push({
              name: `${k}_${seq[k]}.${o.ext}`,
              date: p.date,
              data: o.bytes || new Uint8Array(await o.blob.arrayBuffer()),
            });
            origN++;
            zipMsg(`打包中… ${files.length} / ${list.length}（原圖 ${origN} 張）`);
            continue;
          }
          let img = picCache.get(p.id);
          if (!img) {
            const doc = await db.collection("pics").doc(p.id).get();
            img = doc.exists ? doc.data()?.img : "";
          }
          img = img || p.th;
          if (!img) {
            miss++;
            continue;
          }
          const k = p.date + "_" + (p.by || "照片");
          seq[k] = (seq[k] || 0) + 1;
          const ext = imgExt(img.slice(0, 30));
          files.push({ name: `${k}_${seq[k]}.${ext}`, date: p.date, data: dataUrlBytes(img) });
          zipMsg(`打包中… ${files.length} / ${list.length}`);
        }
        const blob = makeZip(files);
        downloadBlob(`戀愛基地照片_${m}.zip`, blob);
        zipMsg(
          `下載好了：${files.length} 張，約 ${(blob.size / 1048576).toFixed(1)} MB` +
            (!origUrl() || !origN
              ? "。"
              : origN === files.length
                ? "，全部都是原圖。"
                : `，其中 ${origN} 張是原圖（其他是還沒設定原圖前傳的，只有壓小的版本）。`) +
            (miss ? `有 ${miss} 張讀不到原圖。` : "") +
            "解壓縮後就是一張張的照片，可以直接傳到 Google 相簿或雲端。",
        );
        toast("照片打包好了 📦");
      }
    } catch (e) {
      zipMsg("下載失敗，請確認網路後再試一次。");
    }
  });
  $("zipGo").disabled = false;
};
$("bkPick").onclick = () => {
  $("bkFile").value = "";
  $("bkFile").click();
};
$("bkFile").addEventListener("change", async () => {
  const f = $("bkFile").files[0];
  if (f) prepRestore(await f.text());
});
$("bkConfirm").onclick = applyRestore;

// 垃圾桶
const trashExpired = (x) => Date.now() - new Date(x.trashed.at).getTime() >= TRASH_DAYS * 864e5;
const trashDaysLeft = (x) =>
  Math.max(1, Math.ceil((new Date(x.trashed.at).getTime() + TRASH_DAYS * 864e5 - Date.now()) / 864e5));
function trashLabel(c, x) {
  if (c === "diary")
    return `${ico("notebook")}${esc(x.date)} 的日記：${esc(String(x.mood || x.say || x.funny || x.food || x.s1 || x.s2 || "").slice(0, 40))}`;
  if (c === "photos")
    return `<img src="${esc(x.th)}" alt="" loading="lazy" decoding="async">${esc(x.date)} ${esc(x.by)} 的照片${x.replaced ? "（被換掉的）" : ""}`;
  if (c === "wishes") return `${ico("bulb")}${esc(x.text)}`;
  if (c === "dates") return `${ico("calendar")}${esc(x.date)} 的約會${x.title ? "：" + esc(x.title) : ""}`;
  if (c === "capsules")
    return x.openDate > key(today())
      ? `${ico("lock")}封存中的膠囊（${esc(x.openDate)} 打開）`
      : `${ico("hourglass")}${esc(x.text)}`;
  return x.kind === "q" ? `${ico("message")}${esc(x.text)}` : `${ico("pin")}${esc(x.name)}：${esc(x.text)}`;
}
function renderTrash() {
  const box = $("trashList"),
    items = Object.entries(trash)
      .flatMap(([c, l]) => l.map((x) => [c, x]))
      .sort((a, b) => String(b[1].trashed.at).localeCompare(String(a[1].trashed.at)));
  $("trashN").textContent = `${items.length} 項`;
  box.innerHTML = items.length
    ? items
        .map(
          ([c, x]) =>
            `<div class="citem"><span>${trashLabel(c, x)}<small>${esc(x.trashed.by || "有人")} 刪的 · 還剩 ${trashDaysLeft(x)}` +
            ` 天</small></span><div class="trash-acts"><button class="btn ghost" type="button" data-restore="${c}` +
            `" data-id="${esc(x.id)}">復原</button><button class="btn ghost" type="button" data-purge="${c}` +
            `" data-id="${esc(x.id)}">永久刪除</button></div></div>`,
        )
        .join("")
    : '<div class="empty">垃圾桶是空的。</div>';
  box
    .querySelectorAll("[data-restore]")
    .forEach((b) => (b.onclick = () => restoreItem(b.dataset.restore, b.dataset.id)));
  box.querySelectorAll("[data-purge]").forEach((b) => {
    b.onclick = () => {
      if (confirmTap(b, "無法復原，再按一次", "永久刪除")) purgeItem(b.dataset.purge, b.dataset.id);
    };
  });
}
// 把某張照片（含原圖）複製到垃圾桶裡的新位置，原本的位置就可以放新照片
async function archivePhoto(id) {
  if (!db) return;
  const ps = await db.collection("photos").doc(id).get();
  if (!ps.exists) return;
  const meta = ps.data() || {},
    pc = await db.collection("pics").doc(id).get();
  const nid = id + "~" + Date.now().toString(36);
  if (pc.exists) await db.collection("pics").doc(nid).set(pc.data());
  const { trashed, replaced, ...rest } = meta;
  const doc = { ...rest, trashed: trashed || trashMark(), replaced: id };
  await db.collection("photos").doc(nid).set(doc);
  trash.photos = trash.photos.filter((x) => x.id !== id).concat([{ id: nid, ...doc }]);
}
// 復原被換掉的照片：跟現在那張交換，現在那張進垃圾桶
async function restoreReplaced(item) {
  const orig = item.replaced,
    { id, trashed, replaced, ...data } = item;
  const pc = await db.collection("pics").doc(id).get();
  await archivePhoto(orig);
  if (pc.exists) {
    await db.collection("pics").doc(orig).set(pc.data());
    if (pc.data()?.img) {
      picCache.set(orig, pc.data().img);
      phSharp.set(orig, pc.data().img);
    } else dropPicCache(orig);
  } else dropPicCache(orig);
  dropPicCache(id);
  await db.collection("photos").doc(orig).set(data);
  await db.collection("photos").doc(id).delete();
  await db
    .collection("pics")
    .doc(id)
    .delete()
    .catch(() => {});
  trash.photos = trash.photos.filter((x) => x.id !== id);
  photos = photos.filter((p) => p.id !== orig).concat([{ id: orig, ...data }]);
  calPhotos = calPhotos.filter((p) => p.id !== orig).concat([{ id: orig, ...data }]);
}
function trashRef(c, id) {
  return c === "diary" || c === "photos" ? db.collection(c).doc(id) : xRef(c, id);
}
async function restoreItem(c, id) {
  const item = trash[c].find((x) => x.id === id);
  if (!item) return;
  if (c === "photos" && item.replaced && db) {
    try {
      await restoreReplaced(item);
      renderAll();
      toast("換回這張了 ♻️ 原本那張放進垃圾桶");
    } catch (e) {
      toast("復原失敗，請再試一次");
    }
    return;
  }
  const { id: _id, trashed, replaced: _r, ...data } = item;
  const list = c === "diary" ? entries : c === "photos" ? photos : store[c];
  trash[c] = trash[c].filter((x) => x.id !== id);
  list.push({ id, ...data });
  renderAll();
  try {
    db ? await commit(trashRef(c, id).set(data)) : saveLocal();
    if (c === "photos") calLoaded.delete(String(data.date).slice(0, 7));
    renderAll();
    toast("復原了 ♻️");
  } catch (e) {
    const i = list.findIndex((x) => x.id === id);
    if (i >= 0) list.splice(i, 1);
    trash[c].push(item);
    renderAll();
    toast("復原失敗，請再試一次");
  }
}
async function hardDelete(c, id) {
  if (!db) return;
  await trashRef(c, id).delete();
  if (c === "photos") await db.collection("pics").doc(id).delete();
  if (c === "diary") {
    store.replies
      .filter((r) => r.entry === id)
      .forEach((r) =>
        xRef("replies", r.id)
          .delete()
          .catch(() => {}),
      );
    db.collection("photos")
      .doc("d_" + id)
      .delete()
      .catch(() => {});
    db.collection("pics")
      .doc("d_" + id)
      .delete()
      .catch(() => {});
    db.collection("photos")
      .where("entry", "==", id)
      .get()
      .then((s) =>
        s.docs.forEach((d) => {
          d.ref.delete().catch(() => {});
          db.collection("pics")
            .doc(d.id)
            .delete()
            .catch(() => {});
        }),
      )
      .catch(() => {});
  }
}
async function purgeItem(c, id) {
  const old = trash[c];
  trash[c] = old.filter((x) => x.id !== id);
  renderTrash();
  try {
    await hardDelete(c, id);
    if (!db) saveLocal();
    toast("永久刪除了");
  } catch (e) {
    trash[c] = old;
    renderTrash();
    toast("刪除失敗");
  }
}
const purging = new Set();
function purgeExpired() {
  for (const c of Object.keys(trash))
    for (const x of trash[c]) {
      if (!trashExpired(x) || purging.has(c + x.id)) continue;
      purging.add(c + x.id);
      hardDelete(c, x.id).catch(() => purging.delete(c + x.id));
      if (!db) {
        trash[c] = trash[c].filter((y) => y.id !== x.id);
        saveLocal();
      }
    }
}
let photoTrashUnsub = null;
function subPhotoTrash() {
  if (!db) return;
  if (photoTrashUnsub) photoTrashUnsub();
  photoTrashUnsub = db
    .collection("photos")
    .where("trashed.at", ">", "")
    .onSnapshot(
      (s) => {
        trash.photos = s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => p.trashed);
        if (trash.photos.length) {
          const trashedIds = new Set(trash.photos.map((p) => p.id));
          calPhotos = calPhotos.filter((p) => !trashedIds.has(p.id));
          trashedIds.forEach(dropPicCache);
        }
        renderAll();
        purgeExpired();
      },
      () => {},
    );
}

// 側邊選單（電腦版），手機用底部分頁
const SIDE_KEY = "love-base-side";
function setSide(v, save) {
  document.documentElement.dataset.side = v;
  const open = v === "open",
    b = $("sideToggle");
  b.textContent = open ? "«" : "»";
  b.setAttribute("aria-expanded", open);
  b.setAttribute("aria-label", open ? "縮小選單" : "展開選單");
  if (save) lsSet(SIDE_KEY, v);
}
setSide(document.documentElement.dataset.side === "mini" ? "mini" : "open");
$("sideToggle").onclick = () => setSide(document.documentElement.dataset.side === "open" ? "mini" : "open", true);

// 日記草稿：只存在這台裝置，寫進日記後清掉；編輯舊日記時不動草稿
const DRAFT_KEY = "love-base-draft",
  SAVING_KEY = "love-base-diary-saving";
function saveDraft() {
  if (editId) return;
  const d = { date: $("dDate").value, happy };
  for (const [el, f] of Object.entries(FIELDS)) d[f] = $(el).value;
  const has = d.happy || Object.values(FIELDS).some((f) => d[f].trim());
  if (has) {
    lsSet(DRAFT_KEY, JSON.stringify(d));
    $("dDraftClear").hidden = false;
    if (!$("dMsg").textContent || $("dMsg").textContent === "已自動留著草稿") $("dMsg").textContent = "已自動留著草稿";
  } else {
    lsDel(DRAFT_KEY);
    $("dDraftClear").hidden = true;
    if ($("dMsg").textContent === "已自動留著草稿") $("dMsg").textContent = "";
  }
}
function clearDraft() {
  lsDel(DRAFT_KEY);
  $("dDraftClear").hidden = true;
}
function restoreDraft() {
  const d = lsJson(DRAFT_KEY);
  if (!d) return;
  $("dDate").value = d.date || key(today());
  for (const [el, f] of Object.entries(FIELDS)) $(el).value = d[f] || "";
  syncMoodChips();
  $("dFunny").closest("label").hidden = !d.funny;
  $("dS1").closest(".summary").hidden = !(d.s1 || d.s2);
  happy = Number(d.happy) || 0;
  renderHearts();
  growAll();
  syncDiaryMore();
  syncYestBtn();
  const dt = fromKey($("dDate").value);
  $("dMsg").textContent = `已恢復 ${dt.getMonth() + 1}/${dt.getDate()} 沒寫完的草稿`;
  $("dDraftClear").hidden = false;
}
function recoverUnsavedDiary() {
  const raw = lsGet(SAVING_KEY);
  if (!raw) return;
  let d;
  try {
    d = JSON.parse(raw);
  } catch (e) {
    lsDel(SAVING_KEY);
    return;
  }
  const saved =
    entries.some((x) => x.at === d.at && x.by === d.by) || trash.diary.some((x) => x.at === d.at && x.by === d.by);
  lsDel(SAVING_KEY);
  if (saved) return;
  if (!lsGet(DRAFT_KEY)) lsSet(DRAFT_KEY, raw);
  diaryFormOpen = true;
  restoreDraft();
  renderAll();
  toast("上次有一篇日記沒存上，已放回表單 📝", 5000);
}
$("diaryForm").addEventListener("input", saveDraft);
$("dDraftClear").onclick = () => {
  if (!confirmTap($("dDraftClear"), "再按一次", "清除草稿")) return;
  clearDraft();
  resetDiaryFields();
  $("dMsg").textContent = "";
};

// 你不在時：比對這台裝置上次按「知道了」的時間
const SEEN_KEY = "love-base-seen";
let seenMs = 0;
function initSeen() {
  let v = lsGet(SEEN_KEY);
  if (!v) {
    v = nowIso();
    lsSet(SEEN_KEY, v);
  }
  seenMs = new Date(v).getTime();
}
// 主畫面 App 圖示的數字紅點（Android Chrome、加到主畫面的 iPhone 都支援）
function setBadge(n) {
  try {
    if (!("setAppBadge" in navigator)) return;
    (n > 0 ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
  } catch (e) {}
}
function renderAway() {
  const card = $("awayCard");
  if (!db || !seenMs) {
    card.hidden = true;
    setBadge(0);
    syncNotices();
    return;
  }
  const me = myName(),
    tk = key(today()),
    fresh = (x) => x.by && x.by !== me && x.at && new Date(x.at).getTime() > seenMs,
    freshEntries = entries.filter(fresh),
    entryDate = freshEntries
      .map((e) => e.date)
      .filter(Boolean)
      .sort()
      .pop(),
    entryTarget = !entryDate || entryDate === tk ? "diary" : "calendar",
    freshReplies = store.replies.filter(fresh).filter((r) => entries.find((e) => e.id === r.entry)?.by === me),
    replyDate = freshReplies
      .map((r) => entries.find((e) => e.id === r.entry)?.date)
      .filter(Boolean)
      .sort()
      .pop(),
    replyTarget = !replyDate || replyDate === tk ? "diary" : "calendar",
    myPh = new Set(
      calAllPhotos()
        .filter((p) => p.by === me)
        .map((p) => p.id),
    ),
    freshPhReplies = store.replies.filter(fresh).filter((r) => myPh.has(r.entry)),
    freshMiss = store.hugs.filter(fresh),
    missN = freshMiss.reduce((n, h) => n + (h.n || 1), 0),
    missSup = freshMiss.some((h) => h.sup);
  const groups = [
    [freshEntries, (n) => `💌 寫了 ${n} 篇日記`, entryTarget, entryTarget === "calendar" ? entryDate : ""],
    [photos.filter(fresh), (n) => `📷 傳了 ${n} 張照片`, "photos"],
    [store.answers.filter(fresh), (n) => `🎲 回答了 ${n} 題抽題`, "draw"],
    [store.wishes.filter(fresh), (n) => `🌠 記了 ${n} 件想一起做的事`, "wishes"],
    [store.capsules.filter(fresh), (n) => `⏳ 封存了 ${n} 顆膠囊`, "capsule"],
    [freshReplies, (n) => `💬 回應了你的日記（${n}）`, replyTarget, replyTarget === "calendar" ? replyDate : ""],
    [store.reviews.filter(fresh), () => "📝 寫了這週回顧", dow(today()) === 6 ? "todayBox" : "reviewBox"],
    [freshPhReplies, (n) => `💬 回應了你的照片（${n}）`, "photos"],
    [freshMiss, () => `💗 想了你 ${missN} 次${missSup ? "，還超級想你" : ""}`, "hugCard"],
    [
      store.hugs.filter((h) => h.by === me && h.backBy && new Date(h.backAt).getTime() > seenMs),
      () => "💞 抱了你",
      "hugCard",
    ],
  ].filter(
    (g) =>
      g[0].length &&
      !layout.hidden.includes(
        g[2] === "diary"
          ? "quests"
          : ["reviewBox", "todayBox"].includes(g[2])
            ? "calendar"
            : g[2] === "capsule"
              ? "memories"
              : g[2] === "diaryMore"
                ? "calendar"
                : g[2],
      ),
  );
  setBadge(groups.reduce((n, g) => n + g[0].length, 0));
  if (!groups.length) {
    card.hidden = true;
    syncNotices();
    return;
  }
  const name = groups[0][0][0].by === me ? groups[0][0][0].backBy : groups[0][0][0].by;
  card.innerHTML =
    `<div class="row between"><h3>你不在時，${esc(name)}…</h3>` +
    `<button class="btn ghost" type="button" id="awayOk">知道了</button></div>` +
    `<div class="away-list">${groups.map((g) => `<a href="#${g[2]}"${g[3] ? ` data-awayday="${esc(g[3])}"` : ""}>${leadIco(g[1](g[0].length))}</a>`).join("")}</div>`;
  card.hidden = false;
  syncNotices();
  card.querySelectorAll("[data-awayday]").forEach(
    (a) =>
      (a.onclick = () => {
        const d = a.dataset.awayday;
        calMonth = d.slice(0, 7);
        calDay = d;
      }),
  );
  $("awayOk").onclick = () => {
    const v = nowIso();
    seenMs = new Date(v).getTime();
    lsSet(SEEN_KEY, v);
    renderAway();
  };
}

// 想你／抱抱（資料還是叫 hugs）
function renderHug() {
  const me = myName(),
    t = (x) => {
      const d = new Date(x);
      return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
  $("hugCard").hidden = !db;
  const incoming = store.hugs.filter((h) => h.by && h.by !== me && !h.backAt).sort(byAt);
  const mine = store.hugs.find((h) => h.by === me && !h.backAt);
  const back = store.hugs.filter((h) => h.by === me && h.backAt && !h.ack).sort(byAt);
  // 26：對方抱回來了 → 每個抱抱只下一次愛心雨
  if (dataReady && back.length) {
    const seen = new Set((lsGet("love-base-hug-rain") || "").split(",").filter(Boolean)),
      fresh = back.filter((h) => !seen.has(h.id));
    if (fresh.length) {
      fresh.forEach((h) => seen.add(h.id));
      lsSet("love-base-hug-rain", [...seen].slice(-40).join(","));
      whenFree(() => heartRain());
    }
  }
  missFloat(incoming);
  // 右下角愛心上的小數字：已經說了幾次想你、對方還沒抱回來
  $("missN").hidden = !mine;
  $("missN").textContent = mine ? ((mine.n || 1) > 1 ? mine.n : "") : "";
  $("missBtn").classList.toggle("waiting", !!mine && !incoming.length);
  // 對方在想你：愛心變藍、輕輕跳，點了就是抱回去
  $("missBtn").classList.toggle("incoming", incoming.length > 0);
  $("missBtn").setAttribute(
    "aria-label",
    incoming.length ? `抱回去（${nameOf(incoming[0].by)}在想你）` : "想你（按住可以多寫一句）",
  );
  $("missBtn").hidden = !db;
  $("hugState").innerHTML = [
    ...incoming.map(
      (h) =>
        `<div class="hug-msg${h.sup ? " super" : ""}"><div><b>${ico("heart")}${esc(h.by)} ${h.sup ? "超級想你" : "在想你"}${(h.n || 1) > 1 ? ` ×${h.n}` : ""}</b>${h.text ? `<p>${esc(h.text)}</p>` : ""}<small>${t(h.at)}` +
        `</small></div><button class="btn" type="button" data-hugback="${esc(h.id)}">${ico("heart")}抱回去</button></div>`,
    ),
    ...back.map(
      (h) =>
        `<div class="hug-msg"><div><b>${ico("heart")}${esc(h.backBy)} 抱你了！</b><small>${t(h.backAt)}</small></div>` +
        `<button class="btn ghost" type="button" data-hugack="${esc(h.id)}">收到</button></div>`,
    ),
    ...(mine
      ? [
          `<div class="hug-msg"><div><b>${ico("heart")}你說了想${esc(nameOf(NAMES.find((x) => x !== me) || "對方"))}${(mine.n || 1) > 1 ? ` ×${mine.n}` : ""}，等抱回來…</b>${mine.text ? `<p>${esc(mine.text)}</p>` : ""}</div>` +
            `<button class="btn ghost" type="button" data-hugcancel="${esc(mine.id)}">收回</button></div>`,
        ]
      : []),
  ].join("");
  const busy = incoming.length || back.length || !!mine;
  $("hugState").hidden = !busy;
  $("hugCard").classList.toggle("mini", !busy);
  if (!$("hugPop").hidden) renderHugPop();
  // 這個月想了幾次、抱了幾次：放在「回顧」頁的月度回顧（想你、抱抱兩格），今天頁不放
  $("hugState")
    .querySelectorAll("[data-hugback]")
    .forEach((b) => (b.onclick = () => hugBack(b.dataset.hugback, b)));
  $("hugState")
    .querySelectorAll("[data-hugack]")
    .forEach((b) => (b.onclick = () => updDoc("hugs", b.dataset.hugack, { ack: true })));
  $("hugState")
    .querySelectorAll("[data-hugcancel]")
    .forEach(
      (b) =>
        (b.onclick = async () => {
          const id = b.dataset.hugcancel,
            item = store.hugs.find((h) => h.id === id);
          if (!item) return;
          store.hugs = store.hugs.filter((h) => h.id !== id);
          renderAll();
          try {
            await commit(xRef("hugs", id).delete());
          } catch (e) {
            if (!store.hugs.some((h) => h.id === id)) store.hugs.push(item);
            renderAll();
            toast(NOSAVE);
          }
        }),
    );
}
function hugBack(id, el) {
  const me = myName();
  popFloat(el, "💞");
  updDoc("hugs", id, { backBy: me, backAt: nowIso() });
  toast("抱回去了 💞");
  notifyPartner("💞 收到抱抱", `${me}抱了你一下！`, "#hugCard", "hug-back");
}
// 36：首頁「想你」按一下馬上送出（不用打字）；已經說過、對方還沒抱回來，再按就是「又想了一次」（×2、×3…）
// 按住 0.5 秒＝打開卡片多寫一句
let missAt = 0;
async function sendMiss(btn) {
  // 42：對方在想你、你還沒抱回去：按右下角的愛心就是直接抱回去（最早的那一筆）
  const inc = store.hugs.filter((h) => h.by && h.by !== myName() && !h.backAt).sort(byAt)[0];
  if (inc) {
    btn.classList.remove("beat");
    void btn.offsetWidth;
    btn.classList.add("beat");
    return hugBack(inc.id, btn);
  }
  const me = myName(),
    other = nameOf(NAMES.find((n) => n !== me) || "對方"),
    mine = store.hugs.find((h) => h.by === me && !h.backAt);
  if (Date.now() - missAt < 1500) return popFloat(btn, "💗");
  missAt = Date.now();
  popFloat(btn, "💗");
  btn.classList.remove("beat");
  void btn.offsetWidth;
  btn.classList.add("beat");
  missFly();
  try {
    if (mine) {
      const n = (mine.n || 1) + 1,
        tk = key(today()),
        days = { ...(mine.days || { [dayOf(mine.at)]: mine.n || 1 }) };
      days[tk] = (days[tk] || 0) + 1;
      await updDoc("hugs", mine.id, { n, at: nowIso(), days });
      toast(`又想了${other}一次 💗（${n} 次）`);
      notifyPartner("💗 想你", `${me}又在想你了（${n} 次）`, "#hugCard", "hug-ask");
    } else {
      await addDoc("hugs", { text: "", by: me, at: nowIso(), days: { [key(today())]: 1 } });
      toast(`${other}收到你的想念了 💗`);
      notifyPartner("💗 想你", `${me}在想你`, "#hugCard", "hug-ask");
    }
  } catch (e) {
    toast(NOSAVE);
  }
}
(() => {
  const b = $("missBtn");
  let t = 0,
    long = false;
  const clear = () => clearTimeout(t);
  b.addEventListener("pointerdown", () => {
    long = false;
    clear();
    t = setTimeout(() => {
      long = true;
      haptic(30);
      renderHugPop();
      openPop("hugPop");
    }, 520);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((e) => b.addEventListener(e, clear));
  b.addEventListener("contextmenu", (e) => e.preventDefault());
  // 6：0.9 秒內連按 3 下＝超級想你（第一下已經送了想你，第三下再升級）
  let taps = [];
  b.onclick = () => {
    if (long) return;
    const now = Date.now();
    taps = taps.filter((t) => now - t < 900).concat(now);
    if (taps.length >= 3) {
      taps = [];
      return sendSuper(b);
    }
    sendMiss(b);
  };
})();
async function sendSuper(btn) {
  const me = myName(),
    other = nameOf(NAMES.find((n) => n !== me) || "對方");
  if (store.hugs.some((h) => h.by && h.by !== me && !h.backAt)) return;
  let mine = store.hugs.find((h) => h.by === me && !h.backAt);
  // 第一下送出的想你可能還在路上：等一下下
  for (let i = 0; !mine && i < 10; i++) {
    await new Promise((r) => setTimeout(r, 150));
    mine = store.hugs.find((h) => h.by === me && !h.backAt);
  }
  if (!mine) return;
  heartRain(46, true);
  haptic(60);
  try {
    await updDoc("hugs", mine.id, { sup: (mine.sup || 0) + 1, at: nowIso() });
    toast(`送出超級想你給${other} 💖`);
    notifyPartner("💖 超級想你", `${me}超級超級想你！`, "#hugCard", "hug-ask");
  } catch (e) {
    toast(NOSAVE);
  }
}
// 43：每一天誰想了誰幾次（hugs 的 days：{日期: 次數}；以前的資料沒有 days，就算在最後那天）
function missDays() {
  const m = new Map();
  store.hugs.forEach((h) => {
    if (!h.by) return;
    const days = h.days || { [dayOf(h.at)]: h.n || 1 };
    Object.entries(days).forEach(([d, c]) => {
      if (!m.has(d)) m.set(d, {});
      const o = m.get(d);
      o[h.by] = (o[h.by] || 0) + (+c || 0);
    });
  });
  return m;
}
function missCount(from, to) {
  const out = {};
  for (const [d, o] of missDays())
    if (d >= from && d <= to) for (const [n, c] of Object.entries(o)) out[n] = (out[n] || 0) + c;
  return out;
}
// 收到對方的「想你」：打開網站時畫面飄一陣小愛心（每一次只飄一次）
function missFloat(incoming) {
  if (!dataReady || !incoming.length) return;
  const sig = incoming.map((h) => h.id + ":" + (h.n || 1) + ":" + (h.sup || 0)).join(","),
    seen = lsGet("love-base-miss-seen") || "";
  if (seen === sig) return;
  // 超級想你（sup 變多了）：滿版的大愛心雨；一般的想你：小小一陣
  const supOf = (str) =>
      Object.fromEntries(
        str
          .split(",")
          .filter(Boolean)
          .map((x) => [x.split(":")[0], +x.split(":")[2] || 0]),
      ),
    before = supOf(seen),
    isSuper = incoming.some((h) => (h.sup || 0) > (before[h.id] || 0));
  lsSet("love-base-miss-seen", sig);
  whenFree(() => (isSuper ? heartRain(60, true) : heartRain(12)));
}
bindForm(
  "hugForm",
  "hugSave",
  () => ({ c: "hugs", doc: { text: $("hugText").value.trim(), by: myName(), at: nowIso() } }),
  () => {
    const txt = $("hugText").value.trim();
    $("hugText").value = "";
    closePop("hugPop");
    popFloat($("missBtn"), "💗");
    renderHug();
    saveToast("送出去了 💗");
    notifyPartner("💗 想你", `${myName()}在想你${txt ? `：「${txt}」` : ""}`, "#hugCard", "hug-ask");
  },
);

// 今天還差什麼
// 現在是早上（5～11 點）、白天（11～18 點）還是晚上（18 點～隔天 5 點）
function todSlot() {
  const h = new Date().getHours();
  return h >= 5 && h < 11 ? "morning" : h >= 11 && h < 18 ? "day" : "eve";
}
function renderTodo() {
  const t = today(),
    tk = key(t),
    me = myName(),
    items = [];
  if (store.hugs.some((h) => h.by && h.by !== me && !h.backAt)) items.push([false, "🤗 抱抱對方", "hugCard"]);
  if (dow(t) === 6) items.push([store.reviews.some((r) => r.date === tk && r.by === me), "📝 寫這週回顧", "todayBox"]);
  if (db) items.push([!!myPhoto(tk), "📷 上傳我的照片", "diary"]);
  // 12/1～12/24：寫日記就幫聖誕樹掛一顆裝飾（樹在這張卡片最下面）
  if (t.getMonth() === 11 && t.getDate() <= 24)
    items.push([entries.some((e) => e.by === me && e.date === tk), "🎄 寫日記，幫聖誕樹掛裝飾", "diary"]);
  const r = shownRound(),
    ans = r ? pairOf(r.id) : [],
    answered = ans.some((a) => a.by === me),
    over = !!r && ans.length >= need();
  if (r && !over) items.push(answered ? [true, "🎲 已回答抽題，等對方揭曉", "draw"] : [false, "🎲 回答抽題", "draw"]);
  else if (over && roundDay(r) === tk) items.push([true, "🎲 今天的抽題過關了", "draw"]);
  else if (myTurn()) items.push([false, "🎲 今天輪到你抽題", "draw"]);
  for (let i = items.length - 1; i >= 0; i--)
    if (
      layout.hidden.includes(items[i][2] === "diary" ? "quests" : items[i][2] === "todayBox" ? "calendar" : items[i][2])
    )
      items.splice(i, 1);
  // 依現在的時間排：早上先抱抱、白天先傳照片、晚上先寫日記；還沒做的排前面、做完的沉到下面
  const slot = todSlot(),
    PRI = {
      morning: ["hugCard", "draw", "diary-photo", "diary", "todayBox"],
      day: ["diary-photo", "draw", "hugCard", "diary", "todayBox"],
      eve: ["diary", "todayBox", "diary-photo", "draw", "hugCard"],
    }[slot],
    kindOf = (it) => (it[1].includes("照片") ? "diary-photo" : it[2]),
    rank = (it) => (it[0] ? 100 : 0) + Math.max(0, PRI.indexOf(kindOf(it)));
  items.sort((a, b) => rank(a) - rank(b));
  const n = items.filter((x) => x[0]).length,
    all = n === items.length;
  // 晚上了今天的事還沒做完：整張「今天還差什麼」搬到今天頁最上面
  $("today").classList.toggle("todo-first", slot === "eve" && items.length > 0 && !all);
  $("todoCard").innerHTML =
    `<div class="row between"><h3>${all ? `今天都完成了${ico("sparkles")}` : "今天還差什麼"}</h3><span class="num">${n} / ${items.length}</span>` +
    `</div>${items.map(([ok, label, id]) => `<a class="todo-i ${ok ? "ok" : ""}" href="#${id}"><span class="tick" aria-hidden="true">${ico("check")}</span>${leadIco(label)}${ok ? '<span class="sr-only">（已完成）</span>' : ""}</a>`).join("")}`;
}
const NOTICE_IDS = [
  "newNudge",
  "remindNudge",
  "planNudge",
  "iosNudge",
  "pushNudge",
  "capNudge",
  "bkNudge",
  "picNudge",
  "awayCard",
];
let noticesExpanded = false;
function syncNotices() {
  const vis = [];
  for (const id of NOTICE_IDS) {
    const el = $(id);
    el.classList.remove("folded");
    if (!el.hidden) vis.push(el);
  }
  $("notices").hidden = !vis.length;
  const more = $("noticesMore");
  if (vis.length <= 2) {
    noticesExpanded = false;
    more.hidden = true;
    return;
  }
  if (!noticesExpanded) vis.slice(2).forEach((el) => el.classList.add("folded"));
  more.hidden = false;
  more.setAttribute("aria-expanded", String(noticesExpanded));
  more.innerHTML = noticesExpanded ? "收起提醒" + ico("chevU") : `還有 ${vis.length - 2} 則提醒${ico("chevD")}`; // esc-ok: 只有數字和圖示
}
$("noticesMore").onclick = () => {
  noticesExpanded = !noticesExpanded;
  syncNotices();
};
// 對方今天有新東西（日記、照片）而我還沒看過：今天頁最上面提醒，點了直接去看
const NEW_SEEN_KEY = "love-base-new-seen";
function partnerNew() {
  const k = key(today()),
    me = myName(),
    d = lsJson(NEW_SEEN_KEY),
    seenD = d && d.date === k && Array.isArray(d.ids) ? d.ids : [],
    seenP = phSeen(k),
    diary = entries.filter((x) => x.date === k && x.by && x.by !== me && !seenD.includes(x.id)),
    pics = photosOn(k).filter((p) => p.by !== me && !seenP.includes(p.id));
  return { k, diary, pics };
}
function markPartnerSeen(what = "all") {
  const { k, diary, pics } = partnerNew();
  if (what !== "pics" && diary.length) {
    const d = lsJson(NEW_SEEN_KEY),
      old = d && d.date === k && Array.isArray(d.ids) ? d.ids : [];
    lsSet(NEW_SEEN_KEY, JSON.stringify({ date: k, ids: [...old, ...diary.map((x) => x.id)] }));
  }
  if (what !== "diary" && pics.length)
    lsSet(PH_SEEN_KEY, JSON.stringify({ date: k, ids: [...phSeen(k), ...pics.map((p) => p.id)] }));
}
function renderNewNudge() {
  const { diary, pics } = partnerNew(),
    who = nameOf(NAMES.find((n) => n !== myName()) || "對方"),
    parts = [diary.length ? "寫了日記" : "", pics.length ? `傳了 ${pics.length} 張照片` : ""].filter(Boolean),
    show = !!(db && dataReady && parts.length);
  setNudge(
    "newNudge",
    show,
    `💕 ${esc(who)}今天${parts.join("、")}`,
    "quests",
    "去看看",
    "等等再看",
    () => {
      markPartnerSeen();
      renderNewNudge();
    },
    () => {
      // 去看照片時先切到對方那邊
      if (pics.length) phWho = "other";
    },
  );
}
function renderToday() {
  renderNewNudge();
  renderRemind();
  renderPlanNudge();
  renderIosNudge();
  renderCapNudge();
  renderBackupNudge();
  renderPushNudge();
  autoLinkPush();
  renderPicNudge();
  renderGiftNudge();
  renderOrigState();
  renderAway();
  renderHug();
  renderTodo();
  renderTodayFlashback();
  syncNotices();
}
