// 產生給網站用的壓縮版：book.js＋app.js → app.min.js、style.css → style.min.css（手機下載和解析比較快）。
// 也產生 tools/gas/backup.gs：貼到 Apps Script「戀愛基地 原圖」的完整程式（暗號是 __ROOM_CODE__，要換成真的）。
// 網站的程式拆在 src/ 裡（01-core.js、02-…，照檔名順序接起來就是整份程式，每個檔案是一個功能，見 src/README.md）。
// 平常只改 src/*.js、book.js、style.css；改完執行 node tools/build.mjs（需要 esbuild：npm i --no-save esbuild）。
// 壓縮版開頭記著原始檔的指紋，tools/check.js 會檢查有沒有忘記重新產生。
import { transform } from "esbuild";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const sha = (t) => createHash("sha1").update(t.replace(/\r\n/g, "\n")).digest("hex").slice(0, 12);
const book = readFileSync("book.js", "utf8"),
  // src/ 裡的檔案照檔名順序接起來（中間空一行）：跟以前的一整份 app.js 一模一樣
  app = readdirSync("src")
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map((f) => readFileSync("src/" + f, "utf8"))
    .join("\n"),
  css = readFileSync("style.css", "utf8");
for (const [src, out, loader, finger] of [
  [book + "\n" + app, "app.min.js", "js", "book.js+src/*.js"],
  [css, "style.min.css", "css", "style.css"],
]) {
  const r = await transform(src, { loader, minify: true, charset: "utf8", legalComments: "none" });
  writeFileSync(
    out,
    `/* 自動產生，不要直接改：${finger} 改完執行 node tools/build.mjs · src:${sha(src)} */\n` + r.code,
  );
  console.log(`${out}：${Math.round(src.length / 1024)} KB → ${Math.round(r.code.length / 1024)} KB`);
}
// Apps Script 的程式：src/22-apps-script-orig.js 裡的 GAS_BACKUP_CODE（一段沒有 ${} 的樣板字串）＋ book.js
const m = app.match(/const GAS_BACKUP_CODE = `([\s\S]*?)\n`;/);
const gas = new Function("return `" + m[1] + "\n`;")();
writeFileSync(
  "tools/gas/backup.gs",
  gas + "\n// ===== 回憶冊版面（跟網站同一套，自動產生）=====\n" + book.replace(/^\/\/.*\n/gm, "") + "\n",
);
console.log("tools/gas/backup.gs 產生好了");
