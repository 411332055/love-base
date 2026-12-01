// 產生給網站用的壓縮版：app.js → app.min.js、style.css → style.min.css（手機下載和解析比較快）。
// 平常只改 app.js、style.css；改完執行 node tools/build.mjs（需要 esbuild：npm i --no-save esbuild）。
// 壓縮版開頭記著原始檔的指紋，tools/check.js 會檢查有沒有忘記重新產生。
import { transform } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const sha = (t) => createHash("sha1").update(t).digest("hex").slice(0, 12);
for (const [src, out, loader] of [
  ["app.js", "app.min.js", "js"],
  ["style.css", "style.min.css", "css"],
]) {
  const code = readFileSync(src, "utf8");
  const r = await transform(code, { loader, minify: true, charset: "utf8", legalComments: "none" });
  writeFileSync(out, `/* 自動產生，不要直接改：${src} 改完執行 node tools/build.mjs · src:${sha(code)} */\n` + r.code);
  console.log(`${out}：${Math.round(code.length / 1024)} KB → ${Math.round(r.code.length / 1024)} KB`);
}
