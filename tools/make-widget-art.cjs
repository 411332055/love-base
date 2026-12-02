// 產生桌面小工具用的角色圖（Android App 和 iPhone Scriptable 共用）
// 用法：先 node tools/build.mjs，開一個本機伺服器指到網站資料夾，然後 node tools/make-widget-art.cjs http://localhost:8765/index.html
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
(async () => {
  const url = process.argv[2];
  const out = path.join(__dirname, "..", "widget");
  const drawable = path.join(__dirname, "..", "android", "app", "src", "main", "res", "drawable-nodpi");
  fs.mkdirSync(out, { recursive: true });
  fs.mkdirSync(drawable, { recursive: true });
  const b = await chromium.launch();
  for (const scheme of ["light", "dark"]) {
    // 深色版放 drawable-night（手機深色模式自動換），iPhone 那邊檔名加 _dark
    const dir = scheme === "dark" ? drawable.replace("drawable-nodpi", "drawable-night-nodpi") : drawable,
      suf = scheme === "dark" ? "_dark" : "";
    fs.mkdirSync(dir, { recursive: true });
    const p = await b.newPage({ deviceScaleFactor: 1, colorScheme: scheme });
    await p.route(/gstatic\.com|googleapis\.com/, (r) => r.fulfill({ body: "" }));
    await p.addInitScript(() => localStorage.setItem("love-base-splash", new Date().toDateString()));
    await p.goto(url);
    await p.waitForFunction(() => window.__face, null, { timeout: 15000 });
    for (const [i, name] of ["寒冰", "夏夏"].entries())
      for (const mood of ["happy", "sleepy"]) {
        // 在網站頁面上直接畫（才有角色的顏色和樣式），其他東西全部藏起來、背景透明
        await p.evaluate(
          ([n, m]) => {
            let box = document.getElementById("wgtArt");
            if (!box) {
              box = document.createElement("div");
              box.id = "wgtArt";
              document.body.append(box);
              const st = document.createElement("style");
              st.textContent =
                "body>*:not(#wgtArt){display:none!important}html,body{background:transparent!important}html::before,html::after,body::before,body::after{display:none!important}" +
                "#wgtArt{position:fixed;left:0;top:0;width:192px;height:192px;display:flex;align-items:center;justify-content:center;z-index:99999}" +
                "#wgtArt .av svg{width:176px;height:176px;overflow:visible}#wgtArt *{animation:none!important;transition:none!important}";
              document.head.append(st);
            }
            box.innerHTML = window.__face(n, { mood: m, deco: "" });
          },
          [name, mood],
        );
        await p.waitForTimeout(100);
        const f = `p${i}_${mood}.png`;
        await p
          .locator("#wgtArt")
          .screenshot({ path: path.join(out, f.replace(".png", suf + ".png")), omitBackground: true });
        fs.copyFileSync(path.join(out, f.replace(".png", suf + ".png")), path.join(dir, f));
        console.log("ok", scheme, f);
      }
    await p.close();
  }
  await b.close();
})();
