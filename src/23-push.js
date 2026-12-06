/* ===== 手機推播通知（Web Push + Google Apps Script 免綁卡轉發） ===== */
const GAS_PUSH_CODE = `// 只轉發到手機推播服務（Google、Apple、Mozilla、Microsoft），其他網址一律拒絕，
// 避免這個公開的網址被別人拿去當免費轉發站。
var PUSH_HOSTS = /^https:\\/\\/([a-z0-9-]+\\.)*(fcm\\.googleapis\\.com|android\\.googleapis\\.com|push\\.apple\\.com|push\\.services\\.mozilla\\.com|notify\\.windows\\.com)\\//i;
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (!d || typeof d.endpoint !== "string" || !PUSH_HOSTS.test(d.endpoint) ||
        typeof d.body !== "string" || d.body.length > 8000 || typeof d.auth !== "string" || d.auth.indexOf("vapid ") !== 0) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, code: 400, error: "not a push endpoint" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var res = UrlFetchApp.fetch(d.endpoint, {
      method: "post",
      contentType: "application/octet-stream",
      headers: {
        Authorization: d.auth,
        TTL: "86400",
        Urgency: "high",
        "Content-Encoding": "aes128gcm"
      },
      payload: Utilities.base64Decode(d.body),
      muteHttpExceptions: true
    });
    var code = res.getResponseCode();
    return ContentService.createTextOutput(
      JSON.stringify({ ok: code >= 200 && code < 300, code: code })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}`;

