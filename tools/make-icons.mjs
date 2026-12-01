// 產生 App 圖示、通知圖示（線條風格）。需要 playwright：node tools/make-icons.mjs
// 圖示路徑來自 Tabler Icons（MIT）
import { chromium } from "playwright";
import { writeFileSync, mkdirSync } from "node:fs";
const HEART = '<path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/>';
const N = {
  heart: ["#ff2d78", HEART],
  notebook: [
    "#ff6b9a",
    '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-11a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1m3 0v18"/><path d="M13 8l2 0"/><path d="M13 12l2 0"/>',
  ],
  camera: [
    "#30b0c7",
    '<path d="M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2"/><path d="M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/>',
  ],
  dice: [
    "#5e5ce6",
    '<path d="M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z"/><path d="M8.5 8.5l0 .01"/><path d="M12 12l0 .01"/><path d="M15.5 15.5l0 .01"/>',
  ],
  bulb: [
    "#ff9f0a",
    '<path d="M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7"/><path d="M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3"/><path d="M9.7 17l4.6 0"/>',
  ],
  calendar: [
    "#8e7cf0",
    '<path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/>',
  ],
  hourglass: [
    "#bf5af2",
    '<path d="M6.5 7h11"/><path d="M6.5 17h11"/><path d="M6 20v-2a6 6 0 1 1 12 0v2a1 1 0 0 1 -1 1h-10a1 1 0 0 1 -1 -1z"/><path d="M6 4v2a6 6 0 1 0 12 0v-2a1 1 0 0 0 -1 -1h-10a1 1 0 0 0 -1 1z"/>',
  ],
  message: [
    "#0a84ff",
    '<path d="M8 9h8"/><path d="M8 13h6"/><path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12z"/>',
  ],
  pencil: ["#34c759", '<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/>'],
  bell: [
    "#ff3b30",
    '<path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6"/><path d="M9 17v1a3 3 0 0 0 6 0v-1"/>',
  ],
  cloud: [
    "#0a84ff",
    '<path d="M7 18a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1"/><path d="M9 15l3 -3l3 3"/><path d="M12 12l0 9"/>',
  ],
  gift: [
    "#ee5d93",
    '<path d="M3 9a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1z"/><path d="M12 8l0 13"/><path d="M19 12v7a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0 -5a4.8 8 0 0 1 4.5 5a4.8 8 0 0 1 4.5 -5a2.5 2.5 0 0 1 0 5"/>',
  ],
  sparkles: [
    "#e8a800",
    '<path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z"/>',
  ],
};
const svgOf = (paths, stroke, w = 1.9) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
// App 圖示：粉紅漸層底＋兩個小角色（寒冰＝白色小冰塊、夏夏＝頭上長小芽的白色小臉）靠在一起，中間上面一顆小愛心，右上角兩顆小亮點
// 小角色的線條跟網站的 face() 一樣（24 格座標），這裡放大擺進 100×100 的畫面
// safe=true 是 Android 的 maskable 版：系統會裁成圓形或圓角，內容縮到中間 78% 以內
const ICE_C = "#2b9fe0",
  LEAF_C = "#1fa457",
  BLUSH = "#ff8fb4";
