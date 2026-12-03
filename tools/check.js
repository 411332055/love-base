// 自動檢查：每次推送到 GitHub 都會跑。用 node tools/check.js 也能在自己電腦上跑。
// 任何一項沒過就結束並回傳錯誤，GitHub 上那筆提交會出現紅色叉叉。
const fs = require("fs");
const { execSync } = require("child_process");
// 網站的程式拆在 src/ 裡，照檔名順序接起來就是整份（跟 tools/build.mjs 一樣的接法）
const SRC = fs
  .readdirSync("src")
  .filter((f) => f.endsWith(".js"))
  .sort()
  .map((f) => "src/" + f);
const APP = SRC.map((f) => fs.readFileSync(f, "utf8")).join("\n");
let bad = 0;
const ok = (msg) => console.log("✅ " + msg);
const fail = (msg) => {
  console.log("❌ " + msg);
  bad++;
};

// 1. 程式語法
for (const f of [...SRC, "book.js", "sw.js", "tools/remind.mjs"]) {
  try {
    execSync(`node --check ${f}`, { stdio: "pipe" });
    ok(`${f} 語法正確`);
  } catch (e) {
    fail(`${f} 有語法錯誤：\n${String(e.stderr || e.message).slice(0, 600)}`);
  }
}

// 2. 題庫格式、每月題數不少於天數、沒有重複（含 src/01-core.js 內建題庫）
try {
  const q = JSON.parse(fs.readFileSync("questions.json", "utf8"));
  const all = [];
  for (const [k, v] of Object.entries(q)) {
    const [y, m] = k.split("-").map(Number);
    const days = new Date(y, m, 0).getDate();
    if (!/^\d{4}-\d{2}$/.test(k) || !Array.isArray(v.q)) fail(`questions.json 的 ${k} 格式不對`);
    else if (v.q.length < days) fail(`questions.json 的 ${k} 只有 ${v.q.length} 題，少於 ${days} 天`);
    if (Array.isArray(v.q) && v.q.some((x) => typeof x !== "string" || !x.trim()))
      fail(`questions.json 的 ${k} 有空白題目`);
    all.push(...(v.q || []));
  }
  const baseM = APP.match(/const QUESTIONS\s*=\s*(\[[\s\S]*?\n\]);/);
  const baseQ = baseM ? Function("return " + baseM[1])() : [];
  const combined = [...all, ...baseQ];
  const dup = combined.filter((x, i) => combined.indexOf(x) !== i);
  if (dup.length) fail(`題庫有重複的題目：${[...new Set(dup)].slice(0, 3).join("、")}`);
  const months = Object.keys(q).sort();
  ok(`questions.json 格式正確（${months[0]} 到 ${months[months.length - 1]}）`);
  // 題庫快用完時提醒（不算失敗）
  const now = new Date(),
    soon = new Date(now.getFullYear(), now.getMonth() + 2, 1),
    need = `${soon.getFullYear()}-${String(soon.getMonth() + 1).padStart(2, "0")}`;
  if (months[months.length - 1] < need) console.log(`⚠️ 題庫只寫到 ${months[months.length - 1]}，該補新的月份了`);
} catch (e) {
  fail("questions.json 不是正確的 JSON：" + e.message);
}
try {
  JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));
  ok("manifest.webmanifest 格式正確");
} catch (e) {
  fail("manifest.webmanifest 不是正確的 JSON：" + e.message);
}

// 3. 版本號一致：sw.js 的 CACHE、index.html 和 manifest 裡的 ?v=
const sw = (fs.readFileSync("sw.js", "utf8").match(/love-base-v(\d+)/) || [])[1];
const vers = new Set(
  [
    ...(fs.readFileSync("index.html", "utf8") + fs.readFileSync("manifest.webmanifest", "utf8")).matchAll(/\?v=(\d+)/g),
  ].map((m) => m[1]),
);
if (!sw) fail("sw.js 找不到 CACHE 版本號");
else if (vers.size !== 1 || !vers.has(sw))
  fail(`版本號不一致：sw.js 是 v${sw}，index.html／manifest 是 ${[...vers].map((v) => "v" + v).join("、")}`);
