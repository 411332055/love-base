// Google 雲端每月自動備份程式碼（貼到個人 Google Apps Script 使用）
// 複製 Apps Script 程式的人＝負責自動備份的人：每月自動備份沒跑時，推播只發給他（記在 x~prefs~名字 的 bk）
function markBkOwner() {
  const me = myName();
  if (!db || !me) return;
  commit(xRef("prefs", me).set({ bk: true, by: me, at: nowIso() }, { merge: true })).catch(() => {});
}
// 貼到 Apps Script 的完整程式：下面的程式＋回憶冊版面（book.js 的 memoryBook，跟網站下載的備份同一套）
const gasCode = (code) =>
  GAS_BACKUP_CODE.replace("__ROOM_CODE__", code || "把這裡換成你們的基地暗號") +
  "\n// ===== 回憶冊版面（跟網站同一套，自動產生）=====\n" +
  String(memoryBook) +
  "\n";
const GAS_BACKUP_CODE = `// 我們的戀愛遊戲基地 — Google 雲端小幫手（每月自動備份＋存照片原圖）
// 1. 確認下方 ROOM_CODE 是你們的基地暗號（請勿分享此專案給別人）
// 2. 每月自動備份：在上方函式選單選擇「setupMonthlyTrigger」並按「執行」授權（每月 1 號：完整備份只留最新兩份，另外做上個月的回憶冊）
// 3. 存照片原圖：右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」，
//    執行身分選「我」、誰可以存取選「所有人」→ 部署，把網址貼回網站的「設定 → 照片原圖」
const ROOM_CODE = "__ROOM_CODE__";
const ORIG_FOLDER = "戀愛基地原圖";
const FOLDER_NAME = "戀愛基地備份";
const BOOK_FOLDER = "每月回憶冊";
const NAMES = ["寒冰", "夏夏"];
const LOVE_START = "2026-11-04";
const WARN_MB = 700;
const PROJECT_ID = "love-base-eec24";

function setupMonthlyTrigger() {
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (t.getHandlerFunction() === "runMonthlyBackup") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("runMonthlyBackup").timeBased().onMonthDay(1).atHour(3).create();
  runMonthlyBackup();
}

function fromFsVal(v) {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("booleanValue" in v) return Boolean(v.booleanValue);
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromFsVal);
  if ("mapValue" in v) return fromFsFields(v.mapValue.fields || {});
  return null;
}

function fromFsFields(f) {
  const o = {};
  Object.keys(f || {}).forEach((k) => (o[k] = fromFsVal(f[k])));
  return o;
}

function fetchColl(base, coll) {
  const out = {};
  const size = coll === "pics" ? 40 : 200;
  let token = "";
  do {
    const url = base + "/" + coll + "?pageSize=" + size + (token ? "&pageToken=" + encodeURIComponent(token) : "");
    const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) throw new Error("讀取 " + coll + " 失敗：" + res.getContentText());
    const body = JSON.parse(res.getContentText());
    (body.documents || []).forEach((d) => {
      const id = d.name.split("/").pop();
      out[id] = fromFsFields(d.fields || {});
    });
    token = body.nextPageToken || "";
  } while (token);
  return out;
}

function escHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function runMonthlyBackup() {
  if (!ROOM_CODE || ROOM_CODE.indexOf("把這裡換成") >= 0 || ROOM_CODE.length < 8) {
    throw new Error("請先把 ROOM_CODE 改成你們的基地暗號（至少 8 個字）");
  }
  const base =
    "https://firestore.googleapis.com/v1/projects/" +
    PROJECT_ID +
    "/databases/(default)/documents/rooms/" +
    encodeURIComponent(ROOM_CODE);
  const data = {};
  ["done", "diary", "photos", "pics"].forEach((c) => (data[c] = fetchColl(base, c)));

  const nowIso = new Date().toISOString();
  const todayStr = Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy-MM-dd");
  const live = (o) => Object.values(o || {}).filter((x) => x && !x.trashed);
  const diaryN = live(data.diary).length;
  const photoN = live(data.photos).length;
  const totalBytes = Object.values(data.pics).reduce((s, d) => s + String(d.img || "").length, 0);
  const mb = Number((totalBytes / 1048576).toFixed(1));
  const payload = { app: "love-base", version: 2, exportedAt: nowIso, full: true, data };
  const json = JSON.stringify(payload).replace(/</g, "\\u003c");
  // 版面是最下面的 memoryBook（跟網站下載的備份同一套）
  const opt = { names: NAMES, start: LOVE_START, today: todayStr };
  const html = memoryBook(
    data,
    Object.assign({ full: true, tail: '<script type="application/json" id="love-base-backup">' + json + "</" + "script>" }, opt),
  );

  const folders = DriveApp.getFoldersByName(FOLDER_NAME);
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(FOLDER_NAME);
  const fileName = "戀愛基地備份_" + todayStr + "_完整.html";
  const file = folder.createFile(fileName, html, MimeType.HTML);
  // 完整備份只留最新的兩份，更舊的丟到雲端硬碟的垃圾桶（30 天內救得回來）
  const fulls = [];
  const it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next();
    if (/_完整\.html$/.test(f.getName())) fulls.push(f);
  }
  fulls
    .sort((x, y) => y.getDateCreated().getTime() - x.getDateCreated().getTime())
    .slice(2)
    .forEach((f) => f.setTrashed(true));
  // 上個月的回憶冊（只有那個月、照片用縮圖，手機的雲端硬碟就能打開；每個月都留著）
  const lastDay = new Date();
  lastDay.setDate(0);
  const mk = Utilities.formatDate(lastDay, "Asia/Taipei", "yyyy-MM");
  const sub = folder.getFoldersByName(BOOK_FOLDER);
  const bookFolder = sub.hasNext() ? sub.next() : folder.createFolder(BOOK_FOLDER);
  const bookName = "戀愛基地回憶冊_" + mk + ".html";
  const oldBook = bookFolder.getFilesByName(bookName);
  while (oldBook.hasNext()) oldBook.next().setTrashed(true);
  bookFolder.createFile(bookName, memoryBook(data, Object.assign({ month: mk }, opt)), MimeType.HTML);
  // 1 月 1 號：另外做去年一整年的年度回憶冊（每個月一張精華卡）
  let yearName = "";
  if (mk.slice(5) === "12") {
    yearName = "戀愛基地年度回憶冊_" + mk.slice(0, 4) + ".html";
    const oldYear = bookFolder.getFilesByName(yearName);
    while (oldYear.hasNext()) oldYear.next().setTrashed(true);
    bookFolder.createFile(yearName, memoryBook(data, Object.assign({ year: mk.slice(0, 4) }, opt)), MimeType.HTML);
  }

  try {
    UrlFetchApp.fetch(base + "/done/x~backups~auto_" + Date.now(), {
      method: "patch",
      contentType: "application/json",
      payload: JSON.stringify({
        fields: {
          full: { booleanValue: true },
          by: { stringValue: "自動備份" },
          at: { stringValue: nowIso },
        },
      }),
      muteHttpExceptions: true,
    });
  } catch (e) {}

  const me = Session.getActiveUser().getEmail();
  if (me) {
    const warn = mb >= WARN_MB;
    const subject = warn
      ? "⚠️ 戀愛基地照片空間已達 " + mb + " MB（已完成本月備份）"
      : "💾 戀愛基地每月自動備份完成（" + todayStr + "）";
    const body =
      "本月完整備份（含原圖）和上個月的回憶冊已存進你的 Google 雲端硬碟「" +
      FOLDER_NAME +
      "」資料夾！\\n\\n" +
      "• 檔案名稱：" +
      fileName +
      "\\n" +
      "• 雲端連結：" +
      file.getUrl() +
      "\\n" +
      "• 回憶冊：" +
      FOLDER_NAME +
      " / " +
      BOOK_FOLDER +
      " / 戀愛基地回憶冊_" +
      mk +
      ".html\\n" +
      (yearName ? "• 年度回憶冊：" + FOLDER_NAME + " / " + BOOK_FOLDER + " / " + yearName + "\\n" : "") +
      "• 日記篇數：" +
      diaryN +
      " 篇\\n" +
      "• 照片張數：" +
      photoN +
      " 張\\n" +
      "• 照片空間：" +
      mb +
      " MB / 1024 MB" +
      (warn ? "\\n\\n⚠️ 提醒：照片空間已超過 " + WARN_MB + " MB，可以準備考慮升級空間或搬移照片囉！" : "");
    MailApp.sendEmail(me, subject, body);
  }
}

// ===== 照片原圖：網站上傳原圖時存進「戀愛基地原圖」資料夾，下載時再拿出來 =====
// 網站送來的 k 是暗號的 SHA-256，對得上才處理，別人拿到網址也存取不了。
// 上面 ROOM_CODE 有填暗號就用它；沒填的話，網站第一次「測試並儲存」時記住那組 k，之後只認它。
function roomHash_(k) {
  if (ROOM_CODE && ROOM_CODE.indexOf("把這裡換成") < 0 && ROOM_CODE.indexOf("__ROOM") < 0) {
    return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, ROOM_CODE, Utilities.Charset.UTF_8)
      .map(function (b) {
        return ("0" + (b & 255).toString(16)).slice(-2);
      })
      .join("");
  }
  const props = PropertiesService.getScriptProperties();
  let h = props.getProperty("ROOM_HASH");
  if (!h && /^[0-9a-f]{64}$/.test(String(k || ""))) {
    props.setProperty("ROOM_HASH", k);
    h = k;
  }
  return h || "";
}
function origFolder_() {
  const it = DriveApp.getFoldersByName(ORIG_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(ORIG_FOLDER);
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function inFolder_(file, folder) {
  const ps = file.getParents();
  while (ps.hasNext()) if (ps.next().getId() === folder.getId()) return true;
  return false;
}
function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d || !d.k || d.k !== roomHash_(d.a === "ping" ? d.k : "")) return out_({ ok: false, error: "key" });
    const folder = origFolder_();
    if (d.a === "ping") return out_({ ok: true, folder: folder.getUrl() });
    if (d.a === "put") {
      const name = String(d.name || d.id || "photo").replace(/[^0-9A-Za-z._~一-鿿-]/g, "_");
      const old = folder.getFilesByName(name);
      while (old.hasNext()) old.next().setTrashed(true);
      const blob = Utilities.newBlob(Utilities.base64Decode(d.data), d.mime || "image/jpeg", name);
      const file = folder.createFile(blob);
      return out_({ ok: true, fid: file.getId(), size: file.getSize() });
    }
    if (d.a === "get") {
      const file = DriveApp.getFileById(String(d.fid));
      if (!inFolder_(file, folder)) return out_({ ok: false, error: "folder" });
      const b = file.getBlob();
      return out_({ ok: true, mime: b.getContentType(), name: file.getName(), data: Utilities.base64Encode(b.getBytes()) });
    }
    return out_({ ok: false, error: "action" });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}
`;