const pair = (mono) => {
  const st = (c) => (mono ? 'stroke="#fff" fill="none"' : `stroke="${c}" fill="#fff"`),
    ln = (c) => (mono ? 'stroke="#fff"' : `stroke="${c}"`),
    blush = (cx, cy) => (mono ? "" : `<circle cx="${cx}" cy="${cy}" r="1.25" fill="${BLUSH}" stroke="none"/>`);
  const ice =
    `<g transform="translate(5 33) scale(1.95) rotate(-7 12 12)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">` +
    `<path ${st(ICE_C)} d="M7 4.5h10a3 3 0 0 1 3 3v9a3 3 0 0 1 -3 3h-10a3 3 0 0 1 -3 -3v-9a3 3 0 0 1 3 -3z"/>` +
    `<path ${ln(ICE_C)} fill="none" d="M7.3 9c.15 -1.1 .85 -1.8 1.9 -2"/>` +
    blush(8, 14.3) +
    blush(16, 14.3) +
    `<path ${ln(ICE_C)} fill="none" d="M8.6 12.5l1 -1l1 1M13.4 12.5l1 -1l1 1M9.9 15c1.2 1.5 3 1.5 4.2 0"/></g>`;
  const leaf =
    `<g transform="translate(45.5 30) scale(1.95) rotate(7 12 14)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">` +
    `<path ${st(LEAF_C)} d="M6 14.6a6 6 0 1 0 12 0a6 6 0 1 0 -12 0"/>` +
    `<path ${ln(LEAF_C)} fill="none" d="M12 8.6v-2.4"/>` +
    `<path ${mono ? 'stroke="#fff" fill="none"' : `stroke="${LEAF_C}" fill="#7be0a0"`} d="M12 6.3c-.4 -1.9 -1.9 -3.1 -4.1 -3.1c.3 2 1.8 3.2 4.1 3.1zM12 6.3c.4 -1.6 1.8 -2.7 3.6 -2.7c-.3 1.7 -1.6 2.8 -3.6 2.7z"/>` +
    blush(8.3, 16.3) +
    blush(15.7, 16.3) +
    `<path ${ln(LEAF_C)} fill="none" d="M8.8 14.7l1 -1l1 1M13.2 14.7l1 -1l1 1M10.2 16.8c1 1.2 2.6 1.2 3.6 0"/></g>`;
  const heart = `<g transform="translate(41.5 13) scale(.72)"><path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></g>`;
  return ice + leaf + heart;
};
const app = (size, safe) => {
  const k = safe ? 0.78 : 1;
  return `<div style="width:${size}px;height:${size}px;position:relative;overflow:hidden;
  background:radial-gradient(circle at 28% 22%,rgba(255,255,255,.28),transparent 46%),linear-gradient(145deg,#ff8db4 0%,#f4609a 48%,#e83f7a 100%)">
  <svg viewBox="0 0 100 100" style="position:absolute;inset:0;filter:drop-shadow(0 ${size / 70}px ${size / 45}px rgba(150,20,70,.3))"><g transform="translate(${50 - 50 * k} ${52 - 50 * k}) scale(${k})">${pair(false)}</g></svg>
  <div style="position:absolute;left:${50 + (82 - 50) * k}%;top:${50 + (14 - 50) * k}%;width:${size * 0.04 * k}px;height:${size * 0.04 * k}px;border-radius:50%;background:#fff;opacity:.85"></div>
  <div style="position:absolute;left:${50 + (88 - 50) * k}%;top:${50 + (23 - 50) * k}%;width:${size * 0.02 * k}px;height:${size * 0.02 * k}px;border-radius:50%;background:#fff;opacity:.65"></div></div>`;
};
const tile = (
  c,
  paths,
) => `<div style="width:192px;height:192px;border-radius:44px;background:${c};display:grid;place-items:center">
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
// Android 主題圖示（桌面圖示統一顏色時用）：只看透明度，跟 App 圖示同樣兩個小角色（白色線條），留 maskable 的安全邊
await shot(
  `<div style="width:512px;height:512px"><svg viewBox="0 0 100 100" style="width:512px;height:512px"><g transform="translate(11 11.5) scale(.78)">${pair(true)}</g></svg></div>`,
  "icon-mono.png",
  512,
  512,
  true,
);
// 長按 App 圖示跳出來的捷徑（可愛版）：跟 App 圖示同一個粉紅漸層，小角色拿著那個功能的東西
// 日記＝小冰塊＋筆記本、抽題＝小芽臉＋骰子、約會＝愛心日曆＋兩個人、照片牆＝小冰塊＋相機
const BL2 = BLUSH,
  PK = "#e8467f";
const iceAt = (tx, ty, sc, r = 0) =>
  `<g transform="translate(${tx} ${ty}) scale(${sc}) rotate(${r} 12 12)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">` +
  `<path stroke="${ICE_C}" fill="#fff" d="M7 4.5h10a3 3 0 0 1 3 3v9a3 3 0 0 1 -3 3h-10a3 3 0 0 1 -3 -3v-9a3 3 0 0 1 3 -3z"/>` +
  `<path stroke="${ICE_C}" fill="none" d="M7.3 9c.15 -1.1 .85 -1.8 1.9 -2"/>` +
  `<circle cx="8" cy="14.3" r="1.25" fill="${BL2}" stroke="none"/><circle cx="16" cy="14.3" r="1.25" fill="${BL2}" stroke="none"/>` +
  `<path stroke="${ICE_C}" fill="none" d="M8.6 12.5l1 -1l1 1M13.4 12.5l1 -1l1 1M9.9 15c1.2 1.5 3 1.5 4.2 0"/></g>`;
const leafAt = (tx, ty, sc, r = 0) =>
  `<g transform="translate(${tx} ${ty}) scale(${sc}) rotate(${r} 12 14)" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">` +
  `<path stroke="${LEAF_C}" fill="#fff" d="M6 14.6a6 6 0 1 0 12 0a6 6 0 1 0 -12 0"/><path stroke="${LEAF_C}" fill="none" d="M12 8.6v-2.4"/>` +
  `<path stroke="${LEAF_C}" fill="#7be0a0" d="M12 6.3c-.4 -1.9 -1.9 -3.1 -4.1 -3.1c.3 2 1.8 3.2 4.1 3.1zM12 6.3c.4 -1.6 1.8 -2.7 3.6 -2.7c-.3 1.7 -1.6 2.8 -3.6 2.7z"/>` +
  `<circle cx="8.3" cy="16.3" r="1.25" fill="${BL2}" stroke="none"/><circle cx="15.7" cy="16.3" r="1.25" fill="${BL2}" stroke="none"/>` +
  `<path stroke="${LEAF_C}" fill="none" d="M8.8 14.7l1 -1l1 1M13.2 14.7l1 -1l1 1M10.2 16.8c1 1.2 2.6 1.2 3.6 0"/></g>`;