else ok(`版本號一致（v${sw}）`);

// 3b. news.json 版本號跟 sw.js 一致、文字有寫（手機跳「有新版」吊牌時會顯示這句）
try {
  const news = JSON.parse(fs.readFileSync("news.json", "utf8"));
  if (String(news.v) !== sw) fail(`news.json 的版本號是 v${news.v}，跟 sw.js（v${sw}）不一樣`);
  else if (typeof news.text !== "string" || !news.text.trim()) fail("news.json 沒有寫這版改了什麼（text）");
  else ok(`news.json 版本號一致（v${news.v}：${news.text}）`);
} catch (e) {
  fail("news.json 不是正確的 JSON：" + e.message);
}

// 3c. style.css 的「系統深色」與「手動深色」兩套顏色變數要完全一致（免得改顏色漏改一邊）
{
  const cssRaw = fs.readFileSync("style.css", "utf8");
  const sysM = cssRaw.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root[^{]*\{([^}]+)\}/);
  const manM = cssRaw.match(/:root\[data-theme="dark"\]\s*\{([^}]+)\}/);
  const readVars = (s) => {
    const m = new Map();
    for (const x of (s || "").matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) m.set(x[1], x[2].trim());
    return m;
  };
  if (!sysM || !manM) fail("style.css 找不到系統深色或手動深色變數區塊");
  else {
    const vSys = readVars(sysM[1]),
      vMan = readVars(manM[1]);
    const onlySys = [...vSys.keys()].filter((k) => !vMan.has(k));
    const onlyMan = [...vMan.keys()].filter((k) => !vSys.has(k));
    const diff = [...vSys.keys()].filter((k) => vMan.has(k) && vSys.get(k) !== vMan.get(k));
    if (onlySys.length || onlyMan.length || diff.length) {
      const msg = [
        onlySys.length ? `只在系統深色：${onlySys.join("、")}` : "",
        onlyMan.length ? `只在手動深色：${onlyMan.join("、")}` : "",
        diff.length ? `數值不同：${diff.join("、")}` : "",
      ].filter(Boolean);
      fail("style.css 兩套深色變數不同步（系統深色與手動深色都要改）：" + msg.join("；"));
    } else ok(`style.css 系統深色與手動深色變數一致（${vSys.size} 個）`);
  }
}

// 4. 改了網站檔案卻沒有加版本號（跟上一筆提交比）
try {
  const changed = execSync("git diff --name-only HEAD~1 HEAD", { stdio: "pipe" }).toString().split("\n");
  const site = ["index.html", "style.css", "book.js", "app.min.js", "style.min.css", "manifest.webmanifest"].filter((f) => changed.includes(f));
  if (site.length) {
    const prev = (execSync("git show HEAD~1:sw.js", { stdio: "pipe" })
      .toString()
      .match(/love-base-v(\d+)/) || [])[1];
    if (prev && prev === sw) fail(`這次改了 ${site.join("、")}，但版本號還是 v${sw}，手機可能一直顯示舊版`);
    else ok("改了網站檔案，版本號也有加");
  }
} catch (e) {
  /* 第一筆提交或拿不到上一筆，就跳過 */
}

// 4b. 壓縮版有沒有跟著原始檔重新產生（app.min.js、style.min.css 開頭記著原始檔的指紋）
{
  const sha = (t) => require("crypto").createHash("sha1").update(t.replace(/\r\n/g, "\n")).digest("hex").slice(0, 12);
  const rd = (f) => fs.readFileSync(f, "utf8");
  const stale = [
    [rd("book.js") + "\n" + APP, "app.min.js"],
    [rd("style.css"), "style.min.css"],
  ].filter(([src, out]) => {
    const m = fs.existsSync(out) && fs.readFileSync(out, "utf8").slice(0, 200).match(/src:([0-9a-f]{12})/);
    return !m || m[1] !== sha(src);
  });
  if (stale.length) fail(`${stale.map((x) => x[1]).join("、")} 沒有跟著更新，請執行 node tools/build.mjs`);
  else ok("壓縮版（app.min.js、style.min.css）跟原始檔一致");
}