// 設定頁最下面顯示版本號，點一下可展開看這版改了什麼（共用 whatsNew 讀 news.json）
if ($("appVer")) {
  const s = document.querySelector('script[src*="app"][src*="?v="]');
  const m = s && s.getAttribute("src").match(/\?v=(\d+)/);
  if (m) {
    const ver = m[1],
      box = $("appVer");
    box.innerHTML =
      `<button type="button" class="ver-btn" aria-expanded="false">目前版本 v${ver}${ico("chevR")}</button>` +
      `<span class="ver-note" hidden></span>`;
    const btn = box.querySelector(".ver-btn"),
      note = box.querySelector(".ver-note");
    btn.onclick = async () => {
      const open = note.hidden;
      note.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      if (!open || note.dataset.loaded) return;
      note.textContent = "讀取中…";
      const t = await whatsNew();
      note.textContent = t ? `v${ver}：${t}` : "目前離線，連上網路再看看這版改了什麼";
      if (t) note.dataset.loaded = "1";
    };
  }
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:0;font-size:16px";
    document.body.append(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    document.execCommand("copy");
    ta.remove();
  }
}
if ($("bkAutoCopy")) {
  $("bkAutoCopy").onclick = async () => {
    let code = lsGet(ROOM_KEY);
    const text = gasCode(code);
    await copyText(text);
    markBkOwner();
    toast(code ? "已複製（已自動帶入暗號，請勿外傳）📋" : "已複製自動備份程式碼 📋");
  };
}

