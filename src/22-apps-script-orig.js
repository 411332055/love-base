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

if ($("appVer")) {
  const s = document.querySelector('script[src*="app"][src*="?v="]');
  const m = s && s.getAttribute("src").match(/\?v=(\d+)/);
  if (m) $("appVer").textContent = "目前版本 v" + m[1];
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
let packList = [];
const picMsg = (t) => ($("picMsg").textContent = t);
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

// 回憶書：每月總結與年度總結（年度從 11/4 起算，每滿一年是一冊）
let bookMode = "month";
function bookCount() {
  let n = 1;
  while (new Date(LOVE_START.getFullYear() + n, LOVE_START.getMonth(), LOVE_START.getDate()) <= today()) n++;
  return n;
}
function bookMonths() {
  const list = [];
  const earliest = [
    key(LOVE_START).slice(0, 7),
    ...entries.map((e) => String(e.date).slice(0, 7)),
    ...calAllPhotos().map((p) => String(p.date).slice(0, 7)),
  ]
    .filter((m) => /^\d{4}-\d{2}$/.test(m))
    .sort()[0];
  const [y0, m0] = earliest.split("-").map(Number);
  const start = new Date(y0, m0 - 1, 1);
  const nowM = key(today()).slice(0, 7);
  for (let d = start; key(d).slice(0, 7) <= nowM; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    list.push(key(d).slice(0, 7));
  }
  if (!list.length) list.push(nowM);
  return list.reverse();
}
function bookSay(e) {
  return briefText(
    e.say ||
      (e.s1 || e.s2 ? `今天雖然${e.s1 || "＿＿"}，但因為有你${e.s2 || "＿＿"}。` : "") ||
      e.mood ||
      e.funny ||
      "",
  );
}
function bookSummaryData(es, ps, inR) {
  const rated = es.filter((e) => e.happy);
  const avg = rated.length ? (rated.reduce((s, e) => s + +e.happy, 0) / rated.length).toFixed(1) : "—";
  const doneWishes = store.wishes.filter((w) => w.done && inR(w.doneDate));
  const esIds = new Set(es.map((e) => e.id));
  const tiles = [
    ["日記", es.length + " 篇"],
    ["照片", ps.length + " 張"],
    ["一起完成", togetherDays().filter(inR).length + " 天"],
    ["抽題過關", store.rounds.filter((r) => inR(roundDay(r)) && pairOf(r.id).length >= need()).length + " 題"],
    ["達成願望", doneWishes.length + " 個"],
    [
      "想你",
      [...missDays()].filter(([d]) => inR(d)).reduce((s, [, o]) => s + Object.values(o).reduce((a, c) => a + c, 0), 0) +
        " 次",
    ],
    ["抱抱", store.hugs.filter((h) => h.backAt && inR(dayOf(h.backAt))).length + " 次"],
    ["回應貼圖", store.replies.filter((r) => esIds.has(r.entry)).length + " 則"],
    ["平均幸福", avg],
  ];
  const best = [...rated].sort((x, y) => y.happy - x.happy || String(y.date).localeCompare(String(x.date)))[0];
  const hasActivity =
    es.length || ps.length || doneWishes.length || tiles.some(([k, v]) => k !== "平均幸福" && parseInt(v, 10) > 0);
  return { tiles, best, doneWishes, hasActivity };
}
function renderBookShell(title, sub, range, summary, bodyHtml) {
  const { tiles, best, doneWishes } = summary;
  const wishesHtml = doneWishes.length
    ? `<article class="entry book-m"><header><b>達成的願望</b><span>${doneWishes.length} 個</span></header>` +
      doneWishes
        .map((w) => `<div>${ico("check")}${esc(w.text)} <small>(${esc(w.doneDate || "")})</small></div>`)
        .join("") +
      `</article>`
    : "";
  $("bookBody").innerHTML =
    `<div class="book-cover"><b>${title}</b><span>${sub}</span><span>${range}</span></div>` +
    `<div class="stats">${tiles.map(statTile).join("")}</div>` +
    `${best ? `<div class="note">${ico("star")}最幸福的一天：${esc(shortDate(best.date))}（${esc(best.happy)}/10）${esc(bookSay(best))}</div>` : ""}` +
    `${bodyHtml}${wishesHtml}`;
}
function renderMonthBook() {
  const pick = $("bookMonth");
  const months = bookMonths();
  const keep = months.includes(pick.value) ? pick.value : months[0];
  pick.innerHTML = months
    .map((m) => {
      const [yy, mm] = m.split("-").map(Number);
      return `<option value="${m}">${yy} 年 ${mm} 月</option>`;
    })
    .join("");
  pick.value = keep;
  const [yy, mm] = keep.split("-").map(Number);
  const a = key(new Date(yy, mm - 1, 1));
  const b = key(new Date(yy, mm, 0));
  const inR = (k) => String(k).startsWith(keep);
  loadCalPhotos(keep);
  const es = entries.filter((e) => inR(e.date)).sort((x, y) => String(x.date).localeCompare(String(y.date)));
  const ps = calAllPhotos()
    .filter((p) => inR(p.date))
    .sort(byAt);
  const summary = bookSummaryData(es, ps, inR);
  if (!summary.hasActivity) {
    $("bookBody").innerHTML = '<div class="empty">這個月還沒有回憶，寫下第一篇日記吧。</div>';
    return;
  }
  const photosHtml = ps.length
    ? `<article class="entry book-m"><header><b>這個月的照片</b><span>共 ${ps.length} 張</span></header>` +
      `<div class="wall-grid">${ps
        .slice(0, 6)
        .map((p) => photoBtn(p, ""))
        .join("")}</div></article>`
    : "";
  const quotes = [];
  for (const n of NAMES) {
    const mine = es.filter((e) => e.by === n && bookSay(e)).sort((x, y) => (y.happy || 0) - (x.happy || 0));
    quotes.push(...mine.slice(0, 2));
  }
  const extraQuotes = es.filter((e) => bookSay(e) && !quotes.includes(e)).slice(-2);
  const seenSay = new Set(); // 同一句話只放一次（兩篇日記剛好寫一樣的字時）
  const shownQuotes = [...quotes, ...extraQuotes]
    .filter((e) => !seenSay.has(bookSay(e)) && seenSay.add(bookSay(e)))
    .slice(0, 4);
  const quotesHtml = shownQuotes.length
    ? `<article class="entry book-m"><header><b>這個月寫給彼此的話</b></header>` +
      shownQuotes
        .map(
          (e) =>
            `<blockquote>${esc(bookSay(e))}<br><small>${esc(e.by || "")} · ${esc(shortDate(e.date))}</small></blockquote>`,
        )
        .join("") +
      `</article>`
    : "";
  const funs = es.filter((e) => e.funny).slice(-3);
  const funsHtml = funs.length
    ? `<article class="entry book-m"><header><b>這個月好笑的事</b></header>` +
      funs
        .map(
          (e) =>
            `<div>${ico("smile")}${esc(e.funny)} <small>(${esc(e.by || "")} · ${esc(shortDate(e.date))})</small></div>`,
        )
        .join("") +
      `</article>`
    : "";
  renderBookShell(
    `${yy} 年 ${mm} 月`,
    "月底總結",
    `${fullDate(a)} ～ ${fullDate(b)}`,
    summary,
    `${photosHtml}${quotesHtml}${funsHtml}`,
  );
  // 這個日曆月裡開始的「第 N 個月」（11/4～12/3 算 11 月的），有開始了就可以播
  const lm = (yy - LOVE_START.getFullYear()) * 12 + mm - 1 - LOVE_START.getMonth() + 1;
  if (lm >= 1 && loveMonthStart(lm) <= today())
    $("bookBody")
      .querySelector(".book-cover")
      ?.insertAdjacentHTML(
        "afterend",
        `<button class="btn rc-open" type="button" data-recap="0" data-recapm="${lm}">${ico("play")}播放第 ${lm} 個月的回顧</button>`,
      );
}
function renderYearBook() {
  const pick = $("bookYear");
  const years = bookCount();
  const keep = +pick.value || years;
  pick.innerHTML = [...Array(years)].map((_, i) => `<option value="${i + 1}">第 ${i + 1} 年</option>`).join("");
  pick.value = keep;
  const y0 = LOVE_START.getFullYear() + keep - 1;
  const m0 = LOVE_START.getMonth();
  const d0 = LOVE_START.getDate();
  const from = new Date(y0, m0, d0);
  const to = addDays(new Date(y0 + 1, m0, d0), -1);
  const a = key(from);
  const b = key(to);
  const inR = (k) => String(k) >= a && String(k) <= b;
  const months = [];
  for (
    let d = new Date(y0, m0, 1);
    key(d).slice(0, 7) <= b.slice(0, 7);
    d = new Date(d.getFullYear(), d.getMonth() + 1, 1)
  )
    months.push(key(d).slice(0, 7));
  const nowM = key(today()).slice(0, 7);
  months.filter((m) => m <= nowM).forEach((m) => loadCalPhotos(m));
  const es = entries.filter((e) => inR(e.date)).sort((x, y) => String(x.date).localeCompare(String(y.date)));
  const ps = calAllPhotos()
    .filter((p) => inR(p.date))
    .sort(byAt);
  const summary = bookSummaryData(es, ps, inR);
  if (!summary.hasActivity) {
    $("bookBody").innerHTML = '<div class="empty">這一年還沒有回憶，寫下第一篇日記吧。</div>';
    return;
  }
  const dayN = Math.round((Math.min(to, today()) - from) / 864e5) + 1;
  const pages = months
    .map((m) => {
      const me = es.filter((e) => e.date.startsWith(m));
      const mp = ps.filter((p) => p.date.startsWith(m));
      if (!me.length && !mp.length) return "";
      const top = [...me].filter(bookSay).sort((x, y) => (y.happy || 0) - (x.happy || 0))[0];
      const fun = me.filter((e) => e.funny).slice(-1)[0];
      const [yy, mm] = m.split("-").map(Number);
      return (
        `<article class="entry book-m"><header><b>${yy} 年 ${mm} 月</b><span>${me.length} 篇日記 · ${mp.length} 張照片</span>` +
        `</header>${
          mp.length
            ? `<div class="wall-grid">${mp
                .slice(0, 3)
                .map((p) => photoBtn(p, ""))
                .join("")}</div>`
            : ""
        }` +
        `${top ? `<blockquote>${esc(bookSay(top))}<br><small>${esc(top.by || "")} · ${esc(shortDate(top.date))}</small></blockquote>` : ""}` +
        `${fun ? `<div>${ico("smile")}${esc(fun.funny)} <small>(${esc(fun.by || "")})</small></div>` : ""}</article>`
      );
    })
    .join("");
  renderBookShell(`第 ${keep} 年`, `一起走過 ${dayN} 天`, `${fullDate(a)} ～ ${fullDate(b)}`, summary, pages);
  // 回顧按鈕放在封面下面，一打開就看得到
  $("bookBody")
    .querySelector(".book-cover")
    .insertAdjacentHTML(
      "afterend",
      `<button class="btn rc-open" type="button" data-recap="${keep}">${ico("play")}播放這一年的回顧</button>`,
    );
}
function renderBook() {
  if (!$("book").classList.contains("open")) return;
  $("bookMonth").hidden = bookMode !== "month";
  $("bookYear").hidden = bookMode !== "year";
  document.querySelectorAll("#bookMode button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.m === bookMode));
  });
  if (bookMode === "month") renderMonthBook();
  else renderYearBook();
}
document.querySelectorAll("#bookMode button").forEach((b) => {
  b.onclick = () => {
    bookMode = b.dataset.m;
    renderBook();
  };
});
$("bookMonth").onchange = renderBook;
$("bookYear").onchange = renderBook;
$("bookPrint").onclick = () => window.print();