// 5. 程式排版（src/ 裡每一個檔案；優先用本機快取，離線也能跑，沒有才連網）
{
  const runFmt = () => {
    for (const cmd of ["npx --no-install prettier --check src/*.js", "npx --offline prettier@3 --check src/*.js", "npx --yes prettier@3 --check src/*.js"]) {
      try {
        execSync(cmd, { stdio: "pipe" });
        return { ok: true };
      } catch (e) {
        const out = String(e.stdout || "") + String(e.stderr || "");
        // 真的找到檔案排版不對就直接回報，不用再試下一個指令
        if (/Code style issues found/i.test(out)) return { ok: false, out };
      }
    }
    return { ok: false, out: "無法執行 prettier（請確認網路或本機已安裝 prettier）" };
  };
  const r = runFmt();
  if (r.ok) ok(`程式排版正確（src/ 的 ${SRC.length} 個檔案）`);
  else fail("src/ 裡有檔案排版跟 .prettierrc 不一致，請執行 npx prettier --write src/*.js\n" + r.out.slice(0, 400));
}

// 6. 不能把暗號寫進公開的 repo（任何人都看得到，刪掉也還留在歷史紀錄裡）
const htmlSrc = fs.readFileSync("index.html", "utf8");
const repoTexts = execSync("git ls-files", { stdio: "pipe" })
  .toString()
  .split("\n")
  .filter((f) => f && !/\.(png|jpe?g|gif|ico|webp)$/i.test(f) && fs.existsSync(f))
  .map((f) => [f, fs.readFileSync(f, "utf8")]);
{
  const leaks = [];
  // (a) 在 GitHub 上跑時拿 Secret 裡真的暗號，逐一比對每個檔案（只列檔名，絕對不印暗號）
  const real = process.env.ROOM_CODE || "";
  if (real.length >= 8) for (const [f, t] of repoTexts) if (t.includes(real)) leaks.push(`${f}（出現真的暗號）`);
  // (b) 常見的寫法：長得像暗號（網站規定 8～64 個英數、- 或 _）又不是 test- 開頭的假暗號就算外洩；
  //     「暗號」「把這裡換成…」「__ROOM_CODE__」這種佔位文字不算
  const okRoom = (v) => /^test-/.test(v) || !/^[\w-]{8,64}$/.test(v) || v === "__ROOM_CODE__";
  const rules = [
    [/localStorage\.setItem\(\s*["'`]love-base-room["'`]\s*,\s*["'`]([^"'`]+)["'`]/g, okRoom, "把 love-base-room 設成"],
    [/\bROOM\s*=\s*["'`]([^"'`]+)["'`]/g, okRoom, "ROOM 設成"],
    [/["'`]rooms\/([^/"'`$\s{}]+)\//g, okRoom, "資料庫路徑 rooms/"],
    [/\bROOM_CODE\s*=\s*["'`]([^"'`]*)["'`]/g, okRoom, "ROOM_CODE 填了"],
    [/\bROOM_CODE\s*:\s*(?!\$\{\{)(\S+)/g, () => false, "工作流程裡 ROOM_CODE 直接寫了值"],
    [/console\.(?:log|warn|error|info)\([^)\n]*\bROOM\b(?!_)/g, () => false, "把暗號印到紀錄裡"],
  ];
  for (const [f, t] of repoTexts) {
    if (f === "tools/check.js") continue; // 這個檔案本身寫著這些規則
    for (const [re, allow, what] of rules)
      for (const m of t.matchAll(re))
        if (!allow(m[1] || "")) leaks.push(`${f} 第 ${t.slice(0, m.index).split("\n").length} 行：${what}`);
  }
  if (leaks.length) fail("可能把暗號寫進 repo 了（測試請用 test- 開頭的假暗號）：\n   " + leaks.join("\n   "));
  else ok(`沒有把暗號寫進 repo（掃了 ${repoTexts.length} 個檔案${real.length >= 8 ? "，也比對過真的暗號" : ""}）`);
}

// 7. index.html 沒有重複的 id
const ids = [...htmlSrc.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
const dupIds = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
if (dupIds.length) fail(`index.html 有重複的 id：${dupIds.join("、")}`);
else ok("index.html 的 id 沒有重複");

// 8. 使用者打的字放進網頁前要先 esc()（細節和放行方式寫在 tools/esc-check.js 開頭）
{
  // 一個檔案一個檔案檢查，出問題時才知道是哪個檔案的第幾行
  const hits = [];
  let count = 0;
  for (const f of SRC) {
    const r = require("./esc-check.js").escCheck(fs.readFileSync(f, "utf8"));
    hits.push(...r.hits.map((h) => f + " " + h));
    count += r.count;
  }
  if (hits.length)
    fail(
      "src/ 有使用者的字沒先用 esc() 處理就放進網頁（確定安全的話在那行加「// esc-ok: 原因」）：\n   " +
        hits.join("\n   "),
    );
  else ok(`使用者的字放進網頁前都有先處理（檢查了 ${count} 段 HTML）`);
}

// 9. 沒在用的樣式和函式：留著會讓之後改程式的人（或 AI）照著舊寫法寫
{
  const js = APP,
    both = js + "\n" + htmlSrc;
  const css = fs
    .readFileSync("style.css", "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/url\([^)]*\)/g, "url()");
  const used = (name, text) => new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(text);
  // 程式組出來的 class（"d-" + 類型、`d-${類型}`）只看得到前綴，這種前綴開頭的都算有用到
  const prefixes = [...both.matchAll(/["'`\s]([a-z]\w*-)["'`]\s*\+|["'`\s]([a-z]\w*-)\$\{/g)].map((m) => m[1] || m[2]);
  // 先把 { } 裡的屬性拿掉（避免 .5s、網址被當成 class），@media 裡的選擇器也會留下來檢查
  const classes = [...new Set([...css.replace(/\{[^{}]*\}/g, "{}").matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]))];
  const deadCss = classes.filter((c) => !used(c, both) && !prefixes.some((p) => c.startsWith(p)));
  // 最外層的函式和變數（樣板字串裡的 Apps Script 程式碼不算），只出現一次就是沒人用
  const spans = require("./esc-check.js")
    .templates(js)
    .map((t) => [t.start, t.end]);
  const names = [
    ...js.matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)|^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/gm),
  ]
    .filter((m) => !spans.some(([a, b]) => m.index > a && m.index < b))
    .map((m) => m[1] || m[2]);
  const refs = (n) =>
    [...js.matchAll(new RegExp(`(?<![\\w$])${n.replace(/\$/g, "\\$")}(?![\\w$])`, "g"))].filter(
      (m) => !(js[m.index - 1] === "." && js[m.index - 2] !== "."), // obj.name 是別的東西的屬性，...name 才算用到
    ).length;
  const deadJs = names.filter((n) => refs(n) < 2 && !used(n, htmlSrc));
  if (deadCss.length) fail(`style.css 有沒在用的樣式，刪掉吧：.${deadCss.join("、.")}`);
  if (deadJs.length) fail(`src/ 有宣告了卻沒人用的函式／變數，刪掉吧：${deadJs.join("、")}`);
  if (!deadCss.length && !deadJs.length)
    ok(`沒有沒在用的樣式和函式（${classes.length} 個樣式、${names.length} 個函式／變數）`);
}

console.log(bad ? `\n共 ${bad} 項沒過` : "\n全部通過");
process.exit(bad ? 1 : 0);