/* ===== 照片原圖：另外存到 Google 雲端（用 Google Apps Script 網頁應用程式轉存） =====
   網站上顯示的還是壓小的照片（快）；原圖在背景上傳，下載／長按存照片／打包一個月時拿原圖。
   還沒傳完的原圖先放在手機的 IndexedDB，關掉 App 也不會丟，下次打開或連上網路時繼續傳。 */
const ORIG_MAX = 35 * 1048576; // 超過 35 MB 的照片不傳原圖（轉成 Base64 約 46.7 MB，避免超過 Google 50 MB 上限）
const origUrl = () => store.orig.find((x) => x.id === "cfg")?.url || "";
let roomHashMemo = ["", ""];
async function roomHash() {
  const r = getRoom() || "";
  if (roomHashMemo[0] !== r) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(r));
    roomHashMemo = [r, [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("")];
  }
  return roomHashMemo[1];
}
// 送暗號的 SHA-256（不是暗號本身），Google 那邊對得上才處理
async function origPost(body, url = origUrl(), ms = 180000) {
  if (!url) throw new Error("沒有設定原圖網址");
  const ac = new AbortController(),
    t = setTimeout(() => ac.abort(), ms);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ k: await roomHash(), ...body }),
      signal: ac.signal,
    });
    const j = await res.json();
    if (!j || !j.ok) throw new Error((j && j.error) || "失敗");
    return j;
  } finally {
    clearTimeout(t);
  }
}
function blobToB64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1] || "");
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}
const extOf = (type, name) =>
  (/\.([a-z0-9]{2,5})$/i.exec(name || "") || [])[1]?.toLowerCase() ||
  { "image/png": "png", "image/heic": "heic", "image/heif": "heif", "image/webp": "webp" }[type] ||
  "jpg";