// 離線與雲端同步狀態指示
// 上面的黃色離線橫條已經說明「先存在手機、有網路時自動同步」，標題下的狀態只寫「離線中」，不重複
const OFFLINE_TEXT = "離線中";
const pendingSync = { done: false, diary: false, photos: false };
const syncBroken = { done: false, diary: false, photos: false };
let resubscribeBroken = null;
let wasOffline = !navigator.onLine;
function syncOfflineBar() {
  const bar = $("offlineBar");
  if (bar) bar.hidden = navigator.onLine;
}
syncOfflineBar();
function hasActiveUpload() {
  return !!(uploading || diaryUp || pendingWrites > 0 || pendingSync.done || pendingSync.diary || pendingSync.photos);
}
function hasBrokenSync() {
  return !!(syncBroken.done || syncBroken.diary || syncBroken.photos);
}
function updateSyncStatus() {
  syncOfflineBar();
  if (!db) return;
  if (!navigator.onLine) {
    $("status").textContent = OFFLINE_TEXT;
    return;
  }
  if (hasBrokenSync()) {
    $("status").textContent = "同步中斷 · 點這裡重新連線";
    return;
  }
  if (hasActiveUpload()) {
    $("status").innerHTML =
      ico("hourglass") + (pendingWrites > 1 ? `正在傳上雲端（${pendingWrites} 筆）…` : "正在傳上雲端…");
    return;
  }
  if (dataReady)
    $("status").innerHTML =
      `<i class="sync-dot"></i>兩人同步中${ico("check")}<span class="st-re" aria-hidden="true">${ico("refresh")}</span>`;
}
window.addEventListener("offline", () => {
  wasOffline = true;
  updateSyncStatus();
});
// 手機把網站放到背景一段時間後，Android 會讓即時連線睡著，切回來時可能一直停在舊資料。
// 回到前景、網路恢復、或點最上面的同步狀態時，重新接一次線（只會重抓有變動的資料）。
// 如果正在上傳照片或還有資料在排隊傳上雲端，非手動觸發時先不強制斷線重連，避免打斷上傳。
let hiddenAt = 0,
  reconnecting = false;
