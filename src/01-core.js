// ===== 基礎：內建題庫、圖示、小工具（$、esc、存到手機、提示泡泡、震動）=====
const SUNDAY_TASK = { day: "日", name: "回憶收集", xp: 10 };
const TITLES = [
  [50, "戀愛新手村", "egg", "#f5b400"],
  [100, "黏踢踢小情侶", "link", "#ff9f0a"],
  [200, "專業互鬧選手", "wink", "#ff453a"],
  [300, "甜蜜製造機", "heart", "#ff2d78"],
  [500, "穩定升溫中", "trend", "#34c759"],
  [800, "吃貨雙人組", "food", "#ff9500"],
  [1200, "心電感應學徒", "signal", "#30b0c7"],
  [1800, "雙人副本老手", "game", "#5e5ce6"],
  [2500, "放閃職人", "sparkles", "#bf5af2"],
  [3500, "傳說級黏人精", "flame", "#ff6b2c"],
  [5000, "永久組隊隊長", "shield", "#0a84ff"],
  [6500, "宇宙級閃光彈", "planet", "#7d5cf0"],
  [8000, "戀愛滿等玩家", "crown", "#e8a800"],
];
// 稱號圖示：彩色小圓角方塊＋白色線條圖示（跟設定頁同一套），還沒解鎖的變灰
const titleBadge = (t) =>
  `<i class="title-ic ti-${t[2]}" style="--ic:${t[3]}"><svg viewBox="0 0 24 24" aria-hidden="true">${useIco(t[2])}</svg></i>`;
const QUESTIONS = [
  "你覺得我最欠揍但又最可愛的地方是什麼？",
  "如果我變成一隻蟑螂，你還會愛我嗎？",
  "如果我們一起被困在荒島，你覺得誰會先崩潰？",
  "最近哪一個瞬間讓你突然很想我？",
  "第一次見到我的時候，你心裡在想什麼？",
  "我做過最讓你傻眼的一件事是什麼？",
  "用三個詞形容我們這段關係。",
  "如果明天放假一整天，你想跟我做什麼？",
  "你覺得我們誰比較會吃醋？",
  "我最常對你說的一句話是什麼？",
  "如果要幫我們拍一部電影，片名叫什麼？",
  "你偷偷覺得我哪一個習慣很好笑？",
  "我們吵架之後，你最希望我怎麼哄你？",
  "你最想跟我一起完成的一件事是什麼？",
  "如果可以交換身份一天，你最想用我的身份做什麼？",
  "你覺得我們十年後會在幹嘛？",
  "我哪一個表情你最受不了（但其實很喜歡）？",
  "你最想吃我煮的哪一道菜？",
  "我們之間最好笑的一個暗號或梗是什麼？",
  "哪一首歌會讓你想到我？",
  "如果我們養一隻寵物，要叫什麼名字？",
  "我最近做了什麼讓你覺得被照顧到？",
  "你覺得我們的戀愛像哪一種遊戲？",
  "你今天最想對我撒嬌的一句話是？",
  "如果只能用一個 emoji 代表我，你會選哪個？",
  "我們第一次約會，你最記得哪個畫面？",
  "你覺得我身上最像小孩的地方是什麼？",
  "如果我們一起去旅行，誰負責迷路？",
];

const LOVE_START = new Date(2026, 10, 4);
const DIARY_XP = 10,
  DIARY_XP_END = "2026-11-17",
  PHOTO_BONUS = 10,
  DRAW_XP = 10,
  STREAK_BONUS = 10,
  STREAK_STEP = 7;
const NOSAVE = "沒存到，請再試一次";