// 等著上傳的原圖（IndexedDB：love-base-orig / q）
function origIdb() {
  return new Promise((res, rej) => {
    if (!("indexedDB" in window)) return rej(new Error("no idb"));
    const r = indexedDB.open("love-base-orig", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("q", { keyPath: "id" });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function origQ(mode, fn) {
  const d = await origIdb();
  return new Promise((res, rej) => {
    const tx = d.transaction("q", mode),
      req = fn(tx.objectStore("q"));
    tx.oncomplete = () => {
      d.close();
      res(req ? req.result : undefined);
    };
    tx.onerror = tx.onabort = () => {
      d.close();
      rej(tx.error);
    };
  });
}
let origPending = 0;
// IndexedDB 不能用時（例如 iPhone 無痕模式）改放記憶體：App 開著時照樣上傳，只是關掉就沒了
const origMem = new Map();
async function origAll() {
  let all = [];
  try {
    all = (await origQ("readonly", (st) => st.getAll())) || [];
  } catch (e) {}
  return all.concat([...origMem.values()]).filter((x) => x.room === getRoom());
}
async function origCount() {
  origPending = (await origAll()).length;
  renderOrigState();
  return origPending;
}
// 上傳照片時呼叫：有設定才把原圖排進佇列（批次上傳時先排隊，整批壓完再統一 origFlush）
async function origEnqueue(id, file, flushNow = true) {
  if (!origUrl() || !file || !file.size || file.size > ORIG_MAX || !db) return;
  // 存成 ArrayBuffer（Safari 有些情況不能把 File 存進 IndexedDB，ArrayBuffer 都可以）
  const it = { id, room: getRoom(), name: file.name || "", type: file.type || "image/jpeg", at: Date.now() };
  try {
    it.buf = await file.arrayBuffer();
  } catch (e) {
    it.blob = file;
  }
  try {
    await origQ("readwrite", (st) => st.put(it));
  } catch (e) {
    origMem.set(id, it);
  }
  if (flushNow) origFlush();
}
let origBusy = false,
  origAgain = false,
  origRetry = 0;
const origFails = new Map();
async function origFlush() {
  if (origBusy) {
    origAgain = true; // 正在傳的時候又有新照片：傳完這批馬上接著傳
    return;
  }
  if (!origUrl() || !db || !navigator.onLine) return origCount();
  origBusy = true;
  clearTimeout(origRetry);
  let hadErr = false;
  try {
    const all = (await origAll()).sort((a, b) => a.at - b.at);
    origPending = all.length;
    renderOrigState();
    for (const it of all) {
      if ((origFails.get(it.id) || 0) >= 5) continue;
      try {
        const ext = extOf(it.type, it.name),
          blob = it.buf ? new Blob([it.buf], { type: it.type }) : it.blob;
        const j = await origPutBg({ id: it.id, name: `${it.id}.${ext}`, mime: it.type }, blob);
        // 自己傳的原圖也在手機裡留一份：之後下載、分享自己的照片不用再跟 Google 要，馬上就好
        origKeep(j.fid, { blob, mime: it.type, name: `${it.id}.${ext}` });
        // 照片紀錄加上 orig（雲端檔案 id）；包在 commit 裡避免斷網卡死佇列
        await commit(db.collection("photos").doc(it.id).update({ orig: j.fid }), 5000).catch(() => {});
        [photos, calPhotos].forEach((arr) => arr.forEach((p) => p.id === it.id && (p.orig = j.fid)));
        origFails.delete(it.id);
        origMem.delete(it.id);
        await origQ("readwrite", (st) => st.delete(it.id)).catch(() => {});
        origPending = Math.max(0, origPending - 1);
        renderOrigState();
      } catch (e) {
        hadErr = true;
        const n = (origFails.get(it.id) || 0) + 1;
        origFails.set(it.id, n);
        console.warn("原圖上傳失敗，稍後再試：", it.id, e && e.message);
      }
    }
    if (hadErr) {
      origAgain = false;
      origRetry = setTimeout(origFlush, 60000);
    }
  } finally {
    origBusy = false;
  }
  if (origAgain) {
    origAgain = false;
    return origFlush();
  }
  return origCount();
}
window.addEventListener("online", () => {
  origFails.clear();
  origFlush();
});
// 下載原圖：成功回傳 { blob, bytes, ext }，失敗回傳 null（呼叫的地方改用壓小的版本）
// 跟 Google 雲端存取原圖的整件事放到背景執行緒做，畫面完全不會卡：
// 抓原圖：等雲端回應、讀幾 MB 的回應、把文字編碼轉回圖片；存原圖：把幾 MB 的照片轉成文字編碼、送出去
// 不支援背景執行緒的瀏覽器才在畫面這邊做
const ORIG_WORKER = `const b64 = (blob) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(",")[1] || "");
  r.onerror = () => rej(r.error);
  r.readAsDataURL(blob);
});
onmessage = async (e) => {
  try {
    const d = e.data,
      body = d.put ? JSON.stringify({ ...d.put, data: await b64(d.blob) }) : d.body;
    const r = await fetch(d.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body });
    const j = await r.json();
    if (!j || !j.ok) throw new Error((j && j.error) || "失敗");
    if (d.put) return postMessage({ ok: true, fid: j.fid, size: j.size });
    const blob = await (await fetch("data:" + (j.mime || "image/jpeg") + ";base64," + j.data)).blob();
    postMessage({ ok: true, blob, mime: j.mime, name: j.name });
  } catch (err) {
    postMessage({ ok: false, error: String((err && err.message) || err) });
  }
};`;
async function origPutBg(fields, blob) {
  if (typeof Worker !== "function") return origPost({ a: "put", ...fields, data: await blobToB64(blob) });
  return origBg({ url: origUrl(), put: { k: await roomHash(), a: "put", ...fields }, blob });
}
async function origGetBg(fid) {
  if (typeof Worker !== "function") {
    const j = await origPost({ a: "get", fid });
    return {
      blob: await (await fetch(`data:${j.mime || "image/jpeg"};base64,${j.data}`)).blob(),
      mime: j.mime,
      name: j.name,
    };
  }
  return origBg({ url: origUrl(), body: JSON.stringify({ k: await roomHash(), a: "get", fid }) });
}
async function origBg(msg) {
  const src = URL.createObjectURL(new Blob([ORIG_WORKER], { type: "text/javascript" })),
    w = new Worker(src);
  try {
    return await new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error("逾時")), 90000);
      w.onmessage = (e) => {
        clearTimeout(t);
        e.data.ok ? res(e.data) : rej(new Error(e.data.error));
      };
      w.onerror = (e) => {
        clearTimeout(t);
        rej(new Error(e.message || "背景執行緒錯誤"));
      };
      w.postMessage(msg);
    });
  } finally {
    w.terminate();
    URL.revokeObjectURL(src);
  }
}
// 下載過的原圖和自己傳的原圖存在手機裡（最多 30 張，大約 75MB），同一張再下載或分享就算重開網站也是馬上好
const ORIG_KEEP = "love-base-orig-1",
  ORIG_KEEP_N = 30;