function reconnect(force) {
  if (!db || !navigator.onLine) return;
  if (hasBrokenSync() && resubscribeBroken) resubscribeBroken();
  if (reconnecting) return;
  if (!force && hasActiveUpload()) {
    updateSyncStatus();
    return;
  }
  const fs = firebase.firestore();
  if (typeof fs.disableNetwork !== "function") return;
  reconnecting = true;
  $("status").innerHTML = ico("refresh") + "正在更新…";
  fs.disableNetwork()
    .then(() => fs.enableNetwork())
    .catch(() => {})
    .finally(() => {
      reconnecting = false;
      setTimeout(updateSyncStatus, 1200);
      if (force) {
        retryFailedCalPhotos();
        toast("重新同步好了 🔄");
      }
    });
}
// 下拉更新用：真的跟雲端重新接一次線，等雲端回話才算完成（回傳 false＝沒網路）；最多等 8 秒
function syncNow() {
  return new Promise((res) => {
    if (!db || !navigator.onLine) return res(false);
    const fs = firebase.firestore(),
      tmo = setTimeout(() => res(true), 8000),
      done = (ok) => (clearTimeout(tmo), res(ok));
    if (typeof fs.disableNetwork !== "function" || reconnecting || hasActiveUpload())
      return setTimeout(() => done(true), 600);
    reconnecting = true;
    $("status").innerHTML = ico("refresh") + "正在更新…";
    fs.disableNetwork()
      .then(() => fs.enableNetwork())
      // 跟雲端要一筆資料（強制從雲端拿）：回來了就代表線接通、即時同步也跟上了
      .then(() => db.collection("done").limit(1).get({ source: "server" }))
      .then(
        () => new Promise((r) => setTimeout(r, 250)), // 讓剛到的新資料先畫上去
        () => {},
      )
      .finally(() => {
        reconnecting = false;
        setTimeout(updateSyncStatus, 300);
        done(navigator.onLine);
      });
  });
}
window.addEventListener("online", () => {
  updateSyncStatus();
  if (wasOffline) {
    wasOffline = false;
    toast("已重新連線，正在同步 🔄");
  }
  reconnect();
  retryFailedCalPhotos();
  flushPendingPushes();
  if (!$("lightbox").hidden && lbId && !lbFull) loadLbFull(lbId);
});
$("status").addEventListener("click", () => reconnect(true));
$("status").addEventListener("keydown", (ev) => {
  if (ev.key === "Enter" || ev.key === " ") {
    ev.preventDefault();
    reconnect(true);
  }
});