// 線條圖示（Tabler Icons，MIT）
const ICONS = {
  tree: '<path d="M12 3l-4.5 6.5h2.7l-4.2 6.5h12l-4.2 -6.5h2.7z"/><path d="M12 16v5"/><path d="M9.5 21h5"/>',
  // 自己畫的：兩個人的小頭像（寒冰＝冰塊臉、夏夏＝小芽臉）、徽章的進化圖示
  "av-ice":
    '<path d="M7 4.5h10a3 3 0 0 1 3 3v9a3 3 0 0 1 -3 3h-10a3 3 0 0 1 -3 -3v-9a3 3 0 0 1 3 -3z"/><path d="M7.3 9c.15 -1.1 .85 -1.8 1.9 -2"/><path d="M9.6 11.4v1.3"/><path d="M14.4 11.4v1.3"/><path d="M10.1 15.2c1.1 .9 2.7 .9 3.8 0"/>',
  "av-leaf":
    '<path d="M6 14.6a6 6 0 1 0 12 0a6 6 0 1 0 -12 0"/><path d="M12 8.6v-2.4"/><path d="M12 6.3c-.4 -1.9 -1.9 -3.1 -4.1 -3.1c.3 2 1.8 3.2 4.1 3.1z"/><path d="M12 6.3c.4 -1.6 1.8 -2.7 3.6 -2.7c-.3 1.7 -1.6 2.8 -3.6 2.7z"/><path d="M9.8 13.6v1.3"/><path d="M14.2 13.6v1.3"/><path d="M10.4 17c.9 .7 2.3 .7 3.2 0"/>',
  "b-half":
    '<path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6l0 13"/><path d="M12 6l0 13"/><path d="M21 6l0 13"/><path d="M5.8 9.6h3.6"/><path d="M5.8 12.6h3.6"/><path d="M5.8 15.6h2"/>',
  "b-books":
    '<path d="M4.5 16h15a1.5 1.5 0 0 1 1.5 1.5v1.5a1.5 1.5 0 0 1 -1.5 1.5h-15a1.5 1.5 0 0 1 -1.5 -1.5v-1.5a1.5 1.5 0 0 1 1.5 -1.5z"/><path d="M6 11.5h12a1.5 1.5 0 0 1 1.5 1.5v3h-15v-3a1.5 1.5 0 0 1 1.5 -1.5z"/><path d="M7.5 7h9a1.5 1.5 0 0 1 1.5 1.5v3h-12v-3a1.5 1.5 0 0 1 1.5 -1.5z"/><path d="M7 16v4.5"/><path d="M16 11.5v4.5"/><path d="M10 7v4.5"/><path d="M12 5.2l-1.4 -1.4a.9 .9 0 0 1 1.4 -1.1a.9 .9 0 0 1 1.4 1.1z"/>',
  "b-photos":
    '<path d="M8 3.5h10.5a2 2 0 0 1 2 2v10.5"/><path d="M5.5 7.5h9a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-9a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2z"/><path d="M3.5 17.2l3.4 -3.4a1.6 1.6 0 0 1 2.2 0l4.4 4.4"/><path d="M11.4 11.4a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0"/>',
  "b-album":
    '<path d="M6.5 3.5h11a2 2 0 0 1 2 2v13a2 2 0 0 1 -2 2h-11a2 2 0 0 1 -2 -2v-13a2 2 0 0 1 2 -2z"/><path d="M8.5 3.5v17"/><path d="M3 7.5h3"/><path d="M3 12h3"/><path d="M3 16.5h3"/><path d="M14 15.4l-2.4 -2.4a1.5 1.5 0 0 1 2.4 -1.8a1.5 1.5 0 0 1 2.4 1.8z"/>',
  "b-flame1":
    '<path d="M12 21a5 5 0 0 1 -5 -5c0 -2.3 1.3 -3.9 2.6 -5.1c.35 1.25 1 1.95 1.8 2.3c.6 -2.3 .25 -4.3 -.7 -6.2c3.3 1.6 6.3 4.4 6.3 9a5 5 0 0 1 -5 5z"/>',
  "b-flame3":
    '<path d="M12 10.941c2.333 -3.308 .167 -7.823 -1 -8.941c0 3.395 -2.235 5.299 -3.667 6.706c-1.43 1.408 -2.333 3.621 -2.333 5.588c0 3.704 3.134 6.706 7 6.706s7 -3.002 7 -6.706c0 -1.712 -1.232 -4.403 -2.333 -5.588c-2.084 3.353 -3.257 3.353 -4.667 2.235"/><path d="M12 20.4a2.3 2.3 0 0 1 -2.3 -2.3c0 -1.1 .7 -1.9 1.4 -2.6c.2 .7 .6 1 1.1 1.2c.3 -.9 .3 -1.7 0 -2.5c1.3 .7 2.1 2 2.1 3.9a2.3 2.3 0 0 1 -2.3 2.3z"/><path d="M19.2 2.2c.3 1.5 1 2.2 2.5 2.5c-1.5 .3 -2.2 1 -2.5 2.5c-.3 -1.5 -1 -2.2 -2.5 -2.5c1.5 -.3 2.2 -1 2.5 -2.5z"/>',
  "b-dice2":
    '<path d="M4.7 8.5h7.1a2.2 2.2 0 0 1 2.2 2.2v7.1a2.2 2.2 0 0 1 -2.2 2.2h-7.1a2.2 2.2 0 0 1 -2.2 -2.2v-7.1a2.2 2.2 0 0 1 2.2 -2.2z"/><path d="M9.6 8.5l.7 -2.6a2 2 0 0 1 2.4 -1.4l5.6 1.5a2 2 0 0 1 1.4 2.4l-1.5 5.6a2 2 0 0 1 -2.4 1.4l-1.8 -.5"/><path d="M6 12v.01"/><path d="M8.25 14.25v.01"/><path d="M10.5 16.5v.01"/><path d="M16.4 9.8v.01"/>',
  "b-calheart":
    '<path d="M6 5h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2z"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 10.5h16"/><path d="M12 18.4l-2.4 -2.4a1.5 1.5 0 0 1 2.4 -1.8a1.5 1.5 0 0 1 2.4 1.8z"/>',
  "b-hearts":
    '<path d="M 16.19 14.91 l -6.15 6.09 l -6.15 -6.09 a 4.10 4.10 0 1 1 6.15 -5.38 a 4.10 4.10 0 1 1 6.15 5.39"/><path d="M 20.62 5.43 l -2.70 2.67 l -2.70 -2.67 a 1.80 1.80 0 1 1 2.70 -2.36 a 1.80 1.80 0 1 1 2.70 2.37"/>',
  plus: '<path d="M12 5l0 14"/><path d="M5 12l14 0"/>',
  laughcry:
    '<path d="M6.5 9.6l1.7 -1.7l1.7 1.7"/><path d="M14.1 9.6l1.7 -1.7l1.7 1.7"/><path d="M8.2 13.6h7.6a3.8 3.8 0 0 1 -7.6 0z"/><path style="stroke:var(--tear,currentColor);fill:var(--tear-f,none)" d="M3.6 12.6c-.7 .95 -1.1 1.65 -1.1 2.25a1.1 1.1 0 0 0 2.2 0c0 -.6 -.4 -1.3 -1.1 -2.25z"/><path style="stroke:var(--tear,currentColor);fill:var(--tear-f,none)" d="M20.4 12.6c-.7 .95 -1.1 1.65 -1.1 2.25a1.1 1.1 0 0 0 2.2 0c0 -.6 -.4 -1.3 -1.1 -2.25z"/>',
  cry: '<path d="M7.2 10.2a1.9 1.9 0 0 1 3.4 0"/><path d="M13.4 10.2a1.9 1.9 0 0 1 3.4 0"/><path d="M9.4 18.2a3.8 3.8 0 0 1 5.2 0"/><path style="stroke:var(--tear,currentColor);fill:var(--tear-f,none)" d="M4.2 12.4c-.75 1 -1.15 1.75 -1.15 2.35a1.15 1.15 0 0 0 2.3 0c0 -.6 -.4 -1.35 -1.15 -2.35z"/><path style="stroke:var(--tear,currentColor);fill:var(--tear-f,none)" d="M19.8 12.4c-.75 1 -1.15 1.75 -1.15 2.35a1.15 1.15 0 0 0 2.3 0c0 -.6 -.4 -1.35 -1.15 -2.35z"/>',
  "r-drop": '<path d="M12 4c-2.6 3.4 -4.2 6 -4.2 8.3a4.2 4.2 0 0 0 8.4 0c0 -2.3 -1.6 -4.9 -4.2 -8.3z"/>',
  "r-love":
    '<path d="M7.5 11l-2.3 -2.3a1.4 1.4 0 0 1 2.3 -1.6a1.4 1.4 0 0 1 2.3 1.6z"/><path d="M16.5 11l-2.3 -2.3a1.4 1.4 0 0 1 2.3 -1.6a1.4 1.4 0 0 1 2.3 1.6z"/><path d="M7 14.5h10a5 5 0 0 1 -10 0z"/>',
  "r-hug":
    '<path d="M6 8a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0"/><path d="M13 8a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0"/><path d="M4 21c0 -3.8 1.8 -6.2 4.5 -6.8c1.6 -.3 2.6 .4 3.5 1.4c.9 -1 1.9 -1.7 3.5 -1.4c2.7 .6 4.5 3 4.5 6.8"/><path d="M12 20.6l-1.9 -1.9a1.2 1.2 0 0 1 1.9 -1.5a1.2 1.2 0 0 1 1.9 1.5z"/>',
  "r-clap":
    '<path d="M4 20l3.5 -9.5l6 6z"/><path d="M13 4.5c.6 1.6 .2 3 -1 4"/><path d="M19.5 11c-1.6 -.6 -3 -.2 -4 1"/><path d="M16 4l.01 0"/><path d="M20 7.5l.01 0"/><path d="M19 15.5l.01 0"/><path d="M9 4.5l.01 0"/>',
  "r-fire":
    '<path d="M12 21a6 6 0 0 0 6 -6c0 -4 -3 -6 -4 -11c-2 2 -3 4 -3 6c-1 -.5 -1.6 -1.5 -1.8 -2.6c-1.8 1.8 -3.2 4.4 -3.2 7.6a6 6 0 0 0 6 6z"/><path d="M12 21a2.5 2.5 0 0 1 -2.5 -2.5c0 -1.6 1.3 -2.6 2.5 -4.5c1.2 1.9 2.5 2.9 2.5 4.5a2.5 2.5 0 0 1 -2.5 2.5z"/>',
  "r-star":
    '<path d="M11 6l2 4.05l4.47 .65l-3.23 3.15l.76 4.45l-4 -2.1l-4 2.1l.76 -4.45l-3.23 -3.15l4.47 -.65z"/><path d="M20 2.8v2.6"/><path d="M18.7 4.1h2.6"/>',
  moodheart:
    '<path d="M21 12a9 9 0 1 0 -8.012 8.946"/><path d="M9 10h.01"/><path d="M15 10h.01"/><path d="M9.5 15a3.59 3.59 0 0 0 2.774 .99"/><path d="M18.994 21.5l2.518 -2.58a1.74 1.74 0 0 0 .004 -2.413a1.627 1.627 0 0 0 -2.346 -.005l-.168 .172l-.168 -.172a1.627 1.627 0 0 0 -2.346 -.004a1.74 1.74 0 0 0 -.004 2.412l2.51 2.59z"/>',
  hug: '<path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/><path d="M12 6l-3.293 3.293a1 1 0 0 0 0 1.414l.543 .543c.69 .69 1.81 .69 2.5 0l1 -1a3.182 3.182 0 0 1 4.5 0l2.25 2.25"/><path d="M12.5 15.5l2 2"/><path d="M15 13l2 2"/>',
  confetti:
    '<path d="M4 5h2"/><path d="M5 4v2"/><path d="M11.5 4l-.5 2"/><path d="M18 5h2"/><path d="M19 4v2"/><path d="M15 9l-1 1"/><path d="M18 13l2 -.5"/><path d="M18 19h2"/><path d="M19 18v2"/><path d="M14 16.518l-6.518 -6.518l-4.39 9.58a1 1 0 0 0 1.329 1.329l9.579 -4.39z"/>',
  x: '<path d="M18 6l-12 12"/><path d="M6 6l12 12"/>',
  chevR: '<path d="M9 6l6 6l-6 6"/>',
  down: '<path d="M12 5l0 14"/><path d="M18 13l-6 6"/><path d="M6 13l6 6"/>',
  up: '<path d="M12 5l0 14"/><path d="M18 11l-6 -6"/><path d="M6 11l6 -6"/>',
  grip: '<path d="M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01" style="stroke-width:3"/>',
  chevD: '<path d="M6 9l6 6l6 -6"/>',
  cake: '<path d="M3 20h18v-8a3 3 0 0 0 -3 -3h-12a3 3 0 0 0 -3 3v8z"/><path d="M3 14.803c.312 .135 .654 .204 1 .197a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1a2.4 2.4 0 0 0 2 -1a2.4 2.4 0 0 1 2 -1a2.4 2.4 0 0 1 2 1a2.4 2.4 0 0 0 2 1c.35 .007 .692 -.062 1 -.197"/><path d="M12 4l1.465 1.638a2 2 0 1 1 -3.015 .099l1.55 -1.737z"/>',
  play: '<path d="M7 4v16l13 -8z"/>',
  mail: '<path d="M10 19h-5a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v4"/><path d="M3 7l9 6l9 -6"/><path d="M18 22l3.35 -3.284a2.143 2.143 0 0 0 .005 -3.071a2.242 2.242 0 0 0 -3.129 -.006l-.224 .22l-.223 -.22a2.242 2.242 0 0 0 -3.128 -.006a2.143 2.143 0 0 0 -.006 3.071l3.355 3.296z"/>',
  chevU: '<path d="M6 15l6 -6l6 6"/>',
  download: '<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"/><path d="M7 11l5 5l5 -5"/><path d="M12 4l0 12"/>',
  undo: '<path d="M9 14l-4 -4l4 -4"/><path d="M5 10h11a4 4 0 1 1 0 8h-1"/>',
  alert:
    '<path d="M12 9v4"/><path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z"/><path d="M12 16h.01"/>',
  database:
    '<path d="M12 6m-8 0a8 3 0 1 0 16 0a8 3 0 1 0 -16 0"/><path d="M4 6v6a8 3 0 0 0 16 0v-6"/><path d="M4 12v6a8 3 0 0 0 16 0v-6"/>',
  lock: '<path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z"/><path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/><path d="M8 11v-4a4 4 0 1 1 8 0v4"/>',
  trash:
    '<path d="M4 7l16 0"/><path d="M10 11l0 6"/><path d="M14 11l0 6"/><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12"/><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"/>',
  egg: '<path d="M19 14.083c0 4.154 -2.966 6.74 -7 6.917c-4.2 0 -7 -2.763 -7 -6.917c0 -5.538 3.5 -11.09 7 -11.083c3.5 .007 7 5.545 7 11.083z"/>',
  link: '<path d="M9 15l6 -6"/><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464"/><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463"/>',
  wink: '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 10h.01"/><path d="M14 10h2"/><path d="M9.5 15a3.5 3.5 0 0 0 5 0"/>',
  trend: '<path d="M3 17l6 -6l4 4l8 -8"/><path d="M14 7l7 0l0 7"/>',
  food: '<path d="M19 3v12h-5c-.023 -3.681 .184 -7.406 5 -12zm0 12v6h-1v-3m-10 -14v17m-3 -17v3a3 3 0 1 0 6 0v-3"/>',
  signal:
    '<path d="M12 18l.01 0"/><path d="M9.172 15.172a4 4 0 0 1 5.656 0"/><path d="M6.343 12.343a8 8 0 0 1 11.314 0"/><path d="M3.515 9.515c4.686 -4.687 12.284 -4.687 17 0"/>',
  game: '<path d="M12 5h3.5a5 5 0 0 1 0 10h-5.5l-4.015 4.227a2.3 2.3 0 0 1 -3.923 -2.035l1.634 -6.762a5 5 0 0 1 4.904 -5.43h3.4z"/><path d="M14 15l4.07 4.284a2.3 2.3 0 0 0 3.925 -2.023l-1.6 -6.137"/><path d="M8 9v2"/><path d="M7 10h2"/><path d="M14 10h2"/>',
  shield: '<path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1 -8.5 15a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3"/>',
  planet:
    '<path d="M18.816 13.58c2.292 2.138 3.546 4 3.092 4.9c-.745 1.46 -5.783 -.259 -11.255 -3.838c-5.47 -3.579 -9.304 -7.664 -8.56 -9.123c.464 -.91 2.926 -.444 5.803 .805"/><path d="M5 12a7 7 0 1 0 14 0a7 7 0 1 0 -14 0"/>',
  crown: '<path d="M12 6l4 6l5 -4l-2 10h-14l-2 -10l5 4z"/>',
  leaf: '<path d="M5 21c.5 -4.5 2.5 -8 7 -10"/><path d="M9 18c6.218 0 10.5 -3.288 11 -12v-2h-4.014c-9 0 -11.986 4 -12 9c0 1 0 3 2 5h3z"/>',
  more: '<path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M8 12l0 .01"/><path d="M12 12l0 .01"/><path d="M16 12l0 .01"/>',
  camera:
    '<path d="M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2"/><path d="M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/>',
  send: '<path d="M10 14l11 -11"/><path d="M21 3l-6.5 18a.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a.55 .55 0 0 1 0 -1l18 -6.5"/>',
  copy: '<path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z"/><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"/>',
  history: '<path d="M12 8l0 4l2 2"/><path d="M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5"/>',
  bulb: '<path d="M3 12h1m8 -9v1m8 8h1m-15.4 -6.4l.7 .7m12.1 -.7l-.7 .7"/><path d="M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0 -1 3a2 2 0 0 1 -4 0a3.5 3.5 0 0 0 -1 -3"/><path d="M9.7 17l4.6 0"/>',
  refresh: '<path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4"/><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"/>',
  pencil: '<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/>',
  smile:
    '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 10l.01 0"/><path d="M15 10l.01 0"/><path d="M9.5 15a3.5 3.5 0 0 0 5 0"/>',
  dice: '<path d="M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z"/><path d="M8.5 8.5l0 .01"/><path d="M12 12l0 .01"/><path d="M15.5 15.5l0 .01"/>',
  check: '<path d="M5 12l5 5l10 -10"/>',
  pin: '<path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z"/>',
  book: '<path d="M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0"/><path d="M3 6l0 13"/><path d="M12 6l0 13"/><path d="M21 6l0 13"/>',
  trophy:
    '<path d="M8 21l8 0"/><path d="M12 17l0 4"/><path d="M7 4l10 0"/><path d="M17 4v8a5 5 0 0 1 -10 0v-8"/><path d="M3 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/><path d="M17 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/>',
  list: '<path d="M9 6l11 0"/><path d="M9 12l11 0"/><path d="M9 18l11 0"/><path d="M5 6l0 .01"/><path d="M5 12l0 .01"/><path d="M5 18l0 .01"/>',
  pointer:
    '<path d="M8 13v-8.5a1.5 1.5 0 0 1 3 0v7.5"/><path d="M11 11.5v-2a1.5 1.5 0 1 1 3 0v2.5"/><path d="M14 10.5a1.5 1.5 0 0 1 3 0v1.5"/><path d="M17 11.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7a69.74 69.74 0 0 1 -.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47"/>',
  notebook:
    '<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-11a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1m3 0v18"/><path d="M13 8l2 0"/><path d="M13 12l2 0"/>',
  sparkles:
    '<path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z"/>',
  photo:
    '<path d="M15 8h.01"/><path d="M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z"/><path d="M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5"/><path d="M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3"/>',
  gift: '<path d="M3 8m0 1a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1z"/><path d="M12 8l0 13"/><path d="M19 12v7a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0 -5a4.8 8 0 0 1 4.5 5a4.8 8 0 0 1 4.5 -5a2.5 2.5 0 0 1 0 5"/>',
  mobile:
    '<path d="M6 5a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-14z"/><path d="M11 4h2"/><path d="M12 17v.01"/>',
  bell: '<path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6"/><path d="M9 17v1a3 3 0 0 0 6 0v-1"/>',
  cloud:
    '<path d="M7 18a4.6 4.4 0 0 1 0 -9a5 4.5 0 0 1 11 2h1a3.5 3.5 0 0 1 0 7h-1"/><path d="M9 15l3 -3l3 3"/><path d="M12 12l0 9"/>',
  heart: '<path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/>',
  calendar:
    '<path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/>',
  hourglass:
    '<path d="M6.5 7h11"/><path d="M6.5 17h11"/><path d="M6 20v-2a6 6 0 1 1 12 0v2a1 1 0 0 1 -1 1h-10a1 1 0 0 1 -1 -1z"/><path d="M6 4v2a6 6 0 1 0 12 0v-2a1 1 0 0 0 -1 -1h-10a1 1 0 0 0 -1 1z"/>',
  flame:
    '<path d="M12 10.941c2.333 -3.308 .167 -7.823 -1 -8.941c0 3.395 -2.235 5.299 -3.667 6.706c-1.43 1.408 -2.333 3.621 -2.333 5.588c0 3.704 3.134 6.706 7 6.706s7 -3.002 7 -6.706c0 -1.712 -1.232 -4.403 -2.333 -5.588c-2.084 3.353 -3.257 3.353 -4.667 2.235"/>',
  ticket:
    '<path d="M15 5l0 2"/><path d="M15 11l0 2"/><path d="M15 17l0 2"/><path d="M5 5h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-3a2 2 0 0 0 0 -4v-3a2 2 0 0 1 2 -2"/>',
  star: '<path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z"/>',
  bookmark: '<path d="M18 7v14l-6 -4l-6 4v-14a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4z"/>',
  message:
    '<path d="M8 9h8"/><path d="M8 13h6"/><path d="M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12z"/>',
};
const EMO_IC = {
  "😂": "laughcry",
  "😭": "cry",
  "🥺": "cry",
  "😍": "moodheart",
  "👏": "confetti",
  "💯": "star",
  "💌": "mail", // 寫給對方的信（日記、時光膠囊）
  "📷": "camera",
  "📸": "camera",
  "🎲": "dice",
  "🌠": "sparkles",
  "⏳": "hourglass",
  "⬇": "download",
  "💬": "message",
  "📝": "pencil",
  "🤗": "heart",
  "💞": "heart",
  "💕": "heart",
  "💝": "heart",
  "❤": "heart",
  "💗": "heart",
  "✏": "pencil",
  "💡": "bulb",
  "🗓": "calendar",
  "📅": "calendar",
  "🎉": "sparkles",
  "🎄": "tree",
  "🎊": "sparkles",
  "🎂": "gift",
  "🎁": "gift",
  "🎋": "sparkles",
  "🎫": "ticket",
  "📱": "mobile",
  "💾": "cloud",
  "📦": "cloud",
  "♻": "refresh",
  "🔄": "refresh",
  "📋": "copy",
  "🗜": "database",
  "🔐": "lock",
  "🔒": "lock",
  "🔔": "bell",
  "🔕": "bell",
  "📨": "send",
  "✅": "check",
  "📌": "pin",
  "📖": "book",
  "🏆": "trophy",
  "⭐": "star",
  "⚠": "alert",
  "🔥": "flame",
  "🌈": "sparkles",
  "👑": "crown",
  "✨": "sparkles",
  "🕰": "history",
  "🗑": "trash",
};
// 介面上的表情符號一律換成同一套線條圖示（沒對應的就拿掉）；推播通知、日記內容、回應不經過這裡
const EMO_RE = /\p{Extended_Pictographic}\uFE0F?(?:\u200d\p{Extended_Pictographic}\uFE0F?)*\s*/gu;
const emoIco = (h) =>
  String(h).replace(EMO_RE, (e) => {
    const n = EMO_IC[e.trim().replace(/\uFE0F/g, "")];
    return n ? ico(n) : "";
  });
