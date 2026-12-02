// 戀愛基地 桌面小工具（iPhone，用免費的 Scriptable App）
// 小的（2×2）：兩個小人＋在一起第 N 天；今天寫了日記的人開心＋打勾，還沒寫的在睡覺。
// 安裝：把這整段貼到 Scriptable 新增的腳本 → 桌面加 Scriptable 小工具 → 長按「編輯小工具」
//      Script 選這個、Parameter 填你們的暗號（暗號只存在這支手機）、When Interacting 選 Run Script 以外的「Open URL」也可以。
const LOVE_START = [2026, 11, 4]; // 在一起的第一天（跟網站一樣）
const NAMES = ["寒冰", "夏夏"];
const PROJECT = "love-base-eec24";
const SITE = "https://411332055.github.io/love-base/";
const ART = SITE + "widget/";

const room = (args.widgetParameter || "").trim();
const dark = Device.isUsingDarkMode();

// 台灣時間的今天
function twToday() {
  const t = new Date(Date.now() + 8 * 3600e3);
  return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
}
const today = twToday();
const todayKey = today.toISOString().slice(0, 10);
const days = Math.max(1, Math.round((today - Date.UTC(LOVE_START[0], LOVE_START[1] - 1, LOVE_START[2])) / 864e5) + 1);

// 今天誰寫了日記（問雲端；沒網路就用上次記住的）
const fm = FileManager.local();
const cachePath = fm.joinPath(fm.cacheDirectory(), "love-base-widget.json");
// 雲端的公開金鑰：從網站首頁讀（網站上本來就公開），記起來下次不用再讀
async function apiKey() {
  const p = fm.joinPath(fm.cacheDirectory(), "lb-key.txt");
  if (fm.fileExists(p)) return fm.readString(p);
  const html = await new Request(SITE).loadString();
  const k = (html.match(/apiKey:\s*"([^"]+)"/) || [])[1];
  if (k) fm.writeString(p, k);
  return k;
}
async function wroteToday() {
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(room)) return null;
  try {
    const API_KEY = await apiKey();
    const r = new Request(
      `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/rooms/${room}:runQuery?key=${API_KEY}`,
    );
    r.method = "POST";
    r.headers = { "Content-Type": "application/json" };
    r.body = JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "diary" }],
        where: { fieldFilter: { field: { fieldPath: "date" }, op: "EQUAL", value: { stringValue: todayKey } } },
      },
    });
    const rows = await r.loadJSON();
    const w = [false, false];
    for (const row of rows || []) {
      const f = row.document && row.document.fields;
      if (!f) continue;
      if (f.trashed && !("nullValue" in f.trashed)) continue; // 丟到垃圾桶的不算
      const who = f.by && f.by.stringValue;
      NAMES.forEach((n, i) => n === who && (w[i] = true));
    }
    fm.writeString(cachePath, JSON.stringify({ day: todayKey, w }));
    return w;
  } catch (e) {
    try {
      const c = JSON.parse(fm.readString(cachePath));
      if (c.day === todayKey) return c.w;
    } catch (e2) {}
    return [false, false];
  }
}

// 角色圖（網站上放好的，第一次下載後存起來）
async function art(i, happy) {
  const name = `p${i}_${happy ? "happy" : "sleepy"}${dark ? "_dark" : ""}.png`;
  const p = fm.joinPath(fm.cacheDirectory(), "lb-" + name);
  if (fm.fileExists(p)) return fm.readImage(p);
  const img = await new Request(ART + name).loadImage();
  fm.writeImage(p, img);
  return img;
}
function checkImg() {
  const sym = SFSymbol.named("checkmark.circle.fill");
  sym.applyFont(Font.boldSystemFont(14));
  return sym.image;
}

const pink = new Color(dark ? "#ff6b9e" : "#e0457e"),
  muted = new Color(dark ? "#c9a9bb" : "#8a6a7c");

const w = new ListWidget();
const g = new LinearGradient();
g.colors = dark ? [new Color("#3a1730"), new Color("#241226")] : [new Color("#ffe3ee"), new Color("#fff7ea")];
g.locations = [0, 1];
g.startPoint = new Point(0, 0);
g.endPoint = new Point(1, 1);
w.backgroundGradient = g;
w.setPadding(10, 8, 10, 8);
w.url = SITE;
w.refreshAfterDate = new Date(Date.now() + 15 * 60e3);

const wrote = (await wroteToday()) || [false, false];

w.addSpacer();
const row = w.addStack();
row.centerAlignContent();
row.addSpacer();
for (const i of [0, 1]) {
  const cell = row.addStack();
  cell.layoutVertically();
  cell.size = new Size(52, 70);
  const im = cell.addImage(await art(i, wrote[i]));
  im.imageSize = new Size(52, 52);
  // 寫了：小人下面一個粉紅勾勾（沒寫就留空，對齊用）
  const tick = cell.addStack();
  tick.size = new Size(52, 16);
  if (wrote[i]) {
    tick.addSpacer();
    const ck = tick.addImage(checkImg());
    ck.imageSize = new Size(16, 16);
    ck.tintColor = pink;
    tick.addSpacer();
  }
  if (i === 0) {
    row.addSpacer(2);
    const h = row.addImage(SFSymbol.named("heart.fill").image);
    h.imageSize = new Size(12, 12);
    h.tintColor = pink;
    row.addSpacer(2);
  }
}
row.addSpacer();

w.addSpacer(2);
const line = w.addStack();
line.bottomAlignContent();
line.addSpacer();
const a = line.addText("在一起第");
a.font = Font.boldSystemFont(11);
a.textColor = muted;
line.addSpacer(3);
const n = line.addText(String(days));
n.font = Font.boldRoundedSystemFont(28);
n.textColor = pink;
line.addSpacer(3);
const b = line.addText("天");
b.font = Font.boldSystemFont(11);
b.textColor = muted;
line.addSpacer();

if (!/^[A-Za-z0-9_-]{8,64}$/.test(room)) {
  const t = w.addText("長按小工具 → Parameter 填暗號");
  t.font = Font.systemFont(9);
  t.textColor = muted;
  t.centerAlignText();
}
w.addSpacer();

if (config.runsInWidget) Script.setWidget(w);
else await w.presentSmall();
Script.complete();