// 跨午夜 00:00 或從手機背景切回時自動換日
let lastDayKey = key(today());
function checkRollover() {
  const nk = key(today());
  if (nk === lastDayKey) return;
  const oldKey = lastDayKey;
  lastDayKey = nk;
  if (!editId && $("dDate").value === oldKey) $("dDate").value = nk;
  const minCap = key(addDays(today(), 1));
  $("capDate").min = minCap;
  if ($("capDate").value && $("capDate").value < minCap) $("capDate").value = minCap;
  if (calDay === oldKey) {
    calDay = nk;
    calMonth = nk.slice(0, 7);
  }
  renderAll();
  maybeDayParty(); // 開著網站跨過午夜：新的一天是特別的日子也會慶祝
}
let swReg = null;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) hiddenAt = Date.now();
  else {
    checkRollover();
    if (dataReady) {
      origWarm();
      setTimeout(prefetchPartnerOrigs, 8000);
      setTimeout(prefetchRecentPics, 15000);
    }
    // 回到 App 時正停在日記頁：剛剛背景收到的對方日記／照片算看過
    if (view === "quests" && db && dataReady && (partnerNew().diary.length || partnerNew().pics.length)) {
      markPartnerSeen(phWho === "other" ? "all" : "diary");
      renderAll();
    }
    if (hiddenAt && Date.now() - hiddenAt > 15000) {
      reconnect();
      if (swReg && navigator.onLine) swReg.update().catch(() => {});
    }
  }
});
window.addEventListener("focus", checkRollover);
setInterval(() => {
  checkRollover();
  // 跨過傍晚 6 點：今天有約會的話，今天頁的「補回憶」提醒要跳出來
  const h = new Date().getHours();
  if (h !== checkRollover.lastH) {
    checkRollover.lastH = h;
    if (h === 18 && dataReady) renderPlanNudge();
  }
}, 30000);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker
    .register("sw.js")
    .then((reg) => {
      swReg = reg;
    })
    .catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) return;
    showUpdateBar();
  });
}
if ($("updateNow")) {
  $("updateNow").onclick = () => {
    if ($("updateBar").dataset.done) return hideUpdatedBar();
    if (busyOps > 0 || (navigator.onLine && hasActiveUpload())) {
      toast("正在上傳資料，等上方顯示「兩人同步中」再更新喔");
      return;
    }
    // 跟下拉更新同一段動畫：吊著晃 → 換新版 → 彈上去
    window.__ptrRun ? window.__ptrRun() : location.reload();
  };
}
// 這一版改了什麼：寫在 news.json（每次換版本號時順便改一句，15 個字以內），有網路就拿伺服器上最新的
function whatsNew() {
  return fetch("news.json?t=" + Date.now(), { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (j && typeof j.text === "string" ? j.text.trim().slice(0, 30) : ""))
    .catch(() => "");
}
// 換好新版：同一塊吊牌再掉下來一次，寫「更新好了」和這版改了什麼；6 秒後自己收起來，按「好」也會收
let ubDoneTimer = 0;
function ubText(title, small, btn) {
  const t = $("updateBar").querySelector(".ub-t"),
    sm = document.createElement("small");
  t.textContent = title;
  sm.textContent = small;
  t.append(sm);
  $("updateNow").textContent = btn;
}
function showUpdatedBar(text) {
  const bar = $("updateBar");
  if (!bar || window.__updReady) return toast("更新好了：" + text, 4200);
  bar.dataset.done = "1";
  bar.classList.remove("ub-out", "ub-pull");
  const pals = bar.querySelector(".ub-pals");
  if (pals) pals.innerHTML = face(NAMES[0], { mood: "love" }) + face(NAMES[1], { mood: "love" }); // esc-ok: 自己畫的角色
  ubText("更新好了", "新：" + text, "好");
  bar.hidden = false;
  clearTimeout(ubDoneTimer);
  ubDoneTimer = setTimeout(hideUpdatedBar, 6000);
}
function ubReset() {
  delete $("updateBar").dataset.done;
  ubText("基地有新版了", "點一下或往下拉", "更新");
}
function hideUpdatedBar() {
  const bar = $("updateBar");
  clearTimeout(ubDoneTimer);
  if (!bar || !bar.dataset.done || bar.hidden) return;
  bar.classList.add("ub-out");
  setTimeout(() => {
    if (!bar.dataset.done) return;
    bar.hidden = true;
    bar.classList.remove("ub-out", "ub-pull");
    ubReset();
  }, 320);
}
// 有新版本：上面掉下一塊用兩條繩子吊著的牌子，兩個小人在上面很興奮（改了什麼等更新好才說，只講一次）
function showUpdateBar() {
  window.__updReady = true;
  const bar = $("updateBar");
  if (bar && bar.dataset.done) {
    // 「更新好了」的牌子還掛著又來了新版：換回「有新版」
    clearTimeout(ubDoneTimer);
    ubReset();
    bar.hidden = true;
  }
  if (!bar || !bar.hidden) return;
  const pals = bar.querySelector(".ub-pals");
  if (pals) pals.innerHTML = face(NAMES[0], { mood: "excited" }) + face(NAMES[1], { mood: "excited" }); // esc-ok: 自己畫的角色
  bar.hidden = false;
}
window.__showUpdate = showUpdateBar;
let capEditing = "";
// 想你（以前叫討抱抱）：功能表點了或按住首頁的「想你」跳出卡片；可以點常用的話，或自己寫一句；已經在等對方時改成顯示等待中、可以收回
function renderHugPop() {
  const me = myName(),
    other = NAMES.find((n) => n !== me) || "對方",
    mine = store.hugs.find((h) => h.by === me && !h.backAt);
  $("hugHint").textContent = mine ? `等${other}抱你回來…` : `想跟${other}說什麼？`;
  $("hugAsk").hidden = !!mine;
  $("hugWait").hidden = !mine;
  if (mine)
    $("hugWait").innerHTML =
      `${mine.text ? `<p class="hug-said">「${esc(mine.text)}」</p>` : ""}<p class="sub">${other}抱你之後，今天頁會告訴你。</p>` +
      `<button class="btn ghost" type="button" data-hugcancel="${esc(mine.id)}">收回</button>`;
  const v = $("hugText").value.trim();
  $("hugChips")
    .querySelectorAll("[data-hugchip]")
    .forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.hugchip === v)));
}
// 功能表的「每月回顧」：播最近滿的那個月（還沒滿一個月就播到今天為止的第 1 個月）
$("monthRecapBtn").onclick = () => {
  setTimeout(() => openRecap(0, monthsDone() || 1), 120);
};
$("hugChips").addEventListener("click", (ev) => {
  const c = ev.target.closest("[data-hugchip]");
  if (!c) return;
  const t = $("hugText");
  t.value = t.value.trim() === c.dataset.hugchip ? "" : c.dataset.hugchip;
  sliderTick();
  renderHugPop();
});
$("hugText").addEventListener("input", renderHugPop);
$("hugWait").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-hugcancel]");
  if (!b) return;
  const id = b.dataset.hugcancel;
  if (!confirmTap(b, "確定收回？再按一次", "收回")) return;
  // 跟今天頁抱抱卡上的「收回」用同一套
  document.querySelector(`#hugState [data-hugcancel="${CSS.escape(id)}"]`)?.click();
  closePop("hugPop");
});
$("photoCapClose").onclick = () => {
  capEditing = "";
  renderTodayPhotos();
};
$("photoCapForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const targetId = capEditing,
    m = myPhotos(key(today())).find((p) => p.id === targetId) || myPhoto(key(today())),
    v = $("photoCap").value.trim();
  capEditing = "";
  if (m && v !== (m.cap || "")) {
    const old = m.cap;
    m.cap = v;
    [photos, calPhotos].forEach((l) => {
      const x = l.find((y) => y.id === m.id);
      if (x) x.cap = v;
    });
    try {
      await commit(db.collection("photos").doc(m.id).update({ cap: v }));
      toast("寫好了 ✏️");
    } catch (e) {
      [photos, calPhotos].forEach((l) => {
        const x = l.find((y) => y.id === m.id);
        if (x) x.cap = old;
      });
      toast(NOSAVE);
    }
  }
  renderAll();
});