const leadIco = emoIco;
// 每個圖示的線條只放一次（頁面上的隱藏 <symbol>），用到的地方用 <use> 指過去：畫面裡的 HTML 少很多，重畫比較快
(function iconSprite() {
  const sp = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  sp.setAttribute("aria-hidden", "true");
  sp.setAttribute("style", "position:absolute;width:0;height:0;overflow:hidden");
  sp.innerHTML = Object.entries(ICONS)
    .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`)
    .join("");
  document.body.prepend(sp);
})();
const useIco = (n) => (ICONS[n] ? `<use href="#i-${n}"/>` : "");
const ico = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${useIco(n)}</svg>`;
const $ = (id) => document.getElementById(id);
let entries = []; // diary docs
// 新功能的資料存在 done/x~集合~id，沿用現有的 Firebase 規則，不用另外開權限
const store = {
  presence: [], // 誰現在開著基地（x~presence~名字，每分鐘更新一次）
  errs: [], // 網站出錯的紀錄（設定頁最下面看得到）
  birthdays: [],
  wishes: [],
  rounds: [],
  answers: [],
  passed: [],
  capsules: [],
  custom: [],
  fixes: [],
  hugs: [],
  replies: [],
  backups: [],
  bonus: [],
  reviews: [],
  wrote: [],
  push: [],
  remind: [],
  orig: [], // 照片原圖設定（cfg：Google Apps Script 網址）
  prefs: [], // 每個人的設定（id＝名字）：eve 晚上提醒時間 off/21/22/23（tools/remind.mjs 會讀）
  gifts: [], // 禮物點子（只顯示自己寫的）：text、by、at、done（送過了）
  dates: [], // 約會計畫：{date, title, stops:[{id, t, text, wish}], by, at, done}
  favs: [], // 珍藏（日記與照片）：id＝d_日記id 或 p_照片id，{kind, target, by, at}
};
function isFav(kind, id) {
  return !!id && store.favs.some((f) => f.id === kind + "_" + id);
}
function syncLbFav() {
  const b = $("lbFav");
  if (!b || !lbId) return;
  const on = isFav("p", lbId);
  b.classList.toggle("on", on);
  b.setAttribute("aria-pressed", String(on));
  b.innerHTML = ico("bookmark") + (on ? "已珍藏" : "珍藏");
}
async function toggleFav(kind, id, el) {
  if (!id) return;
  const fid = kind + "_" + id,
    old = store.favs.find((f) => f.id === fid);
  haptic(18);
  if (old) {
    store.favs = store.favs.filter((f) => f.id !== fid);
    syncLbFav();
    renderAll();
    try {
      db ? await commit(xRef("favs", fid).delete()) : saveLocal();
      toast("已取消珍藏");
    } catch (e) {
      if (!store.favs.some((f) => f.id === fid)) store.favs.push(old);
      syncLbFav();
      renderAll();
      toast(NOSAVE);
    }
  } else {
    const item = { id: fid, kind, target: id, by: myName(), at: nowIso() };
    store.favs = store.favs.concat([item]);
    if (el) popFloat(el, "⭐");
    syncLbFav();
    renderAll();
    try {
      db ? await commit(xRef("favs", fid).set({ kind, target: id, by: item.by, at: item.at })) : saveLocal();
      toast("已加入珍藏");
    } catch (e) {
      store.favs = store.favs.filter((f) => f.id !== fid);
      syncLbFav();
      renderAll();
      toast(NOSAVE);
    }
  }
}
// 刪除時在原本的資料上標記 trashed，30 天後才真的清掉
const trash = { diary: [], photos: [], wishes: [], capsules: [], custom: [], dates: [] };
let db = null;
// 出錯自動記錄（reportErr 在後面）：放在最前面，網站一開始跑就開始聽
window.addEventListener("error", (e) =>
  reportErr(
    e.message,
    `${
      String(e.filename || "")
        .split("/")
        .pop()
        .split("?")[0]
    }:${e.lineno}:${e.colno}`,
    e.error,
  ),
);
window.addEventListener("unhandledrejection", (e) => {
  const r = e.reason;
  reportErr(r && (r.message || r), "promise", r);
});
const LS = "love-base-v1";

function pad(n) {
  return String(n).padStart(2, "0");
}
function key(d) {
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}
function today() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
function dow(d) {
  return (d.getDay() + 6) % 7;
} // Mon=0
// 跟 esc 一樣，另外把 http(s) 網址變成可以點的連結（在新分頁打開）
// 連結顯示的字：拿掉 https:// 和 www.，太長就只留開頭（點下去還是完整網址），不然一個網址就佔好幾行
function linkLabel(escUrl) {
  const raw = escUrl.replace(/&amp;/g, "&").replace(/^https?:\/\/(?:www\.)?/i, "");
  return esc(raw.length > 30 ? raw.slice(0, 28) + "…" : raw);
}
function escLink(s) {
  return esc(s).replace(/https?:\/\/(?:(?!&quot;|&#39;|&lt;|&gt;)[^\s<>"'])+/g, (u) => {
    const tail = (u.match(/[.,，。、！!？?)）\]」』]+$/) || [""])[0],
      url = tail ? u.slice(0, -tail.length) : u;
    return `<a class="lnk" href="${url}" target="_blank" rel="noopener noreferrer">${linkLabel(url)}</a>${tail}`;
  });
}
function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}
// 搜尋結果標亮關鍵字：只改純文字節點，不影響 HTML 標籤、連結與按鈕
function markHits(root, q, sel) {
  if (!q || !root) return;
  const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
  root.querySelectorAll(sel).forEach((el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
      nodes = [];
    let n;
    while ((n = w.nextNode())) {
      rx.lastIndex = 0;
      if (n.nodeValue && rx.test(n.nodeValue)) nodes.push(n);
    }
    for (const t of nodes) {
      const frag = document.createDocumentFragment(),
        s = t.nodeValue;
      let last = 0,
        m;
      rx.lastIndex = 0;
      while ((m = rx.exec(s))) {
        if (m.index > last) frag.append(s.slice(last, m.index));
        const mk = document.createElement("mark");
        mk.className = "hl";
        mk.textContent = m[0];
        frag.append(mk);
        last = m.index + m[0].length;
        if (!m[0].length) break;
      }
      if (last < s.length) frag.append(s.slice(last));
      t.replaceWith(frag);
    }
  });
}
// action：{ label, fn }，例如刪除後的「復原」按鈕
function toast(msg, ms = 2200, action) {
  const t = $("toast");
  t.innerHTML = emoIco(esc(msg));
  // 提到誰（夏夏收到你的想念了、夏夏寫了日記…）就在前面放那個人的小頭像
  try {
    const s = String(msg),
      who = NAMES.filter((n) => s.includes(n)).sort((a, b) => s.indexOf(a) - s.indexOf(b))[0];
    if (who) t.insertAdjacentHTML("afterbegin", face(who, { mood: "happy" }));
  } catch (e) {}
  t.classList.toggle("has-act", !!action);
  if (action) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "toast-act";
    b.innerHTML = (action.icon ? ico(action.icon) : "") + esc(action.label);
    b.onclick = () => {
      t.hidden = true;
      action.fn();
    };
    t.append(b);
  }
  t.hidden = false;
  clearTimeout(toast.h);
  toast.h = setTimeout(() => (t.hidden = true), ms);
}
// 刪除後的提示：附「復原」按鈕，按錯了點一下就回來（之後也可以到設定的垃圾桶找）
const trashedToast = (c, id) =>
  toast("移到垃圾桶了", 6000, { label: "復原", icon: "undo", fn: () => restoreItem(c, id) });
