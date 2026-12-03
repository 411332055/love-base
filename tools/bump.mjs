// 一鍵安全換版本號：自動把 sw.js、index.html、manifest.webmanifest、news.json、GEMINI.md、HANDOFF.md 一起加 1（無 BOM UTF-8，不會弄壞表情符號）
// 用法：node tools/bump.mjs "這版改了什麼（15 字以內）"
import { readFileSync, writeFileSync } from "node:fs";

const text = (process.argv[2] || "").trim();
if (!text) {
  console.error('用法：node tools/bump.mjs "這版改了什麼（15 字以內）"');
  process.exit(1);
}
const swRaw = readFileSync("sw.js", "utf8");
const m = swRaw.match(/love-base-v(\d+)/);
if (!m) {
  console.error("找不到 sw.js 裡的版本號");
  process.exit(1);
}
const o = Number(m[1]),
  n = o + 1;
const rep = (file, from, to) => {
  const src = readFileSync(file, "utf8");
  const next = src.replaceAll(from, to);
  if (next !== src) writeFileSync(file, next, "utf8");
};
rep("sw.js", `love-base-v${o}`, `love-base-v${n}`);
rep("index.html", `?v=${o}`, `?v=${n}`);
rep("manifest.webmanifest", `?v=${o}`, `?v=${n}`);
rep("GEMINI.md", `是 v${o}）`, `是 v${n}）`);
rep("HANDOFF.md", `，v${o}；`, `，v${n}；`);
writeFileSync("news.json", JSON.stringify({ v: n, text }) + "\n", "utf8");
console.log(`✅ 版本號已從 v${o} 升級到 v${n}（${text}）`);