async function origKept(fid) {
  try {
    const c = await caches.open(ORIG_KEEP),
      r = await c.match("/orig/" + encodeURIComponent(fid));
    return r
      ? { blob: await r.blob(), mime: r.headers.get("Content-Type"), name: r.headers.get("X-Name") || "" }
      : null;
  } catch (e) {
    return null;
  }
}
async function origKeep(fid, j) {
  try {
    const c = await caches.open(ORIG_KEEP);
    await c.put(
      "/orig/" + encodeURIComponent(fid),
      new Response(j.blob, {
        headers: { "Content-Type": j.mime || "image/jpeg", "X-Name": encodeURIComponent(j.name || "") },
      }),
    );
    const ks = await c.keys();
    for (const k of ks.slice(0, Math.max(0, ks.length - ORIG_KEEP_N))) await c.delete(k);
  } catch (e) {}
}
// 正在跟雲端要的原圖：背景先抓和按下載同一張時共用同一個請求，不會重複抓、互相搶網路
const origInflight = new Map();
let origUserBusy = 0;
async function origFetch(p, user) {
  if (!p || !p.orig || !origUrl()) return null;
  const kept = await origKept(p.orig);
  if (kept) return { blob: kept.blob, ext: extOf(kept.mime, decodeURIComponent(kept.name)) };
  if (!navigator.onLine) return null;
  if (user) origUserBusy++;
  try {
    let job = origInflight.get(p.orig);
    if (!job) {
      job = origGetBg(p.orig).then((j) => (origKeep(p.orig, j), j));
      origInflight.set(p.orig, job);
      job.finally(() => origInflight.delete(p.orig)).catch(() => {});
    }
    // 自己按的下載最多等 45 秒，雲端還沒回就先給網站上的版本（不讓按鈕一直轉）；背景先抓的照樣等它抓完
    const j = user
      ? await Promise.race([job, new Promise((_, rej) => setTimeout(() => rej(new Error("逾時")), 45000))])
      : await job;
    return { blob: j.blob, ext: extOf(j.mime, j.name) };
  } catch (e) {
    return null;
  } finally {
    if (user) origUserBusy--;
  }
}
// 對方新傳的原圖先在背景抓到手機裡：打開對方的照片按下載／分享就不用等 Google（一張要好幾秒）
// 只抓最近 7 天、最多 6 張，一張一張抓；省數據、確定是行動網路、網站在背景時不抓；10 分鐘最多跑一次
// 設定裡可以選：不要／最近 7 天（最多 6 張）／最近 14 天（最多 12 張）
function origPreDays() {
  return { off: 0, 14: 14 }[lsGet("love-base-orig-pre")] ?? 7;
}
let origPreBusy = false;
async function prefetchPartnerOrigs() {
  const c = navigator.connection;
  if (origPreBusy || !origUrl() || !navigator.onLine || document.hidden) return;
  if (c && (c.saveData || c.type === "cellular")) return;
  if (!origPreDays() || Date.now() - (prefetchPartnerOrigs.at || 0) < 600000) return;
  prefetchPartnerOrigs.at = Date.now();
  origPreBusy = true;
  try {
    const me = myName(),
      since = key(addDays(today(), -origPreDays())),
      list = calAllPhotos()
        .filter((p) => p.orig && p.by && p.by !== me && String(p.date) >= since)
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .slice(0, origPreDays() > 7 ? 12 : 6);
    for (const p of list) {
      // 正在看大圖或自己按了下載：背景先停，把網路和 Google 讓給眼前這張
      if (document.hidden || !navigator.onLine || lbId || origUserBusy) {
        prefetchPartnerOrigs.at = 0; // 下次回到網站再接著抓
        break;
      }
      if (await origKept(p.orig)) continue;
      await origFetch(p);
    }
  } catch (e) {
  } finally {
    origPreBusy = false;
  }
}
function renderOrigState() {
  const el = $("origState");
  if (!el) return;
  const url = origUrl();
  el.textContent = !url
    ? "還沒設定，原圖只在上傳的人手機裡。"
    : origPending
      ? `還有 ${origPending} 張原圖等著上傳（有網路就會自動傳）。`
      : "";
  // 設定步驟收在「設定原圖小幫手」裡：還沒設定時自動打開
  if ($("origSetupSt")) $("origSetupSt").innerHTML = url ? ico("check") + "已設定" : "尚未設定";
  if ($("origSetup") && renderOrigState.had !== !!url) {
    renderOrigState.had = !!url;
    $("origSetup").open = !url;
  }
  if ($("origN")) $("origN").textContent = url ? (origPending ? `上傳中 ${origPending}` : "已設定") : "";
  if ($("origUrlIn") && url && !$("origUrlIn").value) $("origUrlIn").value = url;
}
if ($("origCopy"))
  $("origCopy").onclick = async () => {
    const code = lsGet(ROOM_KEY);
    await copyText(gasCode(code));
    markBkOwner();
    toast(code ? "已複製（已自動帶入暗號，請勿外傳）📋" : "已複製程式碼 📋");
  };