const bonusSyncing = new Set();
function syncDiaryMarks() {
  if (!db || !dataReady) return;
  [...entries, ...trash.diary]
    .filter((e) => e.by && e.date)
    .sort(byAt)
    .forEach((e) => {
      const id = e.date + "_" + e.by,
        tag = "w" + id;
      if (store.wrote.some((w) => w.id === id) || bonusSyncing.has(tag)) return;
      bonusSyncing.add(tag);
      xRef("wrote", id)
        .set({ date: e.date, by: e.by, at: e.at })
        .catch(() => bonusSyncing.delete(tag));
    });
}
function syncPhotoBonus() {
  if (!db || !dataReady) return;
  photos
    .filter((p) => !p.entry && p.by)
    .forEach((p) => {
      const id = p.date + "_" + p.by;
      if (store.bonus.some((b) => b.id === id) || bonusSyncing.has(id)) return;
      bonusSyncing.add(id);
      xRef("bonus", id)
        .set({ date: p.date, xp: PHOTO_BONUS, by: p.by, at: p.at || nowIso() })
        .catch(() => bonusSyncing.delete(id));
    });
  // 將先前因學校網路不穩而誤用的補簽卡自動轉為當日雙人打卡並退還補簽卡
  store.fixes
    .filter((f) => f.day && !f.manual)
    .forEach((f) => {
      const tag = "fx" + f.id;
      if (bonusSyncing.has(tag)) return;
      bonusSyncing.add(tag);
      const atIso = f.day + "T04:00:00.000Z";
      Promise.all(
        NAMES.map((nm) => {
          const bid = f.day + "_" + nm;
          if (store.bonus.some((b) => b.id === bid)) return Promise.resolve();
          const doc = { date: f.day, xp: PHOTO_BONUS, by: nm, at: atIso };
          store.bonus.push({ id: bid, ...doc });
          return xRef("bonus", bid).set(doc);
        }),
      )
        .then(() => xRef("fixes", f.id).delete())
        .then(() => {
          store.fixes = store.fixes.filter((x) => x.id !== f.id);
          renderAll();
          toast(`已補登 ${f.day} 打卡並退還 1 張補簽卡 🎫`);
        })
        .catch(() => bonusSyncing.delete(tag));
    });
}
async function markRoundPassed(r) {
  const tag = "d" + r.id;
  if (store.passed.some((p) => p.id === r.id) || bonusSyncing.has(tag)) return;
  const doc = { day: roundDay(r), xp: DRAW_XP, by: myName() || r.by || "", at: nowIso() };
  store.passed.push({ id: r.id, ...doc });
  _totalXP = null;
  renderHUD();
  if (!db) {
    saveLocal();
    return;
  }
  bonusSyncing.add(tag);
  try {
    await commit(xRef("passed", r.id).set(doc));
  } catch (e) {
    bonusSyncing.delete(tag);
  }
}
function syncDrawMarks() {
  if (!db || !dataReady) return;
  store.rounds
    .filter((r) => pairOf(r.id).length >= need())
    .forEach((r) => {
      const tag = "d" + r.id;
      if (store.passed.some((p) => p.id === r.id) || bonusSyncing.has(tag)) return;
      bonusSyncing.add(tag);
      xRef("passed", r.id)
        .set({ day: roundDay(r), xp: DRAW_XP, by: r.by || myName() || "", at: r.at || nowIso() })
        .catch(() => bonusSyncing.delete(tag));
    });
}

