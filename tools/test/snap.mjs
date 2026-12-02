// 截圖比對：大整理（拆檔案、整理樣式）前後各截一次，比對每一張是不是一模一樣。
//   node tools/test/snap.mjs before      → 存到 tools/test/snap/before/
//   （改程式、node tools/build.mjs）
//   node tools/test/snap.mjs after       → 存到 tools/test/snap/after/，並跟 before 比對，列出不一樣的畫面
// 關掉動畫、用同一份假資料，所以沒改到畫面的話每一張都會完全一樣。snap/ 資料夾不用提交（.gitignore）。
import { browser, server, phone, go, BASE, ROOT } from "./harness.mjs";
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const tag = process.argv[2] || "after",
  dir = join(ROOT, "tools/test/snap", tag);
mkdirSync(dir, { recursive: true });
const VIEWS = ["today", "quests", "draw", "wishes", "calendar", "photos", "memories", "ladder", "rules", "tools"];
for (const theme of ["dark", "light"])
  for (const width of [360, 412]) {
    const { ctx, page } = await phone({ theme, width, still: true });
    await page.goto(BASE + "#today");
    await page.waitForFunction(() => document.documentElement.classList.contains("ready"), null, { timeout: 20000 });
    await page.waitForTimeout(1500);
    for (const v of VIEWS) {
      await go(page, v);
      await page.evaluate(() => {
        document.querySelectorAll("section.current details").forEach((d) => (d.open = true));
        scrollTo({ top: 0, behavior: "instant" });
        document.getAnimations().forEach((a) => a.finish?.());
      });
      await page.waitForTimeout(400);
      writeFileSync(
        join(dir, `${theme}-${width}-${v}.png`),
        await page.screenshot({ fullPage: true, animations: "disabled" }),
      );
    }
    // 大圖、功能表
    await go(page, "photos");
    await page.evaluate(() => document.querySelector("#wall [data-open]").click());
    await page.waitForTimeout(800);
    writeFileSync(join(dir, `${theme}-${width}-大圖.png`), await page.screenshot({ animations: "disabled" }));
    await page.evaluate(() => closePhotoNow());
    await go(page, "today");
    await page.evaluate(() => document.getElementById("menuBtn").click());
    await page.waitForTimeout(800);
    writeFileSync(join(dir, `${theme}-${width}-功能表.png`), await page.screenshot({ animations: "disabled" }));
    await ctx.close();
  }
const files = readdirSync(dir);
console.log(`截了 ${files.length} 張 → tools/test/snap/${tag}/`);
const base = join(ROOT, "tools/test/snap/before");
if (tag !== "before" && existsSync(base)) {
  const h = (f) => createHash("sha1").update(readFileSync(f)).digest("hex");
  let diff = files.filter((f) => !existsSync(join(base, f)) || h(join(base, f)) !== h(join(dir, f)));
  // 檔案不完全一樣的：逐點比對，只差文字邊緣一點點反鋸齒（顏色差不到 24、少於 30 點）不算
  const pg = await (await browser.newContext()).newPage();
  const real = [];
  for (const f of diff) {
    if (!existsSync(join(base, f))) {
      real.push(f + "（before 沒有）");
      continue;
    }
    const [a, b] = [join(base, f), join(dir, f)].map(
      (p) => "data:image/png;base64," + readFileSync(p).toString("base64"),
    );
    const r = await pg.evaluate(
      async ([a, b]) => {
        const load = (u) => new Promise((ok) => Object.assign(new Image(), { onload: (e) => ok(e.target), src: u }));
        const [ia, ib] = await Promise.all([load(a), load(b)]);
        if (ia.width !== ib.width || ia.height !== ib.height)
          return `大小不同 ${ia.width}×${ia.height} → ${ib.width}×${ib.height}`;
        const px = (im) => {
          const c = Object.assign(document.createElement("canvas"), { width: im.width, height: im.height }).getContext(
            "2d",
          );
          c.drawImage(im, 0, 0);
          return c.getImageData(0, 0, im.width, im.height).data;
        };
        const da = px(ia),
          db = px(ib);
        let n = 0;
        for (let i = 0; i < da.length; i += 4)
          if (Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2])) > 24)
            n++;
        return n >= 30 ? `${n} 個點不一樣` : "";
      },
      [a, b],
    );
    if (r) real.push(`${f}：${r}`);
  }
  diff = real;
  if (diff.length) {
    console.log(`❌ 跟 before 不一樣的有 ${diff.length} 張：\n   ` + diff.join("\n   "));
    process.exit(1);
  }
  console.log(`✅ ${files.length} 張跟 before 一樣`);
}
await browser.close();
server.close();
