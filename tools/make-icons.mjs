// 產生 App 圖示、通知圖示（線條風格）。需要 playwright：node tools/make-icons.mjs
// 圖示路徑來自 Tabler Icons（MIT）
import { chromium } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";
const HEART = '<path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/>';
const N = {
  heart: ["#ff2d78", HEART],
  notebook: ["#ff6b9a", '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-11a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1m3 0v18"/><path d="M13 8l2 0"/><path d="M13 12l2 0"/>'],
  camera: ["#30b0c7", '<path d="M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2"/><path d="M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/>'],
  dice: ["#5e5ce6", '<path d="M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z"/><path d="M8.5 8.5l0 .01"/><path d="M12 12l0 .01"/><path d="M15.5 15.5l0 .01"/>'],
  bulb: ["#ff9f0a", '<path d="M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7"/><path d="M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3"/><path d="M9.7 17l4.6 0"/>'],
  calendar: ["#8e7cf0", '<path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/>'],
  hourglass: ["#bf5af2", '<path d="M6.5 7h11"/><path d="M6.5 17h11"/><path d="M6 20v-2a6 6 0 1 1 12 0v2a1 1 0 0 1 -1 1h-10a1 1 0 0 1 -1 -1z"/><path d="M6 4v2a6 6 0 1 0 12 0v-2a1 1 0 0 0 -1 -1h-10a1 1 0 0 0 -1 1z"/>'],
  message: ["#0a84ff", '<path d="M8 9h8"/><path d="M8 13h6"/><path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12z"/>'],
  pencil: ["#34c759", '<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/>'],
  bell: ["#ff3b30", '<path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6"/><path d="M9 17v1a3 3 0 0 0 6 0v-1"/>'],
  cloud: ["#0a84ff", '<path d="M7 18a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1"/><path d="M9 15l3 -3l3 3"/><path d="M12 12l0 9"/>'],
  gift: ["#ee5d93", '<path d="M3 9a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1z"/><path d="M12 8l0 13"/><path d="M19 12v7a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0 -5a4.8 8 0 0 1 4.5 5a4.8 8 0 0 1 4.5 -5a2.5 2.5 0 0 1 0 5"/>'],
  sparkles: ["#e8a800", '<path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z"/>'],
};
const svgOf = (paths, stroke, w = 1.9) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
// App 圖示：深色背景＋粉紅、冰藍兩顆線條愛心重疊（跟原本的兩顆愛心構圖一樣）
const app = (size, safe) => `<div style="width:${size}px;height:${size}px;position:relative;overflow:hidden;
  background:radial-gradient(circle at 52% 48%,#6b2a4a 0%,#3a1630 38%,#160a18 72%,#0d0811 100%)">
  <div style="position:absolute;left:${safe ? 22 : 14}%;top:${safe ? 24 : 18}%;width:${safe ? 46 : 56}%;filter:drop-shadow(0 0 ${size / 40}px rgba(255,92,147,.75))">${svgOf(HEART, "#ff6b9e", 1.5)}</div>
  <div style="position:absolute;left:${safe ? 44 : 44}%;top:${safe ? 42 : 40}%;width:${safe ? 34 : 42}%;filter:drop-shadow(0 0 ${size / 40}px rgba(127,211,255,.8))">${svgOf(HEART, "#8fdcff", 1.6)}</div></div>`;
const tile = (c, paths) => `<div style="width:192px;height:192px;border-radius:44px;background:${c};display:grid;place-items:center">
  <div style="width:118px;height:118px">${svgOf(paths, "#fff", 1.8)}</div></div>`;
const b = await chromium.launch();
const p = await b.newPage();
const shot = async (html, file, w, h, transparent) => {
  await p.setViewportSize({ width: w, height: h });
  await p.setContent(`<style>*{margin:0}svg{display:block;width:100%;height:100%}</style>${html}`);
  writeFileSync(file, await p.screenshot({ omitBackground: !!transparent, clip: { x: 0, y: 0, width: w, height: h } }));
};
mkdirSync("icons", { recursive: true });
await shot(app(512), "icon-512.png", 512, 512);
await shot(app(512, true), "icon-maskable.png", 512, 512);
await shot(app(192), "icon-192.png", 192, 192);
await shot(app(180), "apple-touch-icon.png", 180, 180);
for (const [n, [c, paths]] of Object.entries(N)) await shot(tile(c, paths), `icons/n-${n}.png`, 192, 192, true);
// 狀態列小圖示：Android 只看透明度，用白色線條愛心
await shot(`<div style="width:96px;height:96px;padding:10px;box-sizing:border-box">${svgOf(HEART, "#fff", 2.4)}</div>`, "icons/badge.png", 96, 96, true);
await b.close();
console.log("圖示產生好了");