let reviewEditing = false;
// 週日寫回顧時的參考：這七天的日記和照片
function renderWeekRecap(t) {
  const from = key(addDays(t, -6)),
    to = key(t),
    inW = (d) => String(d) >= from && String(d) <= to,
    wk = "日一二三四五六";
  loadCalPhotos(from.slice(0, 7));
  loadCalPhotos(to.slice(0, 7));
  const es = entries.filter((e) => inW(e.date)).sort((a, b) => (a.date + a.at).localeCompare(b.date + b.at)),
    ps = calAllPhotos()
      .filter((p) => inW(p.date))
      .sort(byAt);
  $("weekRecapN").textContent = `${es.length} 篇日記 · ${ps.length} 張照片`;
  if (!es.length && !ps.length) {
    $("weekRecapBody").innerHTML = '<div class="empty">這週還沒有日記或照片。</div>';
    return;
  }
  const label = (d) => {
    const x = fromKey(d);
    return `${x.getMonth() + 1}/${x.getDate()}（${wk[x.getDay()]}）`;
  };
  const say = (e) => e.say || e.funny || e.mood || e.food || e.s1 || e.s2 || "";
  const best = es.filter((e) => e.happy).sort((a, b) => b.happy - a.happy)[0];
  $("weekRecapBody").innerHTML =
    `${
      ps.length
        ? `<div class="wall-grid">${ps
            .slice(0, 6)
            .map((p) => photoBtn(p, ""))
            .join("")}` +
          `</div>${ps.length > 6 ? `<div class="hint left-hint">還有 ${ps.length - 6} 張在照片牆</div>` : ""}`
        : ""
    }` +
    `${best ? `<div class="recap-i">${ico("star")}最幸福的一天：${label(best.date)} ${esc(best.by || "")} ${esc(best.happy)}/10</div>` : ""}` +
    `${es.map((e) => `<div class="recap-i"><b>${label(e.date)}</b>${esc(e.by || "")}：${esc(briefText(say(e)).slice(0, 60))}</div>`).join("")}`;
}
$("reviewText").addEventListener("input", () => {
  if (reviewEditing) return;
  const text = $("reviewText").value;
  if (text.trim()) lsSet(REV_DRAFT_KEY, JSON.stringify({ date: key(today()), text }));
  else lsDel(REV_DRAFT_KEY);
});
$("reviewForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  if ($("reviewSave").disabled) return;
  const text = $("reviewText").value.trim();
  if (!text) return;
  const date = key(today()),
    me = myName(),
    id = date + "_" + me,
    doc = { date, by: me, text, at: nowIso() };
  const first = !store.reviews.some((r) => r.id === id),
    partner = store.reviews.some((r) => r.date === date && r.by !== me);
  $("reviewSave").disabled = true;
  try {
    if (db) await commit(xRef("reviews", id).set(doc));
    store.reviews = store.reviews.filter((r) => r.id !== id).concat([{ id, ...doc }]);
    if (!db) saveLocal();
    reviewEditing = false;
    lsDel(REV_DRAFT_KEY);
    $("reviewText").value = "";
    grow($("reviewText"));
    renderAll();
    saveToast(
      !first
        ? "回顧改好了"
        : partner
          ? `兩個人都寫好了！+${SUNDAY_TASK.xp} XP 📝`
          : `寫好了 📝 等對方也寫就 +${SUNDAY_TASK.xp} XP`,
    );
    if (first) notifyPartner("📝 這週回顧", `${me}寫好了這週回顧`, "#quests", "review-" + date);
  } catch (e) {
    toast(NOSAVE);
  }
  $("reviewSave").disabled = false;
});
