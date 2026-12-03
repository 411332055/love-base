// 讓網站沒網路也打得開：帶版本號的程式和樣式直接用快取秒開，網頁本體優先拿新版、超過 1 秒改用快取
const CACHE = "love-base-v369";
const VER = CACHE.split("-").pop().slice(1);
// 字型（Google Fonts）另外放一個不跟版本號走的快取：中文圓體比較大，更新網站時不用重新下載
const FONT_CACHE = "love-base-fonts-1";
// 狀態列小圖示（白色線條愛心，Android 只看透明度）
const BADGE_ICON = "./icons/badge.png";
// 通知標題不能放圖示，所以把標題前面的表情符號拿掉，改用對應的線條圖示當通知的圖片（跟網站同一套）
const PUSH_IC = {"💌": "notebook", "📝": "pencil", "📷": "camera", "📸": "camera", "🎲": "dice", "💡": "bulb", "🌠": "bulb", "🗓": "calendar", "📅": "calendar", "⏳": "hourglass", "💬": "message", "🔔": "bell", "📦": "cloud", "💾": "cloud", "🎂": "gift", "🎁": "gift", "🎉": "sparkles", "🎊": "sparkles", "🎋": "sparkles", "🤗": "heart", "💞": "heart", "💗": "heart", "💕": "heart", "💝": "heart", "❤": "heart"};
const LEAD_EMO = /^\s*((?:\p{Extended_Pictographic}\uFE0F?\u200d?)+)\s*/u;
function pushLook(title, body) {
  const m = String(title).match(LEAD_EMO);
  const ic = m ? PUSH_IC[m[1].replace(/\uFE0F/g, "").slice(0, 2)] || PUSH_IC[[...m[1]][0]] : null;
  return {
    title: String(title).replace(LEAD_EMO, "").replace(/\s*(?:\p{Extended_Pictographic}\uFE0F?)+\s*$/u, "") || "我們的戀愛遊戲基地",
    body: String(body).replace(LEAD_EMO, "").replace(/\s*(?:\p{Extended_Pictographic}\uFE0F?)+\s*$/u, ""),
    icon: ic ? `./icons/n-${ic}.png` : "./icon-192.png"
  };
}
const SHELL = [
  "./",
  `./style.min.css?v=${VER}`,
  `./app.min.js?v=${VER}`,
  "./questions.json",
  `./manifest.webmanifest?v=${VER}`,
  `./icon-192.png?v=${VER}`,
  `./icon-512.png?v=${VER}`,
  `./apple-touch-icon.png?v=${VER}`
];
const PUSH_ICONS = [BADGE_ICON, ...new Set(Object.values(PUSH_IC).map((ic) => `./icons/n-${ic}.png`))];
const LIBS = [
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"
];

self.addEventListener("install", ev => {
  ev.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // cache:"reload"：不要拿瀏覽器 HTTP 快取裡的舊首頁（GitHub 會快取 10 分鐘），不然新版會裝到舊畫面
    await c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })));
    await Promise.allSettled([
      ...PUSH_ICONS.map((u) => c.add(new Request(u, { cache: "reload" }))),
      ...LIBS.map((u) => c.add(new Request(u, { mode: "no-cors" }))),
    ]);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", ev => {
  ev.waitUntil((async () => {
    // 只清掉舊版本的程式快取（love-base-v數字）；字型和存在手機裡的原圖不清
    for (const k of await caches.keys()) if (k !== CACHE && /^love-base-v\d+$/.test(k)) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", ev => {
  if (ev.request.method !== "GET") return;
  const url = new URL(ev.request.url);
  if (url.origin === self.location.origin) {
    // 帶 ?v= 版本號的檔案內容不會變，直接命中快取秒開，免等網路
    if (url.searchParams.has("v")) {
      ev.respondWith((async () => {
        const c = await caches.open(CACHE);
        const hit = await c.match(ev.request);
        if (hit) return hit;
        try {
          const res = await fetch(ev.request);
          if (res.ok) c.put(ev.request, res.clone());
          return res;
        } catch (e) {
          return (await c.match(ev.request, { ignoreSearch: true })) || Response.error();
        }
      })());
      return;
    }
    ev.respondWith((async () => {
      const c = await caches.open(CACHE);
      // no-cache：每次都跟伺服器確認有沒有新版（沒變只回 304，很快），不會卡在舊首頁
      const net = fetch(new Request(ev.request.url, { cache: "no-cache", credentials: "same-origin" })).then((res) => {
        if (res.ok) c.put(ev.request, res.clone());
        return res;
      });
      ev.waitUntil(net.catch(() => {}));
      // 網路超過 400ms 沒回應就先用手機快取打開，背景照樣抓最新版存起來
      const slow = new Promise((r) => setTimeout(r, 400)).then(() => c.match(ev.request));
      try {
        const res = await Promise.race([net, slow.then((hit) => hit || net)]);
        if (res) return res;
      } catch (e) {}
      try {
        return await net;
      } catch (e) {
        return (await c.match(ev.request, { ignoreSearch: true })) || (await c.match("./")) || Response.error();
      }
    })());
    return;
  }
  const isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (url.pathname.startsWith("/firebasejs/") || isFont) {
    ev.respondWith((async () => {
      const c = await caches.open(isFont ? FONT_CACHE : CACHE);
      const hit = await c.match(ev.request);
      if (hit) return hit;
      try {
        const res = await fetch(ev.request);
        if (res.ok || res.type === "opaque") c.put(ev.request, res.clone());
        return res;
      } catch (e) {
        return Response.error();
      }
    })());
  }
});

self.addEventListener("push", ev => {
  let d = {};
  try {
    d = ev.data ? ev.data.json() : {};
  } catch (e) {
    d = { body: ev.data ? ev.data.text() : "" };
  }
  const look = pushLook(d.title || "我們的戀愛遊戲基地", d.body || "對方有新動態，點開看看吧");
  const title = look.title;
  const body = look.body;
  const url = d.url || "./#today";
  const tag = d.tag || "love-base-push";
  // App 沒開時也在主畫面圖示上亮紅點，打開後網站會換成正確的數字
  let dot = Promise.resolve();
  try {
    if (self.navigator.setAppBadge) dot = self.navigator.setAppBadge().catch(() => {});
  } catch (e) {}
  ev.waitUntil(
    Promise.all([
      dot,
      self.registration.showNotification(title, {
        body,
        icon: look.icon,
        badge: BADGE_ICON,
        tag,
        renotify: true,
        data: { url }
      })
    ])
  );
});

self.addEventListener("notificationclick", ev => {
  ev.notification.close();
  const target = (ev.notification.data && ev.notification.data.url) || "./#today";
  ev.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of list) {
      if ("focus" in c) {
        await c.focus();
        c.postMessage({ type: "nav", url: target });
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(target);
  })());
});