const itemAt = (tx, ty, sc, paths, r = 0, col = PK) =>
  `<g transform="translate(${tx} ${ty}) scale(${sc}) rotate(${r} 12 12)" stroke="${col}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`;
const NOTE = `<path fill="#fff" d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-11a1 1 0 0 1 -1 -1v-16a1 1 0 0 1 1 -1z"/><path fill="none" d="M9 3v18M13 8h2.5M13 12h2.5"/><path fill="${BL2}" stroke="none" d="M14.2 17.6l-1.5 -1.5a.9 .9 0 0 1 1.5 -1.1a.9 .9 0 0 1 1.5 1.1z"/>`,
  DICE = `<path fill="#fff" d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2z"/><circle cx="8.3" cy="8.3" r="1.3" fill="#8e5cf0" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="#8e5cf0" stroke="none"/><circle cx="15.7" cy="15.7" r="1.3" fill="#8e5cf0" stroke="none"/>`,
  CAL = `<path fill="#fff" d="M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2z"/><path fill="${BL2}" stroke="none" d="M6 5h12a2 2 0 0 1 2 2v3h-16v-3a2 2 0 0 1 2 -2z"/><path fill="none" d="M16 3v4M8 3v4M4 10h16"/><path fill="#ff5c93" stroke="none" d="M12 18.6l-2.6 -2.6a1.6 1.6 0 0 1 2.6 -2a1.6 1.6 0 0 1 2.6 2z"/>`,
  CAM = `<path fill="#fff" d="M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2"/><path fill="#d6efff" d="M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><circle cx="17.6" cy="9.6" r=".8" fill="${ICE_C}" stroke="none"/>`;
const CUTE = {
  notebook: iceAt(4, 12, 2.3, -8) + itemAt(40, 36, 2.1, NOTE, 8),
  dice: leafAt(8, 6, 2.45, -6) + itemAt(45, 43, 1.75, DICE, 12, "#7a52d8"),
  calendar: itemAt(28, 4, 1.85, CAL, 0) + iceAt(2, 46, 1.75, -8) + leafAt(52, 44, 1.75, 8),
  camera: iceAt(9, 7, 2.15, -6) + itemAt(35, 41, 2.15, CAM, -8, ICE_C),
};
const shortcut = (n) => `<div style="width:192px;height:192px;position:relative;overflow:hidden;
  background:radial-gradient(circle at 28% 22%,rgba(255,255,255,.28),transparent 46%),linear-gradient(145deg,#ff8db4 0%,#f4609a 48%,#e83f7a 100%)">
  <svg viewBox="0 0 100 100" style="position:absolute;inset:0;filter:drop-shadow(0 3px 5px rgba(150,20,70,.3))">${CUTE[n]}</svg></div>`;
for (const n of ["notebook", "dice", "calendar", "camera"]) await shot(shortcut(n), `icons/s-${n}.png`, 192, 192);
// 狀態列小圖示：Android 只看透明度，用白色線條愛心
await shot(
  `<div style="width:96px;height:96px;padding:10px;box-sizing:border-box">${svgOf(HEART, "#fff", 2.4)}</div>`,
  "icons/badge.png",
  96,
  96,
  true,
);
// iPhone 加到主畫面後打開時的啟動畫面：跟開場動畫同一個背景（底色＋粉色、金色光暈），淺色深色各一套
// [寬, 高, 倍率]（直向、CSS 像素）
const IPH = [
  [440, 956, 3],
  [430, 932, 3],
  [420, 912, 3],
  [402, 874, 3],
  [393, 852, 3],
  [428, 926, 3],
  [390, 844, 3],
  [414, 896, 3],
  [375, 812, 3],
  [414, 896, 2],
  [414, 736, 3],
  [375, 667, 2],
];
mkdirSync("splash", { recursive: true });
for (const [w, h, r] of IPH)
  for (const dark of [0, 1]) {
    await p.setViewportSize({ width: w, height: h });
    const ctx = `<div style="width:${w}px;height:${h}px;background-color:${dark ? "#0d0811" : "#fff5f8"};background-image:radial-gradient(circle at 50% 42%,rgba(255,120,175,.36) 0%,transparent 58%),radial-gradient(circle at 50% 58%,rgba(255,200,115,.28) 0%,transparent 54%)"></div>`;
    const pg = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: r });
    await pg.setContent(`<style>*{margin:0}</style>${ctx}`);
    writeFileSync(
      `splash/${w}x${h}@${r}${dark ? "-d" : ""}.jpg`,
      await pg.screenshot({ type: "jpeg", quality: 84, clip: { x: 0, y: 0, width: w, height: h } }),
    );
    await pg.close();
  }
console.log(
  IPH.flatMap(([w, h, r]) =>
    [0, 1].map(
      (d) =>
        `<link rel="apple-touch-startup-image" media="${d ? "(prefers-color-scheme: dark) and " : "(prefers-color-scheme: light) and "}(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r})" href="splash/${w}x${h}@${r}${d ? "-d" : ""}.jpg?v=VER">`,
    ),
  ).join("\n"),
);
await b.close();
console.log("圖示產生好了");