if ($("origSave"))
  $("origSave").onclick = async () => {
    const url = $("origUrlIn").value.trim(),
      msg = (t) => ($("origMsg").textContent = t);
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) {
      msg("網址要長得像 https://script.google.com/macros/s/……/exec（部署完「網頁應用程式」那一欄的網址）。");
      return;
    }
    if (!db || !navigator.onLine) {
      msg("要連上網路才能測試。");
      return;
    }
    $("origSave").disabled = true;
    msg("測試連線中…（第一次可能要等幾秒）");
    try {
      await origPost({ a: "ping" }, url, 30000);
      const doc = { url, by: myName(), at: nowIso() };
      await commit(xRef("orig", "cfg").set(doc));
      store.orig = store.orig.filter((x) => x.id !== "cfg").concat([{ id: "cfg", ...doc }]);
      msg("連上了！之後兩個人新傳的照片，原圖都會存到你的 Google 雲端。");
      renderOrigState();
      origFlush();
    } catch (e) {
      msg(
        /key/.test(e.message)
          ? "連上了，但暗號對不上：請重新按「複製程式碼」貼到 Google 那邊，再「管理部署作業」部署新版本。"
          : "連不上：確認部署時「誰可以存取」選了「所有人」，而且網址是 /exec 結尾。（" + e.message + "）",
      );
    } finally {
      $("origSave").disabled = false;
    }
  };