const pushEnc = new TextEncoder();
function b64Std(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
function b64u(buf) {
  return b64Std(buf instanceof Uint8Array ? buf : new Uint8Array(buf))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
function unb64u(str) {
  const pad = (str + "===".slice((str.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(pad),
    out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function concatBytes(...arrs) {
  const out = new Uint8Array(arrs.reduce((n, a) => n + a.length, 0));
  let o = 0;
  for (const a of arrs) {
    out.set(a, o);
    o += a.length;
  }
  return out;
}
async function hmacSha256(keyBytes, dataBytes) {
  const k = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, dataBytes));
}
function pushDevId(ep) {
  let h1 = 0x811c9dc5,
    h2 = 0x01000193;
  for (let i = 0; i < ep.length; i++) {
    const c = ep.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return "s_" + h1.toString(36) + h2.toString(36);
}
const DEFAULT_PUSH_URL =
  "https://script.google.com/macros/s/AKfycbyPCIzLMIvBQhkVTLGxBsjhdOy4QSxTsVPneXfXC3zhIkIZ5sL71C3ZdJiZB-wQVBXROQ/exec";
const BADGE_ICON = "./icons/badge.png"; // 狀態列小圖示：白色線條愛心
function pushCfg() {
  return store.push.find((x) => x.id === "cfg");
}
function pushUrl() {
  return pushCfg()?.url || DEFAULT_PUSH_URL;
}
function pushSubs() {
  return store.push.filter((x) => x.id !== "cfg" && x.ep && x.p256dh && x.auth);
}
async function ensurePushCfg(newUrl) {
  let cfg = pushCfg();
  if (cfg && cfg.pub && cfg.x && cfg.y && cfg.d) {
    if (typeof newUrl === "string" && newUrl !== (cfg.url || "")) {
      cfg.url = newUrl;
      if (db) await commit(xRef("push", "cfg").update({ url: newUrl, at: nowIso() }));
      else saveLocal();
    }
    return cfg;
  }
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
  const pub = b64u(concatBytes(new Uint8Array([4]), unb64u(jwk.x), unb64u(jwk.y)));
  const doc = {
    url: typeof newUrl === "string" ? newUrl : cfg?.url || DEFAULT_PUSH_URL,
    pub,
    x: jwk.x,
    y: jwk.y,
    d: jwk.d,
    at: nowIso(),
  };
  if (db) await commit(xRef("push", "cfg").set(doc));
  store.push = store.push.filter((x) => x.id !== "cfg").concat([{ id: "cfg", ...doc }]);
  if (!db) saveLocal();
  return store.push.find((x) => x.id === "cfg");
}
async function vapidAuth(cfg, endpoint) {
  const privKey = await crypto.subtle.importKey(
    "jwk",
    { kty: "EC", crv: "P-256", x: cfg.x, y: cfg.y, d: cfg.d, ext: true },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const head = b64u(pushEnc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(
    pushEnc.encode(
      JSON.stringify({
        aud: new URL(endpoint).origin,
        exp: Math.floor(Date.now() / 1000) + 43200,
        sub: "mailto:lovebase@example.com",
      }),
    ),
  );
  const sig = b64u(
    await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, privKey, pushEnc.encode(head + "." + body)),
  );
  return `vapid t=${head}.${body}.${sig}, k=${cfg.pub}`;
}
async function encryptPushBody(subDoc, payloadObj) {
  const uaPub = unb64u(subDoc.p256dh),
    auth = unb64u(subDoc.auth);
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const asKP = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", asKP.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, asKP.privateKey, 256));
  const prkKey = await hmacSha256(auth, shared);
  const ikm = await hmacSha256(
    prkKey,
    concatBytes(pushEnc.encode("WebPush: info\0"), uaPub, asPub, new Uint8Array([1])),
  );
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmacSha256(salt, ikm);
  const cek = (
    await hmacSha256(prk, concatBytes(pushEnc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))
  ).slice(0, 16);
  const nonce = (
    await hmacSha256(prk, concatBytes(pushEnc.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))
  ).slice(0, 12);
  const plain = concatBytes(pushEnc.encode(JSON.stringify(payloadObj)), new Uint8Array([2]));
  const cekKey = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, cekKey, plain));
  return b64Std(concatBytes(salt, new Uint8Array([0, 0, 16, 0, 65]), asPub, ct));
}
const PUSH_CATS = [
  ["hug", "想你與抱抱"],
  ["diary", "日記與膠囊"],
  ["photo", "新照片"],
  ["reply", "回應與表情"],
  ["date", "約會與願望"],
  ["draw", "每日抽題"],
];
function pushCatOf(tag) {
  const t = String(tag || "");
  if (t.startsWith("hug-")) return "hug";
  if (t.startsWith("photo-") || t.startsWith("dphoto-")) return "photo";
  if (t.startsWith("reply-") || t.startsWith("ph-reply-") || t.startsWith("react-")) return "reply";
  if (t.startsWith("date-") || t.startsWith("wish-")) return "date";
  if (t.startsWith("draw-")) return "draw";
  if (t.startsWith("diary-") || t.startsWith("review-") || t.startsWith("cap-")) return "diary";
  return "";
}
function mutedCatsOf(name) {
  const m = store.prefs.find((x) => x.id === name)?.mute;
  return Array.isArray(m) ? m : [];
}
async function sendPush(payloadObj, target = "partner") {
  const cfg = pushCfg(),
    url = pushUrl();
  if (!cfg || !url || !cfg.pub || !cfg.d) return { sent: 0, reason: "no-url" };
  const me = myName(),
    cat = pushCatOf(payloadObj?.tag);
  const targets = pushSubs().filter(
    (s) => (target === "all" || (s.by && s.by !== me)) && (!cat || !mutedCatsOf(s.by).includes(cat)),
  );
  if (!targets.length) return { sent: 0, reason: "no-sub" };
  let sent = 0;
  await Promise.all(
    targets.map(async (s) => {
      const sendOnce = async () => {
        const auth = await vapidAuth(cfg, s.ep);
        const body = await encryptPushBody(s, payloadObj);
        const res = await fetch(url, {
          method: "POST",
          body: JSON.stringify({ endpoint: s.ep, auth, body }),
        });
        const j = await res.json().catch(() => null);
        if (j && (j.code === 404 || j.code === 410)) {
          store.push = store.push.filter((x) => x.id !== s.id);
          if (db)
            xRef("push", s.id)
              .delete()
              .catch(() => {});
          return "gone";
        }
        if (res.ok && (!j || j.ok)) {
          sent++;
          return "ok";
        }
        return "retry";
      };
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const st = await sendOnce();
          if (st === "ok" || st === "gone") break;
        } catch (e) {}
        if (attempt === 0 && navigator.onLine) await new Promise((r) => setTimeout(r, 2500));
        else break;
      }
    }),
  );
  return { sent };
}
const pendingPushes = [];
function flushPendingPushes() {
  if (!navigator.onLine || !pendingPushes.length) return;
  const list = pendingPushes.splice(0, pendingPushes.length);
  list.forEach((p) => sendPush(p, "partner").catch(() => {}));
}
function notifyPartner(title, body, hash = "#today", tag = "love-base", waitP = lastCommitP) {
  if (!db) return;
  const payload = { title, body, url: "./" + hash, tag };
  const fire = () => {
    if (!navigator.onLine) {
      const i = pendingPushes.findIndex((x) => x.tag === tag);
      if (i >= 0) pendingPushes[i] = payload;
      else pendingPushes.push(payload);
      if (pendingPushes.length > 5) pendingPushes.shift();
      return;
    }
    sendPush(payload, "partner").catch(() => {});
  };
  if (waitP && typeof waitP.then === "function") {
    waitP.then(fire, () => {});
  } else {
    fire();
  }
}
// 訂閱這台裝置的推播並登記到資料庫（同一個人同一種裝置的舊登記一起清掉）
async function linkPushSub(reg, sub) {
  const cfg = await ensurePushCfg();
  if (sub) {
    const oldDoc = pushSubs().find((s) => s.ep === sub.endpoint);
    if (!oldDoc || oldDoc.pub !== cfg.pub) {
      await sub.unsubscribe().catch(() => {});
      sub = null;
    }
  }
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: unb64u(cfg.pub),
    });
  }
  const j = sub.toJSON(),
    id = pushDevId(j.endpoint),
    dev = isIOS ? "iPhone" : /Android/i.test(navigator.userAgent) ? "Android" : "電腦",
    doc = {
      by: myName(),
      ep: j.endpoint,
      p256dh: j.keys.p256dh,
      auth: j.keys.auth,
      dev,
      pub: cfg.pub,
      at: nowIso(),
    };
  const stale = pushSubs().filter((x) => x.id !== id && x.by === myName() && x.dev === dev);
  stale.forEach((x) =>
    xRef("push", x.id)
      .delete()
      .catch(() => {}),
  );
  await commit(xRef("push", id).set(doc));
  const staleIds = new Set(stale.map((x) => x.id));
  store.push = store.push.filter((x) => x.id !== id && !staleIds.has(x.id)).concat([{ id, ...doc }]);
  curSubEp = j.endpoint;
  return { dev, id };
}
// 重新安裝 App、換手機、瀏覽器換了訂閱時：只要這台已經允許過通知，打開網站就自動重新連上
let autoLinkTried = false;
async function autoLinkPush() {
  if (autoLinkTried || !db || !dataReady) return;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return;
  if (isIOS && !isStandalone()) return;
  if (Notification.permission !== "granted") return;
  const cfg = pushCfg();
  if (!cfg || !cfg.pub) return;
  autoLinkTried = true;
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    const mine = sub && pushSubs().find((s) => s.ep === sub.endpoint && s.by === myName() && s.pub === cfg.pub);
    if (mine) return;
    await linkPushSub(reg, sub);
    toast("這台手機的通知自動連上了 🔔");
    renderPush();
    renderPushNudge();
  } catch (e) {}
}
// 這台手機還沒開通知（例如重新安裝後權限被清掉）：今天頁提醒，點一下就開；按「之後再說」隔 7 天
const PUSH_SNOOZE = "love-base-push-snooze";
function renderPushNudge() {
  const ok = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window,
    perm = ok ? Notification.permission : "",
    linked = !!(curSubEp && pushSubs().some((s) => s.ep === curSubEp && s.by === myName())),
    show = !!(
      ok &&
      db &&
      dataReady &&
      !(isIOS && !isStandalone()) &&
      perm !== "granted" &&
      !linked &&
      Date.now() >= (+lsGet(PUSH_SNOOZE) || 0)
    );
  setNudge(
    "pushNudge",
    show,
    perm === "denied"
      ? "這台手機的通知被關掉了，對方的新動態收不到：到手機設定把這個 App 的通知打開"
      : "這台手機的通知還沒開，對方寫日記、傳照片時收不到",
    "pushBox",
    perm === "denied" ? "看說明" : "開啟通知",
    "之後再說",
    () => {
      lsSet(PUSH_SNOOZE, Date.now() + 7 * 864e5);
      renderPushNudge();
    },
    perm === "denied"
      ? null
      : (ev) => {
          ev.preventDefault();
          $("pushToggle").click();
          setTimeout(renderPushNudge, 4000);
        },
  );
}
let curSubEp = "";
async function checkLocalSub() {
  try {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return "";
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg ? await reg.pushManager.getSubscription() : null;
    curSubEp = sub ? sub.endpoint : "";
  } catch (e) {
    curSubEp = "";
  }
  return curSubEp;
}
const pushMsg = (t) => ($("pushMsg").textContent = t);
function paintPushCats() {
  const box = $("pushCats");
  if (!box) return;
  const me = myName(),
    muted = mutedCatsOf(me);
  box.innerHTML = PUSH_CATS.map(
    ([k, label]) =>
      `<button type="button" class="chip" data-pcat="${k}" aria-pressed="${!muted.includes(k)}">${label}</button>`,
  ).join(""); // esc-ok: PUSH_CATS 是固定的字
  box.querySelectorAll("[data-pcat]").forEach(
    (b) =>
      (b.onclick = async () => {
        if (!db) return toast("要先連上雲端才能設定");
        const k = b.dataset.pcat,
          cur = mutedCatsOf(me),
          on = !cur.includes(k),
          next = on ? [...cur, k] : cur.filter((x) => x !== k),
          old = store.prefs.find((x) => x.id === me),
          before = old ? { ...old, mute: Array.isArray(old.mute) ? [...old.mute] : old.mute } : null;
        if (old) old.mute = next;
        else store.prefs.push({ id: me, mute: next });
        paintPushCats();
        sliderTick();
        try {
          await commit(xRef("prefs", me).set({ mute: next, by: me, at: nowIso() }, { merge: true }));
          const label = PUSH_CATS.find((x) => x[0] === k)?.[1] || "這類通知";
          toast(on ? `已暫停接收「${label}」通知` : `已開啟接收「${label}」通知`);
        } catch (e) {
          store.prefs = store.prefs.filter((x) => x.id !== me);
          if (before) store.prefs.push(before);
          paintPushCats();
          toast(NOSAVE);
        }
      }),
  );
}
async function renderPush() {
  paintEve();
  paintPushCats();
  const url = pushUrl(),
    hasUrl = !!url,
    subs = pushSubs(),
    ep = await checkLocalSub(),
    mySub = ep ? subs.find((s) => s.ep === ep && s.by === myName()) : null;
  $("pushState").textContent = mySub ? "已開啟" : "未開啟";
  $("pushToggle").innerHTML = ico("bell") + (mySub ? "關閉這台裝置的通知" : "在這台裝置開啟通知");
  $("pushToggle").className = mySub ? "btn ghost" : "btn";
  $("pushTest").hidden = !subs.length || !hasUrl;
  $("pushUrlSt").innerHTML = hasUrl ? ico("check") + "已設定" : "尚未設定";
  if (document.activeElement !== $("pushUrl")) $("pushUrl").value = url;
  if (!renderPush.inited) {
    renderPush.inited = true;
    $("pushSetup").open = !hasUrl;
  }
  $("pushDevices").textContent = subs.length
    ? "已開啟通知的裝置：" + subs.map((s) => `${s.by}（${s.dev || "裝置"}）`).join("、")
    : "目前還沒有裝置開啟通知。";
}
$("pushCopyCode").onclick = async () => {
  await copyText(GAS_PUSH_CODE);
  toast("郵差程式碼複製好了 📋");
};
$("pushUrlSave").onclick = async () => {
  if (!db) {
    pushMsg("要連上伺服器才能儲存網址。");
    return;
  }
  const u = $("pushUrl").value.trim();
  if (u && !/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/i.test(u)) {
    pushMsg("網址格式看起來不對，請貼上結尾是 /exec 的 Google 網頁應用程式網址。");
    return;
  }
  $("pushUrlSave").disabled = true;
  try {
    await ensurePushCfg(u);
    $("pushSetup").open = !u;
    pushMsg(u ? "推播郵差網址存好了！兩個人會自動共用這個設定。" : "已清除網址。");
    toast(u ? "郵差網址存好了 🔔" : "已清除網址");
    renderPush();
  } catch (e) {
    pushMsg(NOSAVE);
  }
  $("pushUrlSave").disabled = false;
};
$("pushToggle").onclick = async () => {
  if (!db) {
    pushMsg("要連上伺服器才能開啟通知。");
    return;
  }
  if (isIOS && !isStandalone()) {
    pushMsg("iPhone 請先按 Safari 下方的分享按鈕 →「加入主畫面」，再從桌面上的基地圖示點進來開啟通知喔！");
    return;
  }
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    pushMsg("這個瀏覽器不支援推播通知，Android 請用 Chrome，iPhone 請加到主畫面後打開。");
    return;
  }
  const b = $("pushToggle");
  b.disabled = true;
  pushMsg("處理中…");
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    const existing = sub ? pushSubs().find((s) => s.ep === sub.endpoint && s.by === myName()) : null;
    if (existing) {
      await sub.unsubscribe().catch(() => {});
      store.push = store.push.filter((x) => x.id !== existing.id);
      await commit(xRef("push", existing.id).delete());
      curSubEp = "";
      pushMsg("已關閉這台裝置的通知。");
      toast("通知已關閉 🔕");
      renderPush();
      b.disabled = false;
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") {
      pushMsg("通知權限被拒絕了，請到瀏覽器或手機設定裡把這個網站的「通知」打開。");
      b.disabled = false;
      return;
    }
    const { dev } = await linkPushSub(reg, sub);
    const cfg = pushCfg() || {};
    reg
      .showNotification("戀愛基地通知已開啟", {
        body: `${myName()}的${dev}已經準備好接收對方的新動態囉`,
        icon: "./icons/n-bell.png",
        badge: BADGE_ICON,
        tag: "love-base-welcome",
      })
      .catch(() => {});
    pushMsg(
      cfg.url
        ? "這台裝置的通知開啟了！可以按「發測試通知」試試看。"
        : "這台裝置已開啟通知！接著展開下方「設定推播小郵差」貼上網址就能跨手機推播。",
    );
    toast("這台裝置的通知開啟了 🔔");
    renderPush();
  } catch (e) {
    pushMsg("開啟失敗，請確認已連上網路且網址是用 https 打開。");
  }
  b.disabled = false;
};
$("pushTest").onclick = async () => {
  const b = $("pushTest");
  b.disabled = true;
  pushMsg("正在發送測試通知…");
  try {
    const r = await sendPush(
      {
        title: "🔔 戀愛基地測試通知",
        body: `${myName()}按了測試通知，推播設定成功囉 💞`,
        url: "./#today",
        tag: "love-base-test-" + Date.now(),
      },
      "all",
    );
    pushMsg(
      r.sent
        ? `已發送給 ${r.sent} 台裝置！幾秒內手機就會跳出通知。`
        : "沒有送出成功，請確認推播郵差網址有沒有部署為「所有人皆可存取」。",
    );
    if (r.sent) toast("測試通知送出了 📨");
  } catch (e) {
    pushMsg("發送失敗，請確認網路與推播郵差網址。");
  }
  b.disabled = false;
  renderPush();
};
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", (ev) => {
    if (ev.data && ev.data.type === "nav" && ev.data.url) {
      const h = ev.data.url.split("#")[1] || "today";
      openFor(h);
      history.replaceState(null, "", "#" + h);
      reconnect();
    }
  });
}
