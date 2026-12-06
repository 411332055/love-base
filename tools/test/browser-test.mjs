// 瀏覽器測試：用假的 Firebase（fake-firebase.js）在模擬手機上把網站跑一遍。
// 不會連到真的資料庫。每次推送 GitHub 會自動跑（.github/workflows/check.yml）。
// 本機執行：npm i playwright && npx playwright install chromium && node tools/test/browser-test.mjs
// 只跑單一模組：node tools/test/browser-test.mjs 01（或 02／03／04／photos 等關鍵字）
// 用 iPhone 的瀏覽器核心跑：npx playwright install webkit && BROWSER=webkit node tools/test/browser-test.mjs
import { browser, server } from "./harness.mjs";
import * as suite01 from "./suites/01-core-flow.mjs";
import * as suite02 from "./suites/02-photos-gestures.mjs";
import * as suite03 from "./suites/03-ui-ux.mjs";
import * as suite04 from "./suites/04-settings-recent.mjs";

let failed = 0;
const ok = (msg) => console.log("✅ " + msg);
const fail = (msg) => {
  failed++;
  console.log("❌ " + msg);
};

// 看得到的東西有沒有超出螢幕右邊（被切掉或可以左右滑）。不看 body.scrollWidth：
// WebKit 會把已經被 overflow-x:clip 切掉的部分、甚至動畫中的舊寬度算進去，數字不準。
// 本來就可以左右滑的照片列（overflow-x 不是 visible 的容器）裡面的東西不算。
const PAST_RIGHT = `(() => {
  const out = [];
  if (document.documentElement.scrollWidth > innerWidth + 1)
    out.push("整頁可以左右滑 " + (document.documentElement.scrollWidth - innerWidth) + "px");
  const inStrip = (e) => {
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement)
      if (getComputedStyle(p).overflowX !== "visible") return true;
    return false;
  };
  const name = (e) => { const c = e.closest("[id]"); return (c ? "#" + c.id + " " : "") + e.tagName.toLowerCase(); };
  for (const e of document.querySelectorAll(".wrap>section.current *")) {
    if (!e.getClientRects().length || getComputedStyle(e).visibility === "hidden" || inStrip(e)) continue;
    const q = e.getBoundingClientRect();
    let right = q.width > 0 ? q.right : 0;
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) {
      const rg = document.createRange();
      rg.selectNodeContents(e);
      right = Math.max(right, rg.getBoundingClientRect().right);
    }
    if (right > innerWidth + 1) out.push(name(e) + " 超出螢幕 " + Math.round(right - innerWidth) + "px「" + e.textContent.trim().slice(0, 12) + "」");
  }
  return [...new Set(out)].slice(0, 4);
})()`;

const SUITES = [
  ["01-core-flow", suite01],
  ["02-photos-gestures", suite02],
  ["03-ui-ux", suite03],
  ["04-settings-recent", suite04],
];

const filters = process.argv.slice(2).map((s) => s.toLowerCase());
const picked = filters.length ? SUITES.filter(([name]) => filters.some((f) => name.includes(f))) : SUITES;
if (!picked.length) {
  console.log("❌ 找不到符合的測試模組：" + process.argv.slice(2).join("、"));
  await browser.close();
  server.close();
  process.exit(1);
}

for (const [name, mod] of picked) {
  if (picked.length < SUITES.length) console.log(`\n── 執行測試模組：${name} ──`);
  await mod.run({ ok, fail, PAST_RIGHT });
}

await browser.close();
server.close();
if (failed) {
  console.log(`\n有 ${failed} 項沒通過`);
  process.exit(1);
}
console.log("\n瀏覽器測試全部通過");