// 照片空間
let packList = [],
  picStateScanned = "";
const picMsg = (t) => ($("picMsg").textContent = t);
function renderPicState(txt) {
  if (txt) picStateScanned = txt;
  if ($("picState")) $("picState").textContent = picStateScanned || (photos.length ? `${photos.length} 張` : "還沒有");
}
function loadSrc(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}
$("picScan").onclick = async () => {
  if (!db || !navigator.onLine) {
    picMsg("要連上網路才能檢查。");
    return;
  }
  $("picPack").hidden = true;
  $("picScan").disabled = true;
  picMsg("檢查中…");
  try {
    const s = await db.collection("pics").get();
    let total = 0;
    packList = [];
    s.docs.forEach((d) => {
      const n = (d.data().img || "").length;
      total += n;
      if (n > PHOTO_MAX * 1.15) packList.push(d.id);
    });
    picMsg(
      `目前有 ${s.docs.length} 張照片，約 ${(total / 1048576).toFixed(1)}` +
        ` MB，免費空間是 1024 MB。${packList.length ? "壓縮後畫質會略降，而且無法還原，建議先做完整備份。" : "都已經夠小，不用壓縮。"}`,
    );
    renderPicState(`${s.docs.length} 張 · ${(total / 1048576).toFixed(1)} MB`);
    lsSet(PIC_SCAN_KEY, String(Date.now()));
    renderPicNudge();
    if (packList.length) {
      $("picPack").textContent = `壓縮 ${packList.length} 張舊照片`;
      $("picPack").hidden = false;
    }
  } catch (e) {
    picMsg("檢查失敗，請確認網路後再試一次。");
  }
  $("picScan").disabled = false;
};
$("picPack").onclick = async () => {
  const b = $("picPack");
  if (!confirmTap(b, "無法還原，再按一次開始", () => `壓縮 ${packList.length} 張舊照片`)) return;
  b.disabled = true;
  let ok = 0,
    saved = 0;
  await withBusy(async () => {
    try {
      for (const id of packList) {
        const snap = await db.collection("pics").doc(id).get(),
          img = snap.data()?.img;
        if (img) {
          const out = await shrinkFull(await loadSrc(img));
          if (out.length < img.length) {
            await db.collection("pics").doc(id).update({ img: out });
            saved += img.length - out.length;
          }
        }
        ok++;
        picMsg(`壓縮中… ${ok} / ${packList.length}`);
      }
      picMsg(`完成，省下約 ${(saved / 1048576).toFixed(1)} MB。`);
      toast("照片壓縮好了 🗜️");
    } catch (e) {
      picMsg(`壓到第 ${ok} 張時失敗了，已完成的不受影響，可以重新檢查後再壓一次。`);
    }
  });
  b.disabled = false;
  b.hidden = true;
  packList = [];
};

