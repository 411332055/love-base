// 測試共用的環境：小型網站伺服器、假資料、模擬手機。browser-test.mjs、audit.mjs、snap.mjs 都用這一份。
// 用 BROWSER=webkit 換成 iPhone 的瀏覽器核心（要先 npx playwright install webkit）。
import { chromium, webkit } from "playwright";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const FAKE = readFileSync(join(ROOT, "tools/test/fake-firebase.js"), "utf8");
export const ROOM = "test-only-123";
export const JPG =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA0JCgsKCA0LCgsODg0PEyAVExISEyccHhcgLikxMC4pLSwzOko+MzZGNywtQFdBRkxOUlNSMj5aYVpQYEpRUk//2wBDAQ4ODhMREyYVFSZPNS01T09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT0//wAARCAAMABADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDTooopnvn/2Q==";
export const SECTIONS = [
  "today",
  "quests",
  "photos",
  "ladder",
  "calendar",
  "wishes",
  "draw",
  "memories",
  "book",
  "tools",
  "rules",
];

// ---- 小型靜態伺服器 ----
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
};
export const server = createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const f = join(ROOT, p === "/" ? "index.html" : p);
  if (!f.startsWith(ROOT) || !existsSync(f)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }).end(readFileSync(f));
}).listen(0);
export const BASE = `http://localhost:${server.address().port}/index.html`;

// ---- 假資料：最近 20 天，兩個人都有寫日記、傳照片 ----
export const pad = (n) => String(n).padStart(2, "0");
export const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function seed(now = new Date()) {
  const s = {},
    R = `rooms/${ROOM}/`,
    put = (c, id, d) => ((s[R + c] = s[R + c] || {})[id] = d);
  for (let i = 1; i <= 20; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dk = keyOf(d),
      at = d.toISOString();
    for (const by of ["寒冰", "夏夏"]) {
      put("diary", `d${i}${by}`, {
        date: dk,
        by,
        mood: "開心",
        food: "拉麵",
        funny: "",
        say: "謝謝你 💕",
        happy: (i % 10) + 1,
        s1: "",
        s2: "",
        at,
      });
      put("done", `x~wrote~${dk}_${by}`, { date: dk, by, at });
      put("photos", `${dk}_${by}`, { date: dk, by, th: JPG, cap: "", at });
      put("pics", `${dk}_${by}`, { img: JPG, date: dk, by });
      put("done", `x~bonus~${dk}_${by}`, { date: dk, xp: 5, by, at });
    }
  }
  put("done", "x~wishes~w1", {
    text: "一起去看日出",
    cat: "go",
    done: false,
    doneDate: "",
    by: "夏夏",
    at: now.toISOString(),
  });
  put("done", "x~birthdays~寒冰", { m: 3, d: 14 });
  const prevD = keyOf(new Date(now - 864e5));
  put("done", "x~rounds~r0", { q: "最想一起去哪裡旅行？", day: prevD, by: "寒冰", at: now.toISOString() });
  put("done", "x~answers~a0a", { round: "r0", text: "想去北海道看雪", by: "寒冰", at: now.toISOString() });
  put("done", "x~answers~a0b", { round: "r0", text: "我想去京都旅行", by: "夏夏", at: now.toISOString() });
  return s;
}

export const ENGINE = process.env.BROWSER === "webkit" ? "webkit" : "chromium";
console.log(
  `（瀏覽器核心：${ENGINE === "webkit" ? "WebKit，跟 iPhone Safari 一樣" : "Chromium，跟 Android Chrome 一樣"}）`,
);
export const browser = await (ENGINE === "webkit" ? webkit : chromium).launch();
export async function phone({
  theme = "dark",
  name = "寒冰",
  width = 390,
  extra = null,
  keepSplash = false,
  still = false, // 截圖比對用：關掉動畫（每次截出來才會一模一樣）
  desktop = false, // 電腦（滑鼠、1280 寬）：沒有觸控
  scale = undefined, // 螢幕密度（看照片糊不糊用 3）
} = {}) {
  const ctx = await browser.newContext({
    reducedMotion: still ? "reduce" : "no-preference",
    viewport: desktop ? { width: 1280, height: 860 } : { width, height: 844 },
    deviceScaleFactor: scale,
    isMobile: !desktop,
    hasTouch: !desktop,
    colorScheme: theme,
    serviceWorkers: "block",
    acceptDownloads: true,
  });
  const page = await ctx.newPage();
  // 截圖比對：時間停在今天中午（假資料也用這個時間）、亂數每次都一樣、不顯示輸入框的游標
  const noon = new Date();
  noon.setHours(12, 0, 0, 0);
  if (still) {
    await page.clock.setFixedTime(noon);
    await page.addInitScript(() => {
      let x = 12345;
      Math.random = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
      addEventListener("DOMContentLoaded", () => {
        const st = document.createElement("style");
        st.textContent = "*{caret-color:transparent!important}";
        document.head.append(st);
      });
    });
  }
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route(/gstatic\.com/, (r) =>
    r.fulfill({ contentType: "text/javascript", body: r.request().url().includes("app-compat") ? FAKE : "" }),
  );
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ body: "" }));
  await page.addInitScript(
    ([sd, room, n, ks]) => {
      if (location.protocol === "about:") return; // 空白頁不用設定
      window.__SEED = sd;
      localStorage.setItem("love-base-room", room);
      localStorage.setItem("love-base-name", n);
      localStorage.setItem("love-base-seen", "9999");
      // 特別日子（第 30 天、生日…）的慶祝卡片也當作看過，不然那天跑測試會被擋住
      const d = new Date(),
        p2 = (v) => String(v).padStart(2, "0");
      localStorage.setItem("love-base-party-day", `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`);
      localStorage.setItem(
        "love-base-badges",
        '["diary-1","diary-50","diary-200","photo-1","photo-100","photo-500","streak-7","streak-30","streak-100","round-10","round-50","wish-1","wish-10","date-1","cap-1","hug-10","day-100","day-365"]',
      ); // 徽章都算看過，不跳慶祝卡片擋住按鈕
      // 開場動畫一天只播一次：測試預設當作今天已經播過（keepSplash 時才測第一次打開）
      if (!ks && !sessionStorage.getItem("t-splash"))
        localStorage.setItem("love-base-splash", new Date().toDateString());
      if (ks && !sessionStorage.getItem("t-splash")) {
        localStorage.removeItem("love-base-splash");
        sessionStorage.setItem("t-splash", "1");
      }
    },
    [extra ? extra(seed(still ? noon : undefined)) : seed(still ? noon : undefined), ROOM, name, keepSplash],
  );
  return { ctx, page, errors };
}
export const go = async (page, sec) => {
  await page.evaluate((s) => (location.hash = s), sec);
  await page.waitForTimeout(350);
  // 換頁動畫直接跳到結束再量（GitHub 上的 WebKit 沒有畫面，動畫時間幾乎不會走，
  // 停在「滑進來到一半」會多量出幾十 px；真的手機上 0.26 秒就跑完了）
  await page.evaluate(() =>
    document.getAnimations().forEach((a) => {
      if (a.effect?.getTiming().iterations !== Infinity) a.finish();
    }),
  );
};