const HAPTIC_KEY = "love-base-haptic",
  HAPTIC_LV_KEY = "love-base-haptic-level";
// 震動強度：網頁只能控制震多久，所以「強」就是震久一點（Android 才有效，iPhone 固定一種強度）
const HAPTIC_LV = { light: [1, 20], mid: [2, 40], strong: [3.5, 70] };
// 手機上記住的設定（localStorage）。無痕模式或關掉儲存時會出錯，統一在這裡接住。
function lsGet(k) {
  try {
    return localStorage.getItem(k) || "";
  } catch (e) {
    return "";
  }
}
function lsSet(k, v) {
  try {
    localStorage.setItem(k, v);
    return true;
  } catch (e) {
    return false;
  }
}
function lsDel(k) {
  try {
    localStorage.removeItem(k);
  } catch (e) {}
}
function lsJson(k, fallback = null) {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
let hapticLv = HAPTIC_LV[lsGet(HAPTIC_LV_KEY)] ? lsGet(HAPTIC_LV_KEY) : "mid";
let hapticOn = lsGet(HAPTIC_KEY) !== "off",
  booted = false;
// 震動回饋：Android 用 navigator.vibrate；iPhone 的 Safari 不支援它，
// 改用 iOS 18 起的開關元件：點一下 <input type="checkbox" switch> 會有系統的輕觸震動
// （只有在手指點擊、滑動放開這類操作當下才會震，iOS 17 以前沒有效果）
let iosTick = null;
function iosHaptic() {
  try {
    if (!iosTick) {
      iosTick = document.createElement("label");
      iosTick.setAttribute("aria-hidden", "true");
      iosTick.style.cssText =
        "position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;left:-9px;top:0";
      const sw = document.createElement("input");
      sw.type = "checkbox";
      sw.tabIndex = -1;
      sw.setAttribute("switch", "");
      iosTick.appendChild(sw);
      document.body.appendChild(iosTick);
    }
    iosTick.click();
  } catch (e) {}
}
let lastHaptic = 0;