// 更換基地暗號：將四個集合完整複製到新暗號（保留舊暗號資料以防萬一）
const moveMsg = (t) => ($("moveRoomMsg").textContent = t);
$("newRoomCode").addEventListener("input", () => {
  const b = $("moveRoomBtn");
  delete b.dataset.confirm;
  b.textContent = "搬家到新暗號";
  moveMsg("");
});
$("moveRoomBtn").onclick = async () => {
  const b = $("moveRoomBtn"),
    code = $("newRoomCode").value.trim();
  if (!db || !navigator.onLine) {
    moveMsg("要連上網路才能更換暗號。");
    return;
  }
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(code)) {
    moveMsg("新暗號要 8～64 個字，只能用英文、數字、- 或 _。");
    return;
  }
  if (code === getRoom()) {
    moveMsg("這已經是目前正在使用的暗號了。");
    return;
  }
  if (b.dataset.confirm !== code) {
    b.dataset.confirm = code;
    b.textContent = "確定換成這個暗號？再按一次";
    moveMsg(`即將把所有資料複製到新暗號「${code}」，舊暗號的資料也會保留。`);
    return;
  }
  delete b.dataset.confirm;
  b.disabled = $("newRoomCode").disabled = true;
  moveMsg("讀取目前基地資料中…");
  let copied = 0,
    moved = false;
  await withBusy(async () => {
    try {
      const targetDb = firebase.firestore().collection("rooms").doc(code);
      const docs = [];
      for (const c of BK_COLLS) {
        const s = await db.collection(c).get();
        s.docs.forEach((d) => docs.push([c, d.id, d.data()]));
      }
      for (const [c, id, data] of docs) {
        await targetDb.collection(c).doc(id).set(data);
        copied++;
        moveMsg(`正在搬移資料… ${copied} / ${docs.length}`);
      }
      lsSet(ROOM_KEY, code);
      moved = true;
      moveMsg(`搬家完成！共複製 ${copied} 筆資料，正在切換到新暗號…（記得請對方也換成新暗號）`);
      toast("換好新暗號了 🔐 記得告訴對方！");
    } catch (e) {
      moveMsg(`搬到第 ${copied} 筆時網路中斷，原本的資料都安全無損，請確認網路後再試一次。`);
      b.textContent = "搬家到新暗號";
      b.disabled = $("newRoomCode").disabled = false;
    }
  });
  if (moved) setTimeout(() => location.reload(), 1200);
};
