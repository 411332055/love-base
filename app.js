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
  b.innerHTML = ico("star") + (on ? "已珍藏" : "珍藏");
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
  } catch (e) {}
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
// ===== 慶祝畫面（解鎖新稱號、生日、週年、紀念日）=====
// 全螢幕撒彩帶＋中間一張卡片彈出來；同時有好幾個就排隊一個一個播；開了「減少動態效果」就不撒彩帶
// opt：{ icon: 圖示 HTML, title, sub, btn: 主按鈕字, act: 按主按鈕要做的事, tone: "pink"|"gold"|"ice" }
const partyQ = [];
let partyOn = false;
function celebrate(opt) {
  partyQ.push(opt);
  if (!partyOn) nextParty();
}
function confettiBurst(box, n = 46) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cols = ["var(--pink)", "var(--gold)", "var(--ice)", "var(--leaf)", "#ff9fc4", "#ffd36e"];
  let h = "";
  for (let i = 0; i < n; i++) {
    const x = (Math.random() * 100).toFixed(1),
      dx = ((Math.random() - 0.5) * 40).toFixed(1),
      r = Math.round(Math.random() * 720 - 360),
      d = (1.6 + Math.random() * 1.4).toFixed(2),
      dl = (Math.random() * 0.5).toFixed(2),
      w = 6 + Math.round(Math.random() * 6),
      round = Math.random() < 0.35;
    h += `<i style="left:${x}%;--dx:${dx}vw;--r:${r}deg;--d:${d}s;--dl:${dl}s;width:${w}px;height:${round ? w : Math.round(w * 0.45)}px;background:${cols[i % cols.length]};border-radius:${round ? "50%" : "2px"}"></i>`;
  }
  const c = document.createElement("div");
  c.className = "confetti";
  c.innerHTML = h; // esc-ok: 只有數字和固定的顏色
  box.append(c);
  setTimeout(() => c.remove(), 3600);
}
// 等開場動畫播完、網站在前景、沒有慶祝卡片時才做（愛心雨、連續天數慶祝這種一次性的動畫用）
function whenFree(fn) {
  if (document.documentElement.classList.contains("boot-in") || document.hidden || partyOn)
    setTimeout(() => whenFree(fn), 500);
  else fn();
}
// 全螢幕下一陣愛心雨（收到對方抱回來時）；開了「減少動態效果」就不下
function heartRain(n = 26, big = false) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("div");
  c.className = "heart-rain";
  c.setAttribute("aria-hidden", "true");
  let h = "";
  for (let i = 0; i < n; i++) {
    const x = (Math.random() * 96).toFixed(1),
      sz = (big ? 24 : 16) + Math.round(Math.random() * (big ? 34 : 18)),
      d = (2.2 + Math.random() * 1.6).toFixed(2),
      dl = (Math.random() * 1.4).toFixed(2),
      sw = ((Math.random() - 0.5) * 60).toFixed(0),
      col = i % 3 === 2 ? "var(--ice)" : "var(--pink)";
    h += `<i style="left:${x}%;width:${sz}px;height:${sz}px;--d:${d}s;--dl:${dl}s;--sw:${sw}px;color:${col}">${ico("heart")}</i>`;
  }
  c.innerHTML = h; // esc-ok: 只有數字、固定顏色和圖示
  document.body.append(c);
  haptic(30);
  setTimeout(() => c.remove(), 4800);
}
// 慶祝卡片兩邊的小角色：開心地一左一右跳（有節日裝扮）
const partyPal = (n) => {
  try {
    return face(n, { mood: "happy", deco: avDeco(n) });
  } catch (e) {
    return "";
  }
};
function nextParty() {
  // 開場動畫還在播、或網站在背景：等一下再出來
  if (document.documentElement.classList.contains("boot-in") || document.hidden) {
    partyOn = true;
    setTimeout(nextParty, 400);
    return;
  }
  const opt = partyQ.shift();
  if (!opt) {
    partyOn = false;
    return;
  }
  partyOn = true;
  const box = document.createElement("div");
  box.className = "party" + (opt.tone ? " tone-" + opt.tone : "");
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", opt.title);
  box.innerHTML =
    `<div class="party-card"><div class="party-pals">${partyPal(NAMES[0])}<div class="party-ic"${opt.color ? ` style="background:${opt.color}"` : ""}>${opt.icon}</div>${partyPal(NAMES[1])}</div><h2>${esc(opt.title)}</h2>` +
    (opt.sub ? `<p>${esc(opt.sub)}</p>` : "") +
    `<button class="btn" type="button" data-party-go>${esc(opt.btn || "好耶")}</button>` +
    (opt.act ? `<button class="btn ghost" type="button" data-party-x>之後再說</button>` : "") +
    `</div>`;
  document.body.append(box);
  haptic(40);
  requestAnimationFrame(() => box.classList.add("show"));
  confettiBurst(box);
  const t2 = setTimeout(() => confettiBurst(box, 30), 900);
  const close = (go) => {
    clearTimeout(t2);
    box.classList.remove("show");
    setTimeout(() => {
      box.remove();
      if (go && opt.act) opt.act();
      setTimeout(nextParty, 250);
    }, 260);
  };
  box.querySelector("[data-party-go]").onclick = () => close(true);
  const x = box.querySelector("[data-party-x]");
  if (x) x.onclick = () => close(false);
  box.addEventListener("click", (e) => e.target === box && close(false));
}
function haptic(ms = 22) {
  if (!hapticOn) return;
  // 打開網站還沒碰過畫面（開場、慶祝、收到抱抱的愛心雨）：瀏覽器不准震，叫了只會在背景報錯，直接略過
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  const now = Date.now();
  if (now - lastHaptic < 40) return;
  lastHaptic = now;
  try {
    const dur = Number.isFinite(ms) ? ms : 22;
    const [k, min] = HAPTIC_LV[hapticLv];
    if (navigator.vibrate) navigator.vibrate(Math.round(Math.max(dur * k, min)));
    else iosHaptic();
  } catch (e) {}
  try {
    pressPop();
  } catch (e) {}
}
// 按下去有回饋：剛點的按鈕「縮一下再彈回來」（iPhone 舊機或關掉震動也看得到）
// 只算真的點按鈕；導覽列、分段切換、幸福指數這些滑塊不彈（滑的時候會一直觸發）
let lastPress = null,
  lastPressAt = 0;
document.addEventListener(
  "pointerdown",
  (ev) => {
    const t = ev.target.closest && ev.target.closest("button,[role=button],.tile,a.btn");
    lastPress = t && !t.closest(".tabbar,.subnav,.filter,#hearts,.side") ? t : null;
    lastPressAt = Date.now();
  },
  { passive: true, capture: true },
);
function pressPop() {
  const el = lastPress;
  if (!el || Date.now() - lastPressAt > 700 || !el.isConnected || !el.animate) return;
  lastPress = null;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    el.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(.9)", offset: 0.3 },
        { transform: "scale(1.05)", offset: 0.7 },
        { transform: "scale(1)" },
      ],
      { duration: 340, easing: "ease-out", composite: "add" },
    );
  } catch (e) {}
}
// 滑塊統一震動體感：導覽列（tabBar / subNav）、分段切換槽（.filter）、幸福指數（#hearts）共用
const SLIDER_TICK_MS = 20;
function sliderTick(force = false) {
  if (force) lastHaptic = 0;
  haptic(SLIDER_TICK_MS);
}
function sliderDragEndTick(changed) {
  if (changed && !navigator.vibrate) sliderTick(true);
}
// 按表情時飄出來的小圖示：每種表情的飄法不同（往上飄／搖晃／眼淚往下滴／向四周炸開）
const FLOAT_KIND = { laughcry: "wob", cry: "drip", "r-clap": "burst", "r-star": "burst", "r-fire": "flick" };
function popFloat(el, ic = "💞") {
  haptic(25);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = el && el.getBoundingClientRect ? el.getBoundingClientRect() : null;
  const x0 = r && r.width ? r.left + r.width / 2 : innerWidth / 2;
  const y0 = r && r.height ? r.top + r.height / 2 : innerHeight * 0.7;
  const em = typeof reN === "function" ? reN(String(ic)) : String(ic);
  const ri = typeof REACT_IC !== "undefined" ? REACT_IC[em] : null;
  const name = ri ? ri[0] : EMO_IC[String(ic).replace(/\uFE0F/g, "")] || "heart";
  const kind = FLOAT_KIND[name] || "up";
  const n = kind === "burst" ? 8 : 6;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span");
    s.className = "float-pop fp-" + kind;
    if (ri) s.style.setProperty("--rc", ri[1]);
    s.innerHTML = ico(kind === "drip" ? "r-drop" : name);
    s.style.left = x0 + (Math.random() * 44 - 22) + "px";
    s.style.top = y0 + (Math.random() * 16 - 8) + "px";
    let dx = Math.random() * 70 - 35,
      dy = -55 - Math.random() * 55;
    if (kind === "burst") {
      const ang = (i / n) * Math.PI * 2 + Math.random() * 0.5,
        d = 48 + Math.random() * 30;
      dx = Math.cos(ang) * d;
      dy = Math.sin(ang) * d - 14;
    } else if (kind === "drip") {
      dx = Math.random() * 40 - 20;
      dy = 40 + Math.random() * 40;
    }
    s.style.setProperty("--dx", dx.toFixed(1) + "px");
    s.style.setProperty("--dy", dy.toFixed(1) + "px");
    s.style.setProperty("--rot", (Math.random() * 360 - 180).toFixed(0) + "deg");
    s.style.animationDelay = (kind === "drip" ? i * 60 : i * 25) + "ms";
    document.body.append(s);
    setTimeout(() => s.remove(), 1300);
  }
}

function dayOf(iso) {
  const d = new Date(iso);
  return isNaN(d) ? "" : key(d);
}
function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function fromKey(k) {
  const [y, m, d] = String(k || "")
    .split("-")
    .map(Number);
  return y && m && d ? new Date(y, m - 1, d) : today();
}
function shortDate(k) {
  const [y, m, d] = String(k || "")
    .split("-")
    .map(Number);
  if (!y || !m || !d) return "";
  return y === today().getFullYear() ? `${m}/${d}` : `${y}/${m}/${d}`;
}
// 摘要裡的一行字：網址換成「網站 的連結」，不然一長串網址會把一行撐成好幾行
const briefText = (t) =>
  String(t || "")
    .replace(/https?:\/\/(?:www\.)?([^/\s]+)\S*/g, "$1 的連結")
    .replace(/\s+/g, " ")
    .trim();
// 回憶書的日期範圍：一律寫年份，印出來以後看也知道是哪一年
function fullDate(k) {
  const [y, m, d] = String(k || "")
    .split("-")
    .map(Number);
  return y && m && d ? `${y}/${m}/${d}` : "";
}
const byAt = (a, b) => String(a.at).localeCompare(String(b.at));
const nameOf = (n) => (n ? n + (n === myName() ? "（我）" : "") : "未署名");
const nowIso = () => new Date().toISOString();
const debounce = (fn, ms = 120) => {
  let t = 0;
  return () => {
    clearTimeout(t);
    t = setTimeout(fn, ms);
  };
};
let busyOps = 0,
  pendingWrites = 0;
function withBusy(fn) {
  busyOps++;
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      busyOps = Math.max(0, busyOps - 1);
    });
}
window.addEventListener("beforeunload", (ev) => {
  if (
    busyOps > 0 ||
    (navigator.onLine && (pendingWrites > 0 || pendingSync.done || pendingSync.diary || pendingSync.photos))
  ) {
    ev.preventDefault();
    ev.returnValue = "";
  }
});
// 離線或學校弱網時，寫入已先進本機 IndexedDB 佇列；最多等 ms 毫秒就先放行畫面，背景繼續同步。
// 回傳 true 表示已在時限內寫上雲端，false 表示還在背景同步中；lastCommitP 保留真正的雲端寫入 Promise，供推播等待。
const QUEUED_HINT = "已先存在手機，請停留幾秒，等上方顯示「兩人同步中」再關掉喔";
let lastCommitP = Promise.resolve();
let lastCommitSynced = true;
const commit = (p, ms = 2500) => {
  pendingWrites++;
  updateSyncStatus();
  const tracked = Promise.resolve(p);
  lastCommitP = tracked;
  tracked
    .finally(() => {
      pendingWrites = Math.max(0, pendingWrites - 1);
      updateSyncStatus();
    })
    .catch(() => {});
  if (!navigator.onLine) {
    lastCommitSynced = false;
    tracked.catch(() => {});
    return Promise.resolve(false);
  }
  let settled = false;
  const done = tracked.then(
    () => {
      settled = true;
      return true;
    },
    (err) => {
      settled = true;
      throw err;
    },
  );
  return Promise.race([
    done,
    new Promise((res) =>
      setTimeout(() => {
        if (!settled) tracked.catch(() => {});
        res(false);
      }, ms),
    ),
  ]).then((ok) => {
    lastCommitSynced = !!ok;
    return !!ok;
  });
};
const saveToast = (okMsg, synced = lastCommitSynced) => (synced ? toast(okMsg) : toast(QUEUED_HINT, 4500));
const xRef = (c, id) => db.collection("done").doc(`x~${c}~${id}`);
// 44：以前的版本存在手機裡、現在已經用不到的東西，打開時順手清掉
["love-base-focus", "love-base-focus2"].forEach((k) => {
  try {
    localStorage.removeItem(k);
  } catch (e) {}
});
// ===== 每月封存 =====
// 每天 00:00 的自動提醒（tools/remind.mjs）會把 60 天前、之後不會再改的紀錄（今天有寫、加分、抽題過關、抽題、回答）
// 打包成一個月一筆 x~arch~YYYY-MM：{ items: { "種類~id": 原本的欄位 } }，原本那幾百筆就刪掉。
// 網站每次打開都要讀整個 done，這樣筆數不會一直長；讀進來時在這裡攤開，用起來跟原本一模一樣。
const ARCH_PREFIX = "x~arch~",
  archIdx = new Map();
function unpackArch(v) {
  Object.entries(v?.items || {}).forEach(([k, item]) => {
    const i = k.indexOf("~"),
      c = k.slice(0, i),
      id = k.slice(i + 1);
    if (!store[c] || !id || !item || item.trashed) return;
    archIdx.set(k, { id, ...item });
    const arr = store[c],
      at = arr.findIndex((x) => x.id === id);
    if (at < 0) arr.push({ id, ...item });
  });
}

// 先放進畫面再存：按下去馬上看到結果，存檔在背景進行；存失敗就從畫面拿掉並丟出錯誤
async function addDoc(c, data) {
  const id = db ? db.collection("done").doc().id : "l" + Date.now() + Math.random().toString(36).slice(2, 6);
  if (!store[c].find((x) => x.id === id)) store[c].push({ id, ...data });
  if (!db) saveLocal();
  renderAll();
  if (!db) return true;
  try {
    return await commit(xRef(c, id).set(data));
  } catch (e) {
    const i = store[c].findIndex((x) => x.id === id);
    if (i >= 0) store[c].splice(i, 1);
    renderAll();
    throw e;
  }
}
async function updDoc(c, id, data) {
  const w = store[c].find((x) => x.id === id);
  if (!w) return;
  const old = { ...w };
  Object.assign(w, data);
  renderAll();
  try {
    db ? await commit(xRef(c, id).update(data)) : saveLocal();
  } catch (e) {
    Object.assign(w, old);
    renderAll();
    toast(NOSAVE);
  }
}
const TRASH_DAYS = 30;
const trashMark = () => ({ at: nowIso(), by: myName() });
async function delDoc(c, id) {
  const item = store[c].find((x) => x.id === id);
  if (!item) return;
  const mark = trashMark();
  store[c] = store[c].filter((x) => x.id !== id);
  trash[c].push({ ...item, trashed: mark });
  renderAll();
  try {
    db ? await commit(xRef(c, id).update({ trashed: mark })) : saveLocal();
    trashedToast(c, id);
  } catch (e) {
    store[c].push(item);
    trash[c] = trash[c].filter((x) => x.id !== id);
    renderAll();
    toast("刪除失敗");
  }
}
function confirmTap(b, label, resetLabel = b.textContent, ms = 3000) {
  // 按鈕上有圖示時，恢復時把圖示一起放回去（文字一樣就用原本的 HTML）
  const reset = () => {
    const t = typeof resetLabel === "function" ? resetLabel() : resetLabel;
    if (b._html != null && t === b._text) b.innerHTML = b._html;
    else b.textContent = t;
  };
  if (b.dataset.confirm) {
    delete b.dataset.confirm;
    reset();
    return true;
  }
  b._html = b.innerHTML;
  b._text = b.textContent;
  b.dataset.confirm = 1;
  b.textContent = label;
  setTimeout(() => {
    if (b.isConnected && b.dataset.confirm) {
      delete b.dataset.confirm;
      reset();
    }
  }, ms);
  return false;
}
function armDelete(box, c, fn = (id) => delDoc(c, id), label = "再按一次") {
  box.querySelectorAll(".del").forEach((b) => {
    b.onclick = () => {
      if (confirmTap(b, label, "刪除")) fn(b.dataset.id);
    };
  });
}

/* ===== 計分、稱號、連續天數與紀念日 ===== */
// 兩個人當天都有寫日記或傳照片才算連續，或用補簽卡補上的日子
function onTimeDays() {
  return [...dayRecords()].filter(([, r]) => r.onTime.size >= need()).map(([d]) => d);
}
function activeDays() {
  return new Set([...onTimeDays(), ...store.fixes.map((f) => f.day)]);
}
function streakBonus() {
  let bonus = 0,
    run = 0,
    prev = null;
  for (const d of [...activeDays()].map(fromKey).sort((a, b) => a - b)) {
    run = prev && key(addDays(prev, 1)) === key(d) ? run + 1 : 1;
    if (run % STREAK_STEP === 0) bonus += STREAK_BONUS;
    prev = d;
  }
  return bonus;
}
function renderStreak() {
  const a = activeDays(),
    t = today();
  let c = a.has(key(t)) ? t : addDays(t, -1),
    n = 0;
  while (a.has(key(c))) {
    n++;
    c = addDays(c, -1);
  }
  const cards = Math.floor(onTimeDays().length / STREAK_STEP) - store.fixes.length;
  // 一張卡補一天：手上的卡夠補滿整段空缺才能補
  const gap = [];
  let d = c;
  while (cards > 0 && gap.length < cards && !a.has(key(d))) {
    gap.push(d);
    d = addDays(d, -1);
  }
  const repair = gap.length > 0 && a.has(key(d)),
    md = (x) => `${x.getMonth() + 1}/${x.getDate()}`,
    tk = key(t),
    todayWho = new Set([
      ...(dayRecords().get(tk)?.onTime || []),
      ...photosOn(tk)
        .map((p) => p.by)
        .filter(Boolean),
    ]);
  // 左邊大大的連續天數，右邊這週一到週日的小圓點（兩個人都打卡＝填滿，今天只有一個人＝半滿），其他資訊縮小放下面
  // 這週一到週日：還沒到的日子顯示淡淡的空圈
  const mon = addDays(t, -((t.getDay() + 6) % 7));
  const week = [...Array(7)].map((_, i) => {
    const day = addDays(mon, i),
      k = key(day),
      full = a.has(k),
      half = !full && k === tk && todayWho.size > 0;
    return `<i class="stk-d${full ? " on" : half ? " half" : ""}${k === tk ? " now" : ""}${k > tk ? " later" : ""}" title="${md(day)}"><b></b><small>${"日一二三四五六"[day.getDay()]}</small></i>`;
  });
  // 31：內容沒變就不重畫（不然收到新資料時，正在播的慶祝動畫、彩帶會被洗掉）
  const me = myName(),
    hasDateToday = datesOn(tk).some((d) => !d.done);
  const palsHtml = NAMES.map((nm) => {
    const ok = todayWho.has(nm),
      love = nm !== me && store.hugs.some((h) => h.by === nm && !h.backAt),
      st = palStateOf(nm),
      dm = diaryMood(nm),
      mood = love ? "love" : st?.mood || dm || (hasDateToday ? "excited" : ok ? "happy" : "sleepy"),
      stTag =
        nm === me
          ? `<button type="button" class="pal-st${st ? " on" : ""}" data-stpick aria-label="${st ? "修改現在的狀態：" + esc(st.label) : "設定現在的狀態"}">${st ? esc(st.label) : "＋狀態"}</button>`
          : st
            ? `<span class="pal-st on">${esc(st.label)}</span>`
            : "";
    return `<span class="pal${ok ? " ok" : ""}">${face(nm, { mood, deco: avDeco(nm) })}<b>${nm}</b>${ok ? ico("check") : "<small>還沒</small>"}${stTag}</span>`;
  }).join(hasDateToday ? `<span class="date-mid" aria-hidden="true">${ico("heart")}</span>` : "");
  const stkHtml =
    `<div class="stk-top"><div class="stk-n${n ? "" : " zero"}">${ico("flame")}<span>連續</span><b class="num">${n}</b><span>天</span></div>` +
    `<div class="stk-week" aria-label="這週的簽到">${week.join("")}</div></div>` +
    `<div class="stk-sub"><span>再 ${STREAK_STEP - (n % STREAK_STEP)} 天 +${STREAK_BONUS} XP</span><span>${ico("ticket")}補簽卡 ${Math.max(0, cards)} 張</span>` +
    `<span class="stk-who${hasDateToday ? " date-day" : ""}">今天：${palsHtml}</span></div>` +
    `${repair ? `<button class="btn" type="button" id="fixBtn">補上 ${gap.length > 1 ? `${md(gap[gap.length - 1])}～${md(gap[0])}（用 ${gap.length} 張）` : md(c)}</button>` : ""}`;
  if (renderStreak.html !== stkHtml) {
    renderStreak.html = stkHtml;
    $("streak").innerHTML = stkHtml;
  }
  // 27：今天兩個人都完成了 → 一天一次：火焰跳一下、數字從昨天數到今天、撒一點彩帶
  if (dataReady && a.has(tk) && lsGet("love-base-stk-cheer") !== tk) {
    lsSet("love-base-stk-cheer", tk);
    whenFree(() => {
      const box = $("streak"),
        nEl = box.querySelector(".stk-n"),
        num = nEl && nEl.querySelector(".num");
      if (!nEl) return;
      if (num && n > 1) num.textContent = n - 1;
      nEl.classList.remove("cheer");
      void nEl.offsetWidth;
      nEl.classList.add("cheer");
      setTimeout(() => {
        if (num) num.textContent = n;
      }, 420);
      box.style.position ||= "relative";
      confettiBurst(box, 22);
      haptic(35);
      toast(n > 1 ? `今天兩個人都完成了，連續 ${n} 天！` : "今天兩個人都完成了！");
    });
  }
  if (repair)
    $("fixBtn").onclick = async () => {
      try {
        for (const x of gap) await addDoc("fixes", { day: key(x), at: nowIso(), by: myName(), manual: true });
        toast("補簽成功 🎫");
      } catch (e) {
        toast(NOSAVE);
      }
    };
}

// 所有 XP 都要兩個人一起達成：日期 -> 誰寫了日記、誰傳了照片、誰當天就完成
let _dayRecs = null,
  _totalXP = null;
function dayRecords() {
  if (_dayRecs) return _dayRecs;
  const m = new Map(),
    get = (d) => {
      if (!m.has(d)) m.set(d, { diary: new Set(), photo: new Set(), onTime: new Set() });
      return m.get(d);
    };
  entries.forEach((e) => {
    if (!e.by) return;
    const r = get(e.date);
    r.diary.add(e.by);
    if (dayOf(e.at) === e.date) r.onTime.add(e.by);
  });
  store.wrote.forEach((w) => {
    if (!w.by) return;
    const r = get(w.date);
    r.diary.add(w.by);
    if (dayOf(w.at) === w.date) r.onTime.add(w.by);
  });
  store.bonus.forEach((b) => {
    if (!b.by) return;
    const r = get(b.date);
    r.photo.add(b.by);
    if (dayOf(b.at) === b.date) r.onTime.add(b.by);
  });
  _dayRecs = m;
  return m;
}
const whoDid = (r) => new Set([...r.diary, ...r.photo]);
function togetherDays() {
  return [...dayRecords()].filter(([, r]) => whoDid(r).size >= need()).map(([d]) => d);
}
function totalXP() {
  if (_totalXP !== null) return _totalXP;
  let xp = 0;
  for (const [d, r] of dayRecords()) {
    if (d < DIARY_XP_END && r.diary.size >= need()) xp += DIARY_XP;
    if (r.photo.size >= need()) xp += PHOTO_BONUS;
  }
  const reviews = new Map();
  store.reviews.forEach((r) => {
    if (!r.by) return;
    if (!reviews.has(r.date)) reviews.set(r.date, new Set());
    reviews.get(r.date).add(r.by);
  });
  for (const who of reviews.values()) if (who.size >= need()) xp += SUNDAY_TASK.xp;
  const passed = new Set(store.passed.map((p) => p.id));
  store.rounds.forEach((r) => {
    if (pairOf(r.id).length >= need()) passed.add(r.id);
  });
  xp += passed.size * DRAW_XP;
  _totalXP = xp + streakBonus();
  return _totalXP;
}

function nextAnniv() {
  const t = today(),
    m = LOVE_START.getMonth(),
    d = LOVE_START.getDate();
  let n = new Date(t.getFullYear(), m, d);
  if (n <= t) n = new Date(t.getFullYear() + 1, m, d);
  return n;
}
// 生日倒數：存在 done 的 x~birthdays~名字，只記月和日
function bdayOf(n) {
  return store.birthdays.find((b) => b.id === n);
}
function renderBdays() {
  const t = today();
  // 生日記在手機裡，開場動畫（index.html 開頭，資料還沒載入）才知道今天是不是誰的生日
  lsSet("love-base-bdays", JSON.stringify(store.birthdays.map((b) => [b.id, b.m, b.d])));
  // 週年和兩個人的生日倒數：縮短成小膠囊排在同一行（完整的說法放在 title 和讀螢幕軟體）
  const aLeft = Math.round((nextAnniv() - t) / 864e5),
    aDay = `${LOVE_START.getMonth() + 1}/${LOVE_START.getDate()}`;
  $("bdays").innerHTML =
    `<span title="距離 ${aDay} 週年還有 ${aLeft} 天" aria-label="距離 ${aDay} 週年還有 ${aLeft} 天">${ico("heart")}週年<b class="num">${aLeft}</b>天</span>` +
    NAMES.map((n) => {
      const b = bdayOf(n);
      if (!b || !b.m || !b.d) return "";
      let nx = new Date(t.getFullYear(), b.m - 1, b.d);
      if (nx < t) nx = new Date(t.getFullYear() + 1, b.m - 1, b.d);
      const left = Math.round((nx - t) / 864e5),
        who = n === myName() ? "我" : n,
        full = left === 0 ? `今天是${who}的生日！` : `${who}的生日還有 ${left} 天`;
      return left === 0
        ? `<span class="today">${ico("gift")}${full}</span>`
        : `<span title="${full}" aria-label="${full}">${ico("gift")}${who}<b class="num">${left}</b>天</span>`;
    }).join("");
  const f = $("bdayForm");
  if (f.contains(document.activeElement)) return;
  f.innerHTML = NAMES.map((n) => {
    const b = bdayOf(n) || {};
    return (
      `<div class="bday-row"><b>${esc(n)}</b><select data-bm="${esc(n)}" aria-label="${esc(n)}的生日月份">` +
      `<option value="">月</option>${[...Array(12)].map((_, i) => `<option value="${i + 1}" ${b.m === i + 1 ? "selected" : ""}>${i + 1} 月</option>`).join("")}` +
      `</select><select data-bd="${esc(n)}" aria-label="${esc(n)}的生日日期">` +
      `<option value="">日</option>${[...Array(31)].map((_, i) => `<option value="${i + 1}" ${b.d === i + 1 ? "selected" : ""}>${i + 1} 日</option>`).join("")}` +
      `</select></div>`
    );
  }).join("");
  f.querySelectorAll("select").forEach((sel) => (sel.onchange = () => saveBday(sel.dataset.bm || sel.dataset.bd)));
}
async function saveBday(n) {
  const m = Number(document.querySelector(`[data-bm="${n}"]`).value),
    d = Number(document.querySelector(`[data-bd="${n}"]`).value);
  if (!m || !d) return;
  if (new Date(2024, m - 1, d).getMonth() !== m - 1) {
    toast(`${m} 月沒有 ${d} 日`);
    return;
  }
  const doc = { m, d, by: myName(), at: nowIso() };
  store.birthdays = store.birthdays.filter((b) => b.id !== n).concat([{ id: n, ...doc }]);
  try {
    if (db) await commit(xRef("birthdays", n).set(doc));
    else saveLocal();
    toast(`${n}的生日記好了 🎂`);
  } catch (e) {
    toast(NOSAVE);
  }
  document.activeElement && document.activeElement.blur();
  renderBdays();
}
function renderAnniv() {
  const t = today(),
    n = Math.round((t - LOVE_START) / 864e5) + 1;
  const isDay = t > LOVE_START && t.getMonth() === LOVE_START.getMonth() && t.getDate() === LOVE_START.getDate();
  const isMile = MILE_DAYS.includes(n) || (n >= 100 && n % 100 === 0);
  $("anniv").innerHTML =
    (isDay
      ? `${ico("sparkles")}今天是我們的 ${t.getFullYear() - LOVE_START.getFullYear()} 週年！`
      : isMile
        ? `${ico("sparkles")}今天是在一起第<span class="num">${n}</span>天紀念日！`
        : `在一起第<span class="num">${n}</span>天`) + "";
}

// 28：點首頁「在一起第 N 天」→ 數字彈一下、冒愛心，輪流說一個小知識
let annivTip = 0;
function annivTap() {
  const el = $("anniv"),
    n = Math.round((today() - LOVE_START) / 864e5) + 1,
    mins = Math.max(1, Math.round((Date.now() - LOVE_START) / 6e4)),
    fmt = (v) => v.toLocaleString("zh-Hant"),
    next = [30, 50, 100, 200, 300, 365, 500, 520, 600, 700, 730, 800, 900, 1000, 1095, 1314].find((m) => m > n),
    tips = [
      `在一起 ${fmt(Math.floor(mins / 60))} 個小時了`,
      `在一起 ${fmt(mins)} 分鐘了`,
      `一起看過 ${fmt(n)} 次日出`,
      next ? `再 ${next - n} 天就是第 ${next} 天` : `已經一起走過 ${fmt(n)} 天`,
      `心跳了大約 ${fmt(Math.round(mins * 72))} 下，每一下都算數`,
    ];
  const num = el.querySelector(".num");
  if (num) {
    num.classList.remove("pop");
    void num.offsetWidth;
    num.classList.add("pop");
  }
  popFloat(num || el, "💕");
  toast(tips[annivTip++ % tips.length]);
}
$("anniv").onclick = annivTap;
$("anniv").setAttribute("role", "button");
function renderHUD() {
  renderAnniv();
  renderBdays();
  const xp = totalXP();
  $("xp").textContent = xp;
  let cur = null,
    next = TITLES[0],
    prev = 0;
  for (const t of TITLES) {
    if (xp >= t[0]) {
      cur = t;
      prev = t[0];
    } else {
      next = t;
      break;
    }
  }
  if (cur && cur === TITLES[TITLES.length - 1]) next = null;
  $("curTitle").innerHTML = cur ? titleBadge(cur) + esc(cur[1]) : "尚未解鎖";
  if (next) {
    $("nextText").textContent = `再 ${next[0] - xp} XP 解鎖「${next[1]}」`;
    $("barFill").style.width = Math.max(3, ((xp - prev) / (next[0] - prev)) * 100) + "%";
  } else {
    $("nextText").textContent = "已經滿等了，繼續累積回憶吧！";
    $("barFill").style.width = "100%";
  }
  const shownTitle = cur || TITLES[0];
  const rung = (t, st) =>
    `<div class="rung ${xp >= t[0] ? "on" : ""}"><span class="need num">${t[0]} XP</span><span class="name">${titleBadge(t)}${esc(t[1])}</span>` +
    `<span class="st">${st || (xp >= t[0] ? "已解鎖" : "未解鎖")}</span></div>`;
  $("ladderList").innerHTML = rung(shownTitle, cur ? "最近達成" : "下一個");
  $("ladderRest").innerHTML = TITLES.filter((t) => t !== shownTitle)
    .map((t) => rung(t))
    .join("");
  $("ladderN").textContent = `${TITLES.length - 1} 個`;
  checkTitleUp(cur, next);
  renderBadges();
}
// ===== 週年回顧（像 IG 限時動態一頁一頁滑）=====
// year：第幾年（1 開始），不給就用最近一年；點右邊下一頁、點左邊上一頁、按住暫停、往下滑或返回鍵結束
const RECAP_MS = 6500;
let recap = null;
// month：第幾個月（1 開始，例如 11/4～12/3 是第 1 個月）；有給就做「這個月」的回顧
function loveMonthStart(m) {
  return new Date(LOVE_START.getFullYear(), LOVE_START.getMonth() + m - 1, LOVE_START.getDate());
}
// 到今天為止已經「滿」幾個月（12/4 起是 1）
function monthsDone() {
  const t = today();
  let m = (t.getFullYear() - LOVE_START.getFullYear()) * 12 + t.getMonth() - LOVE_START.getMonth();
  if (t.getDate() < LOVE_START.getDate()) m--;
  return Math.max(0, m);
}
// cal＝日曆年（例如 2026）：「我們的 2026」年度回顧，從 1/1（或在一起那天）到 12/31
function recapData(year, month, cal) {
  const y0 = LOVE_START.getFullYear() + year - 1,
    from = cal
      ? new Date(Math.max(new Date(cal, 0, 1), LOVE_START))
      : month
        ? loveMonthStart(month)
        : new Date(y0, LOVE_START.getMonth(), LOVE_START.getDate()),
    to = cal
      ? new Date(cal, 11, 31)
      : month
        ? addDays(loveMonthStart(month + 1), -1)
        : addDays(new Date(y0 + 1, LOVE_START.getMonth(), LOVE_START.getDate()), -1),
    a = key(from),
    b = key(to),
    inR = (k) => String(k) >= a && String(k) <= b,
    es = entries.filter((e) => inR(e.date)),
    ps = calAllPhotos().filter((p) => inR(p.date) && !p.trashed),
    esIds = new Set(es.map((e) => e.id)),
    days = Math.round((Math.min(to, today()) - from) / 864e5) + 1;
  // 數最常出現的字（用「、，, 和 跟」切開）
  // 同一天同一個東西只算一次（兩個人那天都寫「拉麵」算一起吃了一次）；list 是 [日子, 文字]
  const top = (list, n = 3) => {
    const seen = new Set(),
      cnt = new Map();
    list.forEach(([day, t]) =>
      String(t || "")
        .split(/[、，,／/+＋\s]|和|跟/)
        .map((x) => x.trim())
        .filter((x) => x && x.length <= 12)
        .forEach((x) => {
          if (seen.has(day + "|" + x)) return;
          seen.add(day + "|" + x);
          cnt.set(x, (cnt.get(x) || 0) + 1);
        }),
    );
    return [...cnt.entries()].sort((x, y) => y[1] - x[1]).slice(0, n);
  };
  const emo = new Map();
  store.replies
    .filter((r) => r.kind === "emo" && esIds.has(r.entry))
    .forEach((r) => emo.set(reN(r.text), (emo.get(reN(r.text)) || 0) + 1));
  // 每月回顧的「最幸福的一天」看對方的日記（對方哪天最開心）；對方這個月沒打分數才用兩個人的
  const rated = es.filter((e) => e.happy),
    other = NAMES.find((n) => n !== myName()),
    theirs = month ? rated.filter((e) => e.by === other) : [],
    best = [...(theirs.length ? theirs : rated)].sort(
      (x, y) => y.happy - x.happy || String(y.date).localeCompare(String(x.date)),
    )[0],
    funs = es.filter((e) => e.funny),
    rounds = store.rounds.filter((r) => inR(roundDay(r)) && pairOf(r.id).length >= need());
  return {
    year,
    month,
    n: month || year,
    span: month ? "個月" : "年",
    word: cal ? "今年" : month ? "這個月" : "這一年",
    cal: cal || 0,
    title: cal ? String(cal) : `第 ${month || year} ${month ? "個月" : "年"}`,
    next: cal ? `${cal + 1} 也一起吧` : `第 ${(month || year) + 1} ${month ? "個月" : "年"}也一起吧`,
    // 第一個月（或包含在一起那天的年度回顧）：多一頁「我們的第一次」
    firsts: month === 1 || (cal && cal === LOVE_START.getFullYear()) ? firstsOf() : null,
    a,
    b,
    days,
    entries: es.length,
    photos: ps,
    together: togetherDays().filter(inR).length,
    rounds: rounds.length,
    hugs: store.hugs.filter((h) => h.backAt && inR(dayOf(h.backAt))).length,
    miss: missCount(a, b),
    avg: rated.length ? (rated.reduce((s, e) => s + +e.happy, 0) / rated.length).toFixed(1) : "",
    best,
    bestWho: theirs.length ? nameOf(other) : "",
    foods: top(es.map((e) => [e.date, e.food])),
    moods: top(
      es.map((e) => [e.date + e.by, e.mood]),
      2,
    ),
    emo: [...emo.entries()].sort((x, y) => y[1] - x[1]).slice(0, 3),
    fun: funs.length ? funs[Math.floor(funs.length / 2)] : null,
    round: rounds.length ? rounds[rounds.length - 1] : null,
    wishes: store.wishes.filter((w) => w.done && inR(w.doneDate)),
    dates: store.dates.filter((d) => d.done && inR(d.date)).length,
  };
}
const recapPal = (n) => {
  try {
    return face(n, { mood: "happy", deco: avDeco(n) });
  } catch (e) {
    return "";
  }
};
// 我們的第一次：第一篇日記、第一張照片、第一次約會、第一個完成的心願
function firstsOf() {
  const by = (a, b) =>
    String(a.date || "").localeCompare(String(b.date || "")) || String(a.at || "").localeCompare(String(b.at || ""));
  const s0 = key(LOVE_START),
    ok = (k) => !!k && String(k) >= s0;
  return {
    diary: entries.filter((e) => ok(e.date)).sort(by)[0] || null,
    photo:
      calAllPhotos()
        .filter((p) => ok(p.date) && !p.trashed)
        .sort(by)[0] || null,
    date: store.dates.filter((d) => d.done && ok(d.date)).sort(by)[0] || null,
    wish:
      store.wishes
        .filter((w) => w.done && ok(w.doneDate))
        .sort((a, b) => String(a.doneDate).localeCompare(String(b.doneDate)))[0] || null,
  };
}
function recapPages(d) {
  const P = [],
    num = (n, unit) => `<b class="rc-num num" data-to="${+n || 0}">0</b><small>${unit}</small>`;
  P.push({
    c: "c1",
    h: `<div class="rc-pals">${recapPal(NAMES[0])}${recapPal(NAMES[1])}</div><p class="rc-k">我們的</p><h2 class="rc-big">${esc(d.title)}</h2><p>${esc(fullDate(d.a))} ～ ${esc(fullDate(d.b))}</p><p class="rc-k">一起走過 <b class="num">${d.days}</b> 天</p>`,
  });
  if (d.firsts && (d.firsts.diary || d.firsts.photo || d.firsts.date)) {
    const f = d.firsts;
    P.push({
      c: "c9",
      h:
        `<div class="rc-ic">${ico("sparkles")}</div><p class="rc-k">還記得嗎？</p><h2 class="rc-big">我們的第一次</h2>` +
        (f.photo
          ? `<div class="rc-first-ph"><img src="${esc(picCache.get(f.photo.id) || f.photo.th)}" alt=""><small>第一張照片・${esc(shortDate(f.photo.date))}</small></div>`
          : "") +
        `<ul class="rc-firsts">` +
        (f.diary
          ? `<li style="--i:0">${ico("notebook")}<span><b>第一篇日記</b>${esc(shortDate(f.diary.date))}・${esc(f.diary.by || "")}${bookSay(f.diary) ? `<em>「${esc(bookSay(f.diary))}」</em>` : ""}</span></li>`
          : "") +
        (f.date
          ? `<li style="--i:1">${ico("calendar")}<span><b>第一次約會</b>${esc(shortDate(f.date.date))}${f.date.title ? `・${esc(f.date.title)}` : ""}</span></li>`
          : "") +
        (f.wish
          ? `<li style="--i:2">${ico("check")}<span><b>第一個完成的心願</b>${esc(f.wish.text)}</span></li>`
          : "") +
        `</ul>`,
    });
  }
  P.push({
    c: "c2",
    h:
      `<p class="rc-k">${d.word}，我們一起</p><div class="rc-grid">` +
      `<div>${num(d.entries, "篇日記")}</div><div>${num(d.photos.length, "張照片")}</div>` +
      `<div>${num(d.together, "天都完成")}</div><div>${num(d.rounds, "題抽題過關")}</div>` +
      NAMES.filter((n) => d.miss[n])
        .map((n) => `<div>${num(d.miss[n], `次${esc(nameOf(n))}說想你`)}</div>`)
        .join("") +
      (d.hugs ? `<div>${num(d.hugs, "次抱抱")}</div>` : "") +
      (d.dates ? `<div>${num(d.dates, "次約會")}</div>` : "") +
      `</div>`,
  });
  if (d.best)
    P.push({
      c: "c3",
      h:
        `<div class="rc-ic">${ico("star")}</div><p class="rc-k">${d.bestWho ? `${esc(d.bestWho)}最幸福的一天` : "最幸福的一天"}</p><h2 class="rc-big">${esc(mdw(d.best.date))}</h2>` +
        `<p class="rc-stars">${esc(d.best.happy)} / 10</p>` +
        (bookSay(d.best)
          ? `<blockquote>${esc(bookSay(d.best))}<small>— ${esc(d.best.by || "")}</small></blockquote>`
          : "") +
        (d.avg ? `<p class="rc-k">${d.word}平均幸福指數 <b class="num">${d.avg}</b></p>` : ""),
    });
  if (d.foods.length)
    P.push({
      c: "c4",
      h:
        `<div class="rc-ic">${ico("food")}</div><p class="rc-k">最常一起吃的</p>` +
        `<ol class="rc-rank">${d.foods.map(([f, n], i) => `<li style="--i:${i}"><b>${esc(f)}</b><small>${n} 次</small></li>`).join("")}</ol>`,
    });
  if (d.emo.length || d.moods.length)
    P.push({
      c: "c5",
      h:
        (d.emo.length
          ? `<p class="rc-k">最常按給對方的</p><div class="rc-emo">${d.emo
              .map(
                ([e, n], i) =>
                  `<span style="--i:${i};--rc:${(REACT_IC[e] || [, "var(--pink)"])[1]}">${reactIco(e)}<small>${esc(reactLabel(e))} ${n}</small></span>`,
              )
              .join("")}</div>`
          : "") +
        (d.moods.length
          ? `<p class="rc-k">最常寫的心情</p><div class="rc-moods">${d.moods.map(([m, n]) => `<span>${esc(m)}<small>${n} 次</small></span>`).join("")}</div>`
          : ""),
    });
  if (d.fun || d.round) {
    const pr = d.round ? pairOf(d.round.id) : [];
    P.push({
      c: "c6",
      h:
        (d.fun
          ? `<div class="rc-ic">${ico("smile")}</div><p class="rc-k">最好笑的一刻</p><blockquote>${esc(d.fun.funny)}<small>— ${esc(d.fun.by || "")}，${esc(shortDate(d.fun.date))}</small></blockquote>`
          : "") +
        (d.round
          ? `<p class="rc-k">還記得這題嗎？</p><p class="rc-q">${esc(d.round.q)}</p>` +
            pr.map((x) => `<p class="rc-a"><b>${esc(x.by)}</b>${esc(x.text)}</p>`).join("")
          : ""),
    });
  }
  if (d.wishes.length)
    P.push({
      c: "c7",
      h:
        `<div class="rc-ic">${ico("check")}</div><p class="rc-k">一起完成的心願</p><h2 class="rc-big num">${d.wishes.length}</h2>` +
        `<ul class="rc-list">${d.wishes
          .slice(0, 5)
          .map((w, i) => `<li style="--i:${i}">${esc(w.text)}</li>`)
          .join("")}</ul>`,
    });
  const pics = d.photos
    .slice()
    .sort(() => Math.random() - 0.5)
    .slice(0, 9);
  P.push({
    c: "c8",
    h:
      (pics.length
        ? `<div class="rc-pics">${pics.map((p, i) => `<img style="--i:${i}" src="${esc(picCache.get(p.id) || p.th)}" alt="">`).join("")}</div>`
        : `<div class="rc-ic">${ico("heart")}</div>`) +
      `<div class="rc-pals end">${recapPal(NAMES[0])}${recapPal(NAMES[1])}</div>` +
      `<h2 class="rc-big">謝謝你，${d.word}</h2><p class="rc-k">${esc(d.next)}</p>` +
      `<button type="button" class="btn rc-save">${ico("download")}存成圖片</button>`,
  });
  return P;
}
// 41：回顧存成一張圖（IG 限時動態的 1080×1920）：標題、日期、四個數字、對方最幸福的一天、幾張照片
async function saveRecapImage(d) {
  const W = 1080,
    H = 1920,
    c = document.createElement("canvas"),
    g = c.getContext("2d"),
    font = getComputedStyle(document.body).fontFamily,
    F = (px, wgt = 800) => `${wgt} ${px}px ${font}`;
  c.width = W;
  c.height = H;
  const bg = g.createLinearGradient(0, 0, W * 0.4, H);
  bg.addColorStop(0, "#ff6fa8");
  bg.addColorStop(0.55, "#e8467f");
  bg.addColorStop(1, "#ff9a62");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W * 0.2, H * 0.12, 0, W * 0.2, H * 0.12, W * 0.9);
  glow.addColorStop(0, "rgba(255,255,255,.35)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, W, H);
  const rr = (x, y, w, h, r) => {
    g.beginPath();
    g.roundRect(x, y, w, h, r);
  };
  const text = (t, x, y, px, wgt, a = 1, align = "center") => {
    g.font = F(px, wgt);
    g.fillStyle = `rgba(255,255,255,${a})`;
    g.textAlign = align;
    g.fillText(t, x, y);
  };
  // 文字太長時切成幾行（一個字一個字量）
  const wrap = (t, maxW, px, lines) => {
    g.font = F(px, 600);
    const out = [];
    let cur = "";
    for (const ch of String(t)) {
      if (g.measureText(cur + ch).width > maxW) {
        out.push(cur);
        cur = ch;
        if (out.length === lines) break;
      } else cur += ch;
    }
    if (out.length < lines && cur) out.push(cur);
    if (out.length === lines && String(t).length > out.join("").length)
      out[lines - 1] = out[lines - 1].slice(0, -1) + "…";
    return out;
  };
  await document.fonts?.ready;
  text("我們的", W / 2, 230, 52, 700, 0.85);
  text(d.title, W / 2, 360, 140, 800);
  text(`${fullDate(d.a)} ～ ${fullDate(d.b)}`, W / 2, 440, 40, 600, 0.85);
  const stats = [
    [d.entries, "篇日記"],
    [d.photos.length, "張照片"],
    [d.together, "天都完成"],
    [d.rounds, "題抽題過關"],
  ];
  stats.forEach(([n, l], i) => {
    const x = 90 + (i % 2) * 460,
      y = 520 + Math.floor(i / 2) * 250;
    rr(x, y, 440, 220, 40);
    g.fillStyle = "rgba(255,255,255,.18)";
    g.fill();
    text(String(n), x + 220, y + 125, 110, 800);
    text(l, x + 220, y + 185, 40, 700, 0.9);
  });
  let y = 1100;
  if (d.best) {
    text(`${d.bestWho ? d.bestWho : ""}最幸福的一天`, W / 2, y, 44, 700, 0.85);
    text(`${mdw(d.best.date)} · ${d.best.happy} / 10`, W / 2, y + 80, 64, 800);
    const say = bookSay(d.best);
    if (say) {
      // 引號另外加在頭尾，不會被擠到下一行單獨一個
      const ls = wrap(say, 780, 40, 2);
      ls[0] = "「" + ls[0];
      ls[ls.length - 1] += "」";
      ls.forEach((ln, i) => text(ln, W / 2, y + 150 + i * 56, 40, 600, 0.95));
    }
    y += 300;
  }
  // 最多三張照片，切成正方形
  // 照片優先挑：最幸福那天的、有寫一句話的，其他的照時間補滿三張
  const score = (p) => (d.best && p.date === d.best.date ? 2 : 0) + (p.cap ? 1 : 0),
    pics = [...d.photos]
      .sort((x, y) => score(y) - score(x) || String(y.at || y.date).localeCompare(String(x.at || x.date)))
      .slice(0, 3);
  const imgs = await Promise.all(
    pics.map(
      (p) =>
        new Promise((res) => {
          const im = new Image();
          im.onload = () => res(im);
          im.onerror = () => res(null);
          im.src = picCache.get(p.id) || p.th;
        }),
    ),
  );
  const ok = imgs.filter(Boolean),
    S = 280,
    gap = 30,
    x0 = (W - (ok.length * S + (ok.length - 1) * gap)) / 2;
  ok.forEach((im, i) => {
    const s = Math.min(im.naturalWidth, im.naturalHeight),
      x = x0 + i * (S + gap);
    g.save();
    rr(x, y, S, S, 36);
    g.clip();
    g.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, x, y, S, S);
    g.restore();
  });
  text(
    `${NAMES.join(" · ")}　在一起第 ${Math.round((today() - LOVE_START) / 864e5) + 1} 天`,
    W / 2,
    H - 170,
    44,
    700,
    0.95,
  );
  text("我們的戀愛遊戲基地", W / 2, H - 100, 36, 600, 0.75);
  await shareOrSave(c, `戀愛基地_${d.title.replace(/\s/g, "")}回顧.png`);
}
// 做好的圖：手機能分享就叫分享選單（可以存到相簿、傳 LINE），不行就下載
async function shareOrSave(canvas, name) {
  const blob = await new Promise((r) => canvas.toBlob(r, "image/png")),
    file = new File([blob], name, { type: "image/png" });
  try {
    if (canShareFiles() && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: "我們的戀愛遊戲基地" });
      return;
    }
  } catch (e) {
    if (e?.name === "AbortError") return;
  }
  downloadBlob(name, blob);
  toast("存好了 ⬇️");
}
// 4：約會回憶卡存成一張圖（1080×1920）：上半封面照＋名稱日期，下面行程、兩個人那天的一句話
async function saveMemImage(id) {
  const d = store.dates.find((x) => x.id === id);
  if (!d) return;
  const W = 1080,
    H = 1920,
    c = document.createElement("canvas"),
    g = c.getContext("2d"),
    font = getComputedStyle(document.body).fontFamily,
    F = (px, wgt = 800) => `${wgt} ${px}px ${font}`,
    ps = calAllPhotos()
      .filter((p) => p.date === d.date && !p.trashed)
      .sort(byAt),
    cover = ps.find((p) => p.cap) || ps[0],
    es = entries.filter((e) => e.date === d.date).sort(byAt),
    line = (e) => e.say || e.mood || e.funny || e.food || e.s1 || e.s2 || "",
    n = Math.round((fromKey(d.date) - LOVE_START) / 864e5) + 1;
  c.width = W;
  c.height = H;
  await document.fonts?.ready;
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#2a1220");
  bg.addColorStop(1, "#14080f");
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  const text = (t, x, y, px, wgt, col = "#fff", align = "left") => {
    g.font = F(px, wgt);
    g.fillStyle = col;
    g.textAlign = align;
    g.fillText(t, x, y);
  };
  const cut = (t, px, maxW) => {
    g.font = F(px, 600);
    let o = "";
    for (const ch of String(t)) {
      if (g.measureText(o + ch + "…").width > maxW) return o + "…";
      o += ch;
    }
    return o;
  };
  // 封面
  const CH = 1000;
  const im = cover
    ? await new Promise((res) => {
        const x = new Image();
        x.onload = () => res(x);
        x.onerror = () => res(null);
        x.src = picCache.get(cover.id) || cover.th;
      })
    : null;
  if (im) {
    const r = Math.max(W / im.naturalWidth, CH / im.naturalHeight),
      w = im.naturalWidth * r,
      h = im.naturalHeight * r;
    g.drawImage(im, (W - w) / 2, (CH - h) / 2, w, h);
  } else {
    const pg = g.createLinearGradient(0, 0, W, CH);
    pg.addColorStop(0, "#ff8db4");
    pg.addColorStop(1, "#e83f7a");
    g.fillStyle = pg;
    g.fillRect(0, 0, W, CH);
  }
  const sh = g.createLinearGradient(0, CH * 0.45, 0, CH);
  sh.addColorStop(0, "rgba(20,8,15,0)");
  sh.addColorStop(1, "rgba(20,8,15,1)");
  g.fillStyle = sh;
  g.fillRect(0, 0, W, CH);
  text(cut(d.title || "約會", 84, W - 160), 80, CH - 110, 84, 800);
  text(`${fullDate(d.date)}・在一起第 ${n} 天`, 80, CH - 40, 40, 700, "rgba(255,255,255,.85)");
  // 行程（最多 6 站）
  let y = CH + 90;
  const stops = (d.stops || []).slice(0, 6);
  stops.forEach((st, i) => {
    g.fillStyle = "#ff6b9e";
    g.beginPath();
    g.arc(110, y - 14, 10, 0, Math.PI * 2);
    g.fill();
    if (i < stops.length - 1) g.fillRect(108, y, 4, 58);
    if (st.t) text(st.t, 80 + 60, y, 36, 700, "rgba(255,255,255,.7)");
    text(cut(stopName(st), 40, W - 360), st.t ? 280 : 140, y, 40, 700);
    y += 72;
  });
  // 兩個人那天的一句話
  const said = NAMES.map((nm) => es.find((e) => e.by === nm && line(e))).filter(Boolean);
  y += stops.length ? 30 : 0;
  said.slice(0, 2).forEach((e) => {
    g.fillStyle = e.by === NAMES[0] ? "rgba(56,180,234,.16)" : "rgba(52,199,89,.16)";
    g.beginPath();
    g.roundRect(80, y, W - 160, 130, 30);
    g.fill();
    text(e.by, 120, y + 52, 32, 800, e.by === NAMES[0] ? "#8fdcff" : "#7ee29b");
    text(cut("「" + line(e), 38, W - 280) + "」", 120, y + 104, 38, 600);
    y += 160;
  });
  text("我們的戀愛遊戲基地", W / 2, H - 80, 34, 600, "rgba(255,255,255,.55)", "center");
  await shareOrSave(c, `戀愛基地_${d.date}_${String(d.title || "約會").slice(0, 12)}.png`);
}
function openRecap(year, month, cal) {
  const yrs = bookCount();
  year = Math.max(1, Math.min(+year || yrs, yrs));
  const d = recapData(year, month ? Math.max(1, +month) : 0, +cal || 0);
  if (!d.entries && !d.photos.length) {
    toast(`${d.word}還沒有回憶可以回顧`);
    return;
  }
  const pages = recapPages(d),
    w = $("recap");
  w.innerHTML =
    `<div class="rc-bars">${pages.map(() => `<i><b></b></i>`).join("")}</div>` +
    `<button type="button" class="show-btn rc-x" aria-label="結束回顧">${ico("x")}</button>` +
    pages.map((p) => `<section class="rc-page ${p.c}">${p.h}</section>`).join("");
  w.hidden = false;
  document.documentElement.classList.add("lb-lock");
  history.pushState({ recap: 1 }, "", location.hash);
  recap = { i: -1, n: pages.length, t: 0, held: false, start: 0, left: RECAP_MS, d };
  w.style.setProperty("--dur", RECAP_MS + "ms");
  recapGo(0);
}
function recapGo(i) {
  if (!recap) return;
  if (i >= recap.n) {
    stopRecapByUser();
    return;
  }
  i = Math.max(0, i);
  const w = $("recap"),
    pages = w.querySelectorAll(".rc-page"),
    bars = w.querySelectorAll(".rc-bars i");
  recap.i = i;
  pages.forEach((p, k) => p.classList.toggle("on", k === i));
  bars.forEach((b, k) => {
    b.className = k < i ? "done" : k === i ? "run" : "";
  });
  // 數字從 0 跳到真正的數
  pages[i].querySelectorAll("[data-to]").forEach((el) => {
    const to = +el.dataset.to,
      t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 900);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1 && recap && recap.i === i) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  haptic(10);
  clearTimeout(recap.t);
  recap.start = Date.now();
  recap.left = RECAP_MS;
  // 最後一頁停著（有「存成圖片」），點右邊或往下滑才結束
  if (i < recap.n - 1) recap.t = setTimeout(() => recapGo(i + 1), RECAP_MS);
}
function recapHold(on) {
  if (!recap || recap.held === on) return;
  recap.held = on;
  $("recap").classList.toggle("paused", on);
  if (on) {
    clearTimeout(recap.t);
    recap.left -= Date.now() - recap.start;
  } else {
    recap.start = Date.now();
    if (recap.i < recap.n - 1) recap.t = setTimeout(() => recapGo(recap.i + 1), Math.max(300, recap.left));
  }
}
function stopRecap() {
  if (!recap) return;
  clearTimeout(recap.t);
  recap = null;
  $("recap").hidden = true;
  $("recap").innerHTML = "";
  document.documentElement.classList.remove("lb-lock");
}
function stopRecapByUser() {
  if (history.state && history.state.recap) history.back();
  else stopRecap();
}
(() => {
  const w = $("recap");
  let x0 = null,
    y0 = 0,
    t0 = 0,
    holdT = 0;
  const down = (x, y) => {
    x0 = x;
    y0 = y;
    t0 = Date.now();
    holdT = setTimeout(() => recapHold(true), 220);
  };
  const up = (x, y) => {
    clearTimeout(holdT);
    if (x0 === null || !recap) return;
    const dx = x - x0,
      dy = y - y0,
      held = recap.held;
    x0 = null;
    if (held) {
      recapHold(false);
      return;
    }
    if (dy > 90 && dy > Math.abs(dx)) stopRecapByUser();
    else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) recapGo(recap.i + (dx < 0 ? 1 : -1));
    else if (Date.now() - t0 < 400) recapGo(recap.i + (x < innerWidth / 3 ? -1 : 1));
  };
  w.addEventListener(
    "touchstart",
    (e) => {
      if (e.target.closest(".rc-x,.rc-save")) return;
      down(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true },
  );
  w.addEventListener("touchend", (e) => {
    if (e.target.closest(".rc-x,.rc-save")) return;
    e.preventDefault();
    up(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
  });
  w.addEventListener("mousedown", (e) => {
    if (e.target.closest(".rc-x,.rc-save") || e.button) return;
    down(e.clientX, e.clientY);
  });
  w.addEventListener("mouseup", (e) => {
    if (e.target.closest(".rc-x,.rc-save")) return;
    up(e.clientX, e.clientY);
  });
  w.addEventListener("click", (e) => {
    if (e.target.closest(".rc-x")) stopRecapByUser();
    const sv = e.target.closest(".rc-save");
    if (sv && recap) busyBtn(sv, () => saveRecapImage(recap.d));
  });
  document.addEventListener("keydown", (e) => {
    if (!recap) return;
    if (e.key === "Escape") stopRecapByUser();
    else if (e.key === "ArrowRight") recapGo(recap.i + 1);
    else if (e.key === "ArrowLeft") recapGo(recap.i - 1);
  });
  document.addEventListener("visibilitychange", () => recap && recapHold(document.hidden));
})();
// 特別的日子（週年、生日、紀念日、滿月、七夕，跟月曆標的一樣）：打開網站時慶祝一次（每台手機一天一次），首頁卡片那天會發光
const PARTY_DAY_KEY = "love-base-party-day";
function maybeDayParty() {
  if (!dataReady) return;
  const tk = key(today()),
    sp = specialOf(tk);
  // 12/31：今年最後一天，慶祝卡片直接播「我們的 今年」年度回顧（一天一次）
  if (!sp && tk.slice(5) === "12-31" && lsGet(PARTY_DAY_KEY) !== tk) {
    lsSet(PARTY_DAY_KEY, tk);
    const y = today().getFullYear();
    celebrate({
      icon: ico("sparkles"),
      title: `今年最後一天`,
      sub: `我們的 ${y} 整理好了，一起看看吧`,
      btn: "看年度回顧",
      act: () => openRecap(0, 0, y),
    });
    return;
  }
  $("top").classList.toggle("party-day", !!sp);
  if (!sp || lsGet(PARTY_DAY_KEY) === tk) return;
  lsSet(PARTY_DAY_KEY, tk);
  const me = myName(),
    n = Math.round((fromKey(tk) - LOVE_START) / 864e5) + 1,
    t = sp.text;
  if (/週年/.test(t)) {
    const y = parseInt(t, 10);
    celebrate({
      icon: ico("confetti"),
      title: `在一起 ${y} 週年！`,
      sub: `一起走過 ${n - 1} 天，謝謝你一直都在`,
      btn: "看這一年的回顧",
      act: () => openRecap(y),
    });
  } else if (/生日/.test(t)) {
    const mine = t.includes(me),
      other = NAMES.filter((x) => x !== me && t.includes(x)).join("、");
    celebrate({
      icon: ico("cake"),
      tone: "gold",
      title: mine ? `生日快樂，${me}！` : `今天是${other}的生日！`,
      sub: mine ? (other ? `也祝${other}生日快樂！` : "今天是屬於你的日子") : `記得跟${other}說生日快樂`,
    });
  } else if (/七夕/.test(t)) celebrate({ icon: ico("sparkles"), title: "七夕情人節快樂", sub: "今天要記得說我愛你" });
  else if (/個月/.test(t) && monthsDone() > 0)
    // 34：每月紀念日（在一起滿 N 個月）→ 慶祝卡片可以直接看這個月的回顧
    celebrate({
      icon: ico("heart"),
      title: `${t}！`,
      sub: "這個月的回憶整理好了，一起看看吧",
      btn: "看這個月的回顧",
      act: () => openRecap(0, monthsDone()),
    });
  else celebrate({ icon: ico("heart"), title: `${t}！`, sub: "謝謝你們每一天都在" });
}
// ===== 35：徽章（一起達成的里程碑）=====
// [id, 圖示, 名稱, 說明, 顏色, 目標, 算目前數量的函式]
const BADGES = [
  ["diary-1", "notebook", "第一篇日記", "寫下第一篇日記", "#ff6b9a", 1, (x) => x.diary],
  ["diary-50", "b-half", "日記本寫滿一半", "一起寫了 50 篇日記", "#ff6b9a", 50, (x) => x.diary],
  ["diary-200", "b-books", "厚厚的日記本", "一起寫了 200 篇日記", "#e8467f", 200, (x) => x.diary],
  ["photo-1", "camera", "第一張照片", "傳了第一張照片", "#30b0c7", 1, (x) => x.photos],
  ["photo-100", "b-photos", "百張回憶", "一起傳了 100 張照片", "#0a84ff", 100, (x) => x.photos],
  ["photo-500", "b-album", "相簿塞滿了", "一起傳了 500 張照片", "#5e5ce6", 500, (x) => x.photos],
  ["streak-7", "b-flame1", "連續一週", "兩個人連續 7 天都完成", "#ff9f0a", 7, (x) => x.streak],
  ["streak-30", "flame", "連續一個月", "兩個人連續 30 天都完成", "#ff6a00", 30, (x) => x.streak],
  ["streak-100", "b-flame3", "百日不斷", "兩個人連續 100 天都完成", "#ff3b30", 100, (x) => x.streak],
  ["round-10", "dice", "默契入門", "抽題過關 10 題", "#8e7cf0", 10, (x) => x.rounds],
  ["round-50", "b-dice2", "默契滿分", "抽題過關 50 題", "#6d4fd6", 50, (x) => x.rounds],
  ["wish-1", "check", "第一個心願", "一起完成第一件想做的事", "#34c759", 1, (x) => x.wishes],
  ["wish-10", "trophy", "心願收集家", "一起完成 10 件想做的事", "#138a40", 10, (x) => x.wishes],
  ["date-1", "b-calheart", "第一次約會", "排好的約會變成回憶", "#ee5d93", 1, (x) => x.dates],
  ["cap-1", "hourglass", "寫給未來", "打開第一顆時光膠囊", "#bf5af2", 1, (x) => x.caps],
  ["hug-10", "hug", "抱抱達人", "抱回去 10 次", "#ff375f", 10, (x) => x.hugs],
  ["day-100", "b-hearts", "一百天", "在一起 100 天", "#ff2d78", 100, (x) => x.days],
  ["day-365", "crown", "一週年", "在一起 365 天", "#e8a800", 365, (x) => x.days],
];
function badgeStats() {
  const tk = key(today()),
    act = [...activeDays()].sort();
  let best = 0,
    run = 0,
    prev = "";
  for (const d of act) {
    run = prev && key(addDays(fromKey(prev), 1)) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return {
    diary: entries.length,
    photos: Math.max(calAllPhotos().filter((p) => !p.trashed).length, photoHasMore ? phCountNow("all") : 0),
    streak: best,
    rounds: store.rounds.filter((r) => pairOf(r.id).length >= need()).length,
    wishes: store.wishes.filter((w) => w.done).length,
    dates: store.dates.filter((d) => d.done).length,
    caps: store.capsules.filter((c) => c.openDate <= tk).length,
    hugs: store.hugs.filter((h) => h.backAt).length,
    days: Math.round((today() - LOVE_START) / 864e5) + 1,
  };
}
const BADGE_SEEN_KEY = "love-base-badges";
// 拿到的徽章點一下會動：火焰閃一閃、沙漏翻過來、相機閃光、骰子滾一圈、愛心跳、皇冠和獎盃晃一下，其他跳一下
const badgeAnim = (n) =>
  /flame/.test(n)
    ? "flick"
    : n === "hourglass"
      ? "flip"
      : /camera|photo|album/.test(n)
        ? "flash"
        : /dice/.test(n)
          ? "roll"
          : /heart|hug/.test(n)
            ? "beat"
            : /crown|trophy/.test(n)
              ? "tilt"
              : "jump";
function badgeTap(ev) {
  const b = ev.target.closest(".badge.on");
  if (!b || (ev.type === "keydown" && ev.key !== "Enter" && ev.key !== " ")) return;
  if (ev.type === "keydown") ev.preventDefault();
  haptic(15);
  b.classList.remove("go");
  void b.offsetWidth;
  b.classList.add("go");
}
// 剛拿到的徽章：第一次在成就頁看到時，一道光從左到右掃過去（只掃一次，記在手機上）
const BADGE_SHINE_KEY = "love-base-badge-shine";
function badgeShine(box) {
  const on = [...box.querySelectorAll(".badge.on[data-id]")].map((b) => b.dataset.id),
    raw = lsGet(BADGE_SHINE_KEY);
  if (raw == null) return lsSet(BADGE_SHINE_KEY, JSON.stringify(on));
  let seen = [];
  try {
    seen = JSON.parse(raw) || [];
  } catch (e) {}
  const fresh = on.filter((id) => !seen.includes(id));
  if (!fresh.length) return;
  fresh.forEach((id) => box.querySelector(`.badge[data-id="${id}"]`)?.classList.add("shine"));
  lsSet(BADGE_SHINE_KEY, JSON.stringify([...seen, ...fresh]));
}
function renderBadges() {
  // 換裝間、聖誕樹紀念不急：等手機有空再畫（打開網站時不跟其他東西搶時間）
  (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(
    () => {
      safeRun(renderWardrobe);
      safeRun(renderXmasKeep);
    },
    { timeout: 1200 },
  );
  const box = $("badgeGrid");
  if (!box) return;
  if (!box._tap) {
    box._tap = 1;
    box.addEventListener("click", badgeTap);
    box.addEventListener("keydown", badgeTap);
    box.addEventListener("animationend", (e) => e.target.closest(".badge")?.classList.remove("go"));
  }
  const st = badgeStats(),
    got = BADGES.filter((b) => b[6](st) >= b[5]);
  $("badgeN").textContent = `${got.length} / ${BADGES.length}`;
  // 拿到的在前面；還沒拿到的灰色，下面寫進度
  const html = [...got, ...BADGES.filter((b) => !got.includes(b))]
    .map((b) => {
      const v = Math.min(b[6](st), b[5]),
        on = got.includes(b);
      return (
        `<div class="badge${on ? " on" : ""}" data-id="${b[0]}" style="--bc:${b[4]};--p:${(v / b[5]).toFixed(3)}" data-a="${badgeAnim(b[1])}" title="${esc(b[3])}"${on ? ' role="button" tabindex="0"' : ""}><i>${ico(b[1])}</i><b>${esc(b[2])}</b>` +
        `<small>${on ? esc(b[3]) : `${v} / ${b[5]}`}</small></div>`
      );
    })
    .join("");
  if (box._html !== html) {
    box._html = html;
    box.innerHTML = html; // esc-ok: 名稱和說明都是程式裡固定的字
  }
  if (dataReady && $("ladder").classList.contains("open")) badgeShine(box);
  // 新拿到的徽章慶祝一次（第一次打開這個功能只記下來，不慶祝以前就有的）
  if (!dataReady) return;
  const seenRaw = lsGet(BADGE_SEEN_KEY),
    ids = got.map((b) => b[0]);
  if (seenRaw == null) return lsSet(BADGE_SEEN_KEY, JSON.stringify(ids));
  const seen = new Set(lsJson(BADGE_SEEN_KEY, [])),
    fresh = got.filter((b) => !seen.has(b[0]));
  if (!fresh.length) return;
  lsSet(BADGE_SEEN_KEY, JSON.stringify([...seen, ...ids.filter((i) => !seen.has(i))]));
  fresh.slice(0, 3).forEach((b) =>
    celebrate({
      icon: ico(b[1]),
      color: b[4],
      title: `拿到徽章「${b[2]}」`,
      sub: b[3],
      btn: "去看徽章",
      act: () => openFor("ladder"),
    }),
  );
}
// 升到新稱號就慶祝一次（每台手機各自記住看過的最高稱號；第一次打開只記下來、不慶祝；XP 變少再升回來也不重播）
const TITLE_SEEN_KEY = "love-base-title-seen";
function checkTitleUp(cur, next) {
  if (!dataReady) return;
  const i = cur ? TITLES.indexOf(cur) : -1,
    seen = lsGet(TITLE_SEEN_KEY);
  if (seen === "" || i <= +seen) {
    if (seen === "") lsSet(TITLE_SEEN_KEY, String(i));
    return;
  }
  lsSet(TITLE_SEEN_KEY, String(i));
  celebrate({
    icon: ico(cur[2]),
    color: cur[3],
    tone: "gold",
    title: `解鎖新稱號「${cur[1]}」`,
    sub: next ? `累積到 ${cur[0]} XP 了！下一個是「${next[1]}」` : `累積到 ${cur[0]} XP，已經是最高的稱號了！`,
    btn: "好耶",
  });
}

// 星期日的「寫這週回顧」（在月曆頁的每週回顧裡）
function renderSundayReview() {
  const t = today(),
    tk = key(t),
    ti = dow(t),
    task = SUNDAY_TASK,
    revs = store.reviews.filter((r) => r.date === tk).sort(byAt),
    myRev = revs.find((r) => r.by === myName()),
    both = new Set(revs.map((r) => r.by)).size >= need();
  $("todayBox").hidden = ti !== 6;
  // 星期日一進月曆就看得到寫這週回顧的地方（一天只自動展開一次，之後照使用者的開關）
  if (ti === 6 && renderSundayReview.opened !== tk) {
    renderSundayReview.opened = tk;
    $("reviewBox").open = true;
  }
  if (ti === 6) renderWeekRecap(t);
  $("todayCard").innerHTML =
    `<div class="tag">今天 · 星期${task.day}</div><h3>${esc(task.name)}` +
    ` <span class="xpchip num" style="font-size:16px">+${task.xp} XP</span></h3>` +
    // 狀態只說現在輪到誰；XP 已經寫在標題旁邊，說明也跟輸入框的提示重複，所以都不再寫一次
    (both || revs.length
      ? `<div class="done-line">${both ? ico("check") + "兩個人都寫好了" : myRev ? "你寫好了，等對方" : "對方寫好了，換你"}</div>`
      : "");
  $("reviewList").innerHTML = revs
    .map(
      (r) =>
        `<div class="rev-row"><span><b>${esc(nameOf(r.by))}</b>${esc(r.text)}</span>` +
        `${r.by === myName() ? `<button type="button" class="btn ghost small ans-edit" id="reviewEdit">${reviewEditing ? ico("x") + "取消修改" : ico("pencil") + "修改回顧"}</button>` : ""}</div>`,
    )
    .join("");
  $("reviewForm").hidden = !!myRev && !reviewEditing;
  if (!myRev && !reviewEditing && document.activeElement !== $("reviewText") && !$("reviewText").value) {
    const rd = lsJson(REV_DRAFT_KEY);
    if (rd && rd.date === tk && rd.text) {
      $("reviewText").value = rd.text;
      grow($("reviewText"));
    }
  }
  if (myRev)
    $("reviewEdit").onclick = () => {
      reviewEditing = !reviewEditing;
      renderSundayReview();
      if (reviewEditing) {
        $("reviewText").value = myRev.text;
        grow($("reviewText"));
        $("reviewText").focus();
      } else {
        $("reviewText").value = "";
        grow($("reviewText"));
      }
    };
}

/* ===== 生活紀錄照片 =====
   photos/{日期_名字}：縮圖 th + 說明（列表用，檔案小）
   pics/{日期_名字}：原圖 img（點開才載入） */
let photos = [],
  photoLimit = 30,
  photoUnsub = null,
  photoErr = "",
  uploading = null,
  uploadingProg = "",
  pendingDate = null;
function photosOn(d) {
  return photos.filter((p) => p.date === d && !p.entry);
}
const DAY_PH_MAX = 9;
function myPhotos(d) {
  const main = d + "_" + myName();
  return photos
    .filter((p) => p.date === d && p.by === myName() && !p.entry)
    .sort((a, b) => (b.id === main) - (a.id === main) || String(a.at).localeCompare(String(b.at)));
}
function myPhoto(d) {
  return myPhotos(d)[0];
}
// 1：照片的回應數（表情＋回一句話），縮圖右下角顯示；每次重畫算一次
let phReplyN = null,
  phReplyVer = -1;
function photoReplies(id) {
  if (phReplyVer !== renderVer || !phReplyN) {
    phReplyVer = renderVer;
    phReplyN = new Map();
    store.replies.forEach((r) => phReplyN.set(r.entry, (phReplyN.get(r.entry) || 0) + 1));
  }
  return phReplyN.get(id) || 0;
}
function photoBtn(p, cls, editable = false, eager = false) {
  const editBadge = editable
    ? `<span class="ph-edit" role="button" tabindex="0" data-capedit="${esc(p.id)}" aria-label="${p.cap ? "修改這張照片的一句話" : "幫這張照片寫一句話"}" title="${p.cap ? "改這句話" : "寫一句話"}">${p.cap ? "💬" : "✏️"}</span>`
    : "";
  const favBadge = isFav("p", p.id) ? `<span class="ph-fav" aria-label="已珍藏">${ico("star")}</span>` : "";
  return (
    `<button type="button" class="${cls}" data-open="${esc(p.id)}" aria-label="${esc(p.by)} 的照片${p.cap ? "：" + esc(p.cap) : ""}"><img src="${p.th}` +
    `" alt="" loading="${eager ? "eager" : "lazy"}" decoding="async">${favBadge}${photoReplies(p.id) ? `<span class="ph-rc">${ico("message")}${photoReplies(p.id)}</span>` : ""}<span class="nm">${NAMES.includes(p.by) ? face(p.by, { mood: "happy", deco: "" }) : ""}${esc(p.by)}${p.by === myName() ? "（我）" : ""}${!editable && p.cap ? ico("message") : ""}</span>${editBadge}</button>` // esc-ok: face() 只在名字是 NAMES 其中之一時才畫，裡面的名字已轉義
  );
}
// 今天的照片是大圖，縮圖（420 像素）放大會糊：先顯示縮圖，背景載網站上的清楚版本（pics，最長邊 1280）換上。
// 載過的記在 phSharp，重畫時直接用清楚的，不會又先閃一下糊的。
const phSharp = new Map();
// 40：直的照片（高比寬多 10% 以上）卡片就用直的，記住每一張，重畫時不會先橫再變直
const phTall = new Map();
document.addEventListener(
  "load",
  (ev) => {
    const img = ev.target;
    if (img.tagName !== "IMG" || !img.naturalWidth) return;
    const slot = img.closest(".ph-big .ph-slot.has");
    if (!slot) return;
    const t = img.naturalHeight > img.naturalWidth * 1.1;
    phTall.set(slot.dataset.open, t);
    slot.classList.toggle("tall", t);
    // 同一排有直的也有橫的：整排都用直的高度（橫的照片完整放在裡面），滑的時候卡片不會一高一低
    const row = slot.closest(".ph-big");
    if (row)
      row.classList.toggle(
        "mixed",
        !!row.querySelector(".ph-slot.has.tall") && !!row.querySelector(".ph-slot.has:not(.tall)"),
      );
  },
  true,
);
function sharpenToday(box) {
  box.querySelectorAll(".ph-big [data-open] img").forEach((img) => {
    const id = img.closest("[data-open]").dataset.open;
    if (phSharp.has(id)) return;
    fetchPicImg(id)
      .then((src) => {
        if (!src) return;
        if (phSharp.size >= 20) phSharp.delete(phSharp.keys().next().value);
        phSharp.set(id, src);
        // 先在背景解碼好再換，換的那一下不會閃
        const im = new Image();
        im.onload = () => img.isConnected && (img.src = src);
        im.src = src;
      })
      .catch(() => {});
  });
}
let phWho = "other"; // 今天的照片正在看誰的：other（對方，預設）／mine
let phSegI = 0; // 切換鈕膠囊上次停的位置，重畫時從那裡滑過去
// 看過哪些對方今天的照片：停在「我」的畫面時，對方傳了新的，切換鈕上會亮小紅點
const PH_SEEN_KEY = "love-base-ph-seen";
function phSeen(k) {
  const d = lsJson(PH_SEEN_KEY);
  return d && d.date === k && Array.isArray(d.ids) ? d.ids : [];
}
// 照片列：在第一張往右滑（prev）或最後一張往左滑（next）時呼叫 onEdge，用來換看另一個人
function bindStripEdgeSwipe(strip, onEdge) {
  let tx = null,
    ty = 0,
    tl = 0;
  strip.addEventListener(
    "touchstart",
    (ev) => {
      tx = ev.touches.length === 1 ? ev.touches[0].clientX : null;
      ty = tx === null ? 0 : ev.touches[0].clientY;
      tl = strip.scrollLeft;
    },
    { passive: true },
  );
  strip.addEventListener(
    "touchend",
    (ev) => {
      if (tx === null) return;
      const t = ev.changedTouches[0],
        dx = t.clientX - tx,
        dy = t.clientY - ty,
        max = strip.scrollWidth - strip.clientWidth;
      tx = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (dx < 0 && tl >= max - 4) onEdge("next");
      else if (dx > 0 && tl <= 4) onEdge("prev");
    },
    { passive: true },
  );
}
// 照片列下面的小圓點：捲到第幾張就亮第幾顆
function bindStripDots(strip, dots) {
  if (!dots.length) return;
  strip.onscroll = () => {
    const tile = strip.firstElementChild,
      step = tile ? tile.offsetWidth + 10 : 1,
      m = strip.scrollWidth - strip.clientWidth,
      i = strip.scrollLeft >= m - 4 ? dots.length - 1 : Math.round(strip.scrollLeft / step);
    dots.forEach((d, j) => d.classList.toggle("on", j === i));
  };
}
// 兩格的切換鈕（粉紅膠囊用 --i 定位）：點一下切換，也可以按住膠囊左右拖，拖過中間就換
function bindSegDrag(seg, tabs, curIdx, onPick) {
  let rect = null,
    idx = 0,
    dragged = 0;
  seg.addEventListener(
    "touchstart",
    () => {
      rect = seg.getBoundingClientRect();
      idx = curIdx();
    },
    { passive: true },
  );
  seg.addEventListener(
    "touchmove",
    (ev) => {
      const t = ev.touches[0];
      if (!t || !rect) return;
      ev.preventDefault();
      const w = (rect.width - 6) / 2,
        pos = Math.max(0, Math.min(1, (t.clientX - rect.left - 3 - w / 2) / w)),
        i = Math.round(pos);
      seg.classList.add("dragging");
      if (i !== idx) {
        idx = i;
        onPick(i);
      }
      seg.style.setProperty("--i", pos.toFixed(3)); // onPick 會把膠囊放到整數位置，拖曳中再放回手指的位置
    },
    { passive: false },
  );
  const end = () => {
    if (!rect) return;
    rect = null;
    if (!seg.classList.contains("dragging")) return;
    seg.classList.remove("dragging");
    dragged = Date.now();
    seg.style.setProperty("--i", idx);
  };
  seg.addEventListener("touchend", end, { passive: true });
  seg.addEventListener("touchcancel", end, { passive: true });
  // 拖完放開那一下不要再被當成點擊
  tabs.forEach((b, i) => (b.onclick = () => Date.now() - dragged >= 500 && onPick(i)));
}
let todayPhSig = "";
function renderTodayPhotos() {
  const t = today(),
    k = key(t),
    box = $("todayPhotos"),
    mineAll = myPhotos(k),
    mine = mineAll[0];
  if (capEditing && !mineAll.some((p) => p.id === capEditing)) capEditing = "";
  $("photoCapForm").hidden = !db || !!photoErr || !capEditing;
  if (!db) {
    todayPhSig = "";
    box.innerHTML = `<div class="ph-note">${ico("camera")}要連上伺服器才能上傳照片。</div>`;
    return;
  }
  if (photoErr === "rules") {
    todayPhSig = "";
    box.innerHTML = `<div class="ph-note">${ico("camera")}照片功能還沒開通：要先到 Firebase 更新一次「規則」。</div>`;
    return;
  }
  const others = photosOn(k).filter((p) => p.by !== myName()),
    up = uploading === k,
    upText = upHtml(uploadingProg);
  if (capEditing || up) phWho = "mine";
  const seen = phSeen(k),
    fresh = others.some((p) => !seen.includes(p.id));
  const sig = JSON.stringify([
    k,
    myName(),
    capEditing,
    up,
    uploadingProg,
    mineAll.map((p) => [p.id, p.cap || "", p.at || "", phSharp.has(p.id)]),
    others.map((p) => [p.id, p.cap || "", p.at || "", phSharp.has(p.id)]),
  ]);
  if (sig === todayPhSig && box.querySelector(".ph-who")) {
    const seg = box.querySelector(".ph-who"),
      tabs = [...seg.querySelectorAll("[data-who]")];
    const i = phWho === "mine" ? 1 : 0;
    box.dataset.showing = phWho;
    tabs.forEach((b, j) => b.setAttribute("aria-selected", String(i === j)));
    seg.style.setProperty("--i", i);
    phSegI = i;
    const otherTab = tabs[0];
    if (phWho === "other" && others.length && view === "quests" && !document.hidden) {
      lsSet(PH_SEEN_KEY, JSON.stringify({ date: k, ids: others.map((p) => p.id) }));
      if (otherTab) otherTab.classList.remove("fresh");
    } else if (otherTab) {
      otherTab.classList.toggle("fresh", fresh);
    }
    if (navigator.onLine) sharpenToday(box);
    return;
  }
  todayPhSig = sig;
  // 一次看一個人的照片：先看對方的，左上角切換「對方／我」；照片排成可以左右滑的大圖
  // 今天的照片不要等「看得到才載入」：兩邊都先載好，切換時照片馬上出現
  const sharp = (p) => (phSharp.has(p.id) ? { ...p, th: phSharp.get(p.id) } : p),
    tall = (p) => (phTall.get(p.id) ? " tall" : ""),
    mineBtn = (p) => photoBtn(sharp(p), "ph-slot has" + tall(p) + (capEditing === p.id ? " editing" : ""), true, true),
    otherBtn = (p) => photoBtn(sharp(p), "ph-slot has" + tall(p), false, true),
    uploadBtn = (cls, label) =>
      `<button type="button" class="${cls}${up ? " uploading" : ""}" data-up="${k}" ${up ? "disabled" : ""}>${up ? upText : label}</button>`,
    partner = NAMES.find((n) => n !== myName()) || "對方";
  const tab = (who, label, n) =>
      `<button type="button" role="tab" data-who="${who}"${who === "other" && fresh ? ' class="fresh"' : ""}>` +
      `${label}<span class="n">${n}</span></button>`,
    dotsOf = (list, who) =>
      list.length > 1
        ? `<div class="ph-dots" data-pane="${who}" aria-hidden="true">${list.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>`
        : "";
  // 兩個人的照片一次都畫好，切換時只換顯示哪一邊，不用重畫、照片不用重新解碼，按下去馬上換
  let h =
    `<div class="ph-stage"><div class="ph-who" role="tablist" aria-label="看誰的照片">` +
    tab("other", esc(nameOf(partner)), others.length) +
    tab("mine", "我", mineAll.length) +
    `</div>` +
    `<div class="ph-big${others.length > 1 ? " multi" : ""}" data-pane="other">` +
    (others.length
      ? others.map(otherBtn).join("")
      : `<div class="ph-slot wait">${esc(nameOf(partner))}今天還沒上傳<br><small>${mine ? "你已經傳了，等等對方吧" : `先傳你的吧${ico("down")}`}</small></div>`) +
    `</div><div class="ph-big${mineAll.length > 1 ? " multi" : ""}" data-pane="mine">` +
    (mine
      ? mineAll.map(mineBtn).join("")
      : uploadBtn(
          "ph-slot",
          `<span class="ph-slot-ic">${ico("camera")}</span>上傳我的照片<br><small>可以一次選很多張</small>`,
        )) +
    `</div></div>` +
    dotsOf(others, "other") +
    dotsOf(mineAll, "mine");
  // 看對方的照片時，如果我今天還沒傳，下面直接給上傳按鈕，不用先切到「我」
  if (!mine) h += `<div class="row" data-pane="other">${uploadBtn("btn", ico("camera") + "上傳我的照片")}</div>`;
  else
    h +=
      mineAll.length < DAY_PH_MAX
        ? `<div class="row ph-acts" data-pane="mine">${uploadBtn("btn", ico("camera") + "再加照片")}</div>`
        : "";
  const allCaps = [...mineAll, ...others].filter((p) => p.cap);
  if (allCaps.length)
    h += allCaps.map((p) => `<div class="ph-note">${esc(nameOf(p.by))}：「${esc(p.cap)}」</div>`).join("");
  box.innerHTML = h;
  if (navigator.onLine) sharpenToday(box);
  const seg = box.querySelector(".ph-who"),
    tabs = [...seg.querySelectorAll("[data-who]")],
    segSel = (i) => tabs.forEach((b, j) => b.setAttribute("aria-selected", String(i === j)));
  // 切換看誰：只改顯示哪一邊、膠囊位置和選取狀態
  const show = (who, from) => {
    phWho = who;
    box.dataset.showing = who;
    const i = who === "mine" ? 1 : 0;
    segSel(i);
    seg.style.setProperty("--i", i);
    phSegI = i;
    // 只有真的在日記頁看到對方的照片才算看過（在別頁背景重畫不算）
    if (who === "other" && others.length && view === "quests" && !document.hidden) {
      lsSet(PH_SEEN_KEY, JSON.stringify({ date: k, ids: others.map((p) => p.id) }));
      const f = seg.querySelector(".fresh");
      if (f) f.classList.remove("fresh");
    }
    if (from) {
      const nb = box.querySelector(`.ph-big[data-pane="${who}"]`);
      if (from === "end") nb.scrollLeft = nb.scrollWidth;
      nb.classList.remove("from-r", "from-l");
      void nb.offsetWidth;
      nb.classList.add(from === "end" ? "from-l" : "from-r");
    }
  };
  // 先放在上次的位置、強制排版一次，再移到新位置，膠囊才會滑過去而不是直接跳
  const wantI = phWho === "mine" ? 1 : 0;
  seg.style.setProperty("--i", phSegI);
  if (wantI !== phSegI) void seg.offsetWidth; // 位置沒變就不用強制排版
  show(phWho);
  const go = (who, from) => {
    if (who === phWho) return;
    sliderTick();
    show(who, from);
  };
  box.querySelectorAll(".ph-big").forEach((strip) => {
    const pane = strip.dataset.pane;
    // 滑到這個人的最後一張再往前滑，就換看另一個人（只有一張時直接換）
    bindStripEdgeSwipe(strip, (dir) => {
      if (capEditing || up) return;
      if (dir === "next" && pane === "other") go("mine", "start");
      else if (dir === "prev" && pane === "mine") go("other", "end");
    });
    bindStripDots(strip, box.querySelectorAll(`.ph-dots[data-pane="${pane}"] i`));
  });
  bindSegDrag(
    seg,
    tabs,
    () => (phWho === "mine" ? 1 : 0),
    (i) => go(i ? "mine" : "other"),
  );
  box.querySelectorAll("[data-capedit]").forEach((b) => {
    const toggle = (ev) => {
      ev.stopPropagation();
      ev.preventDefault();
      const id = b.dataset.capedit,
        target = mineAll.find((p) => p.id === id);
      if (!target) return;
      capEditing = capEditing === id ? "" : id;
      renderTodayPhotos();
      if (capEditing) {
        const c = $("photoCap");
        c.value = target.cap || "";
        c.focus();
      }
    };
    b.onclick = toggle;
    b.onkeydown = (ev) => {
      if (ev.key === "Enter" || ev.key === " ") toggle(ev);
    };
  });
}
let wallHtml = "",
  phFilter = "all";
const wallDayHtml = new Map(); // 照片牆每一天那組目前畫的 HTML，用來判斷哪一天要重畫
$("phFilter").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-pf]");
  if (!b || b.dataset.pf === phFilter) return;
  phFilter = b.dataset.pf;
  $("phFilter")
    .querySelectorAll("[data-pf]")
    .forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  haptic(12);
  renderWall();
  // 篩選後照片太少、底部就在眼前：接著載入更早的照片
  requestAnimationFrame(() => {
    const m = $("wallMore");
    if (!m.hidden && shownNow(m) && m.getBoundingClientRect().top < innerHeight + 800) loadMorePhotos();
  });
});
function renderWall() {
  const w = $("wall");
  if (!db) {
    w.innerHTML = '<div class="empty">要連上伺服器才看得到照片。</div>';
    $("wallMore").hidden = true;
    return;
  }
  if (photoErr === "rules") {
    w.innerHTML = '<div class="empty">照片功能還沒開通：要先到 Firebase 更新一次「規則」。</div>';
    $("wallMore").hidden = true;
    return;
  }
  if (!photos.length) {
    w.innerHTML = '<div class="empty">還沒有照片，到「日記」頁上傳今天的第一張吧！</div>';
    $("wallMore").hidden = true;
    return;
  }
  // 照片牆篩選：全部／我的／對方的／有寫一句話的／珍藏
  const shown = photos.filter((p) => phPass(p, phFilter));
  if (!shown.length) {
    w.innerHTML = `<div class="empty">${phFilter === "fav" ? "還沒有珍藏的照片，點開照片按星星就能珍藏。" : phFilter === "cap" ? "還沒有寫了一句話的照片。" : phFilter === "me" ? "你還沒傳過照片。" : "對方還沒傳過照片。"}</div>`;
    wallHtml = "";
    $("wallMore").hidden = !photoHasMore;
    return;
  }
  const byDay = new Map();
  shown.forEach((p) => {
    if (!byDay.has(p.date)) byDay.set(p.date, []);
    byDay.get(p.date).push(p);
  });
  const days = [...byDay.keys()].sort().reverse();
  const wk = "日一二三四五六";
  const parts = days.map((d) => {
    const [y, m, dd] = d.split("-").map(Number);
    const dt = new Date(y, m - 1, dd);
    const head = shortDate(d) || `${m}/${dd}`;
    return [
      d,
      `<div class="wall-day" data-day="${esc(d)}"><h3>${head}（${wk[dt.getDay()]}）</h3>` +
        `<div class="wall-grid">${byDay
          .get(d)
          .map((p) => photoBtn(p, ""))
          .join("")}</div></div>`,
    ];
  });
  const html = parts.map((x) => x[1]).join("");
  if (wallHtml === html && w.firstElementChild?.classList.contains("wall-day")) {
    $("wallMore").hidden = !photoHasMore;
    return;
  }
  // 一天一組比對：沒變的日期整組留著（照片不用重新解碼，往下滑自動載入更早的照片時不會閃、不會頓），
  // 只有新的或有變動的日期才重畫
  const old = new Map();
  w.querySelectorAll(":scope > .wall-day").forEach((el) => old.set(el.dataset.day, el));
  if (!old.size) {
    w.innerHTML = "";
    wallDayHtml.clear();
  }
  const tpl = document.createElement("template");
  let at = w.firstChild;
  parts.forEach(([d, h]) => {
    let el = old.get(d);
    if (!el || wallDayHtml.get(d) !== h) {
      tpl.innerHTML = h; // esc-ok: h 是上面用 esc 和 photoBtn 組好的
      const fresh = tpl.content.firstElementChild;
      if (el) {
        el.replaceWith(fresh);
        if (at === el) at = fresh;
      }
      el = fresh;
    }
    old.delete(d);
    wallDayHtml.set(d, h);
    if (el !== at) w.insertBefore(el, at);
    at = el.nextSibling;
  });
  old.forEach((el, d) => {
    el.remove();
    wallDayHtml.delete(d);
  });
  while (at) {
    const nx = at.nextSibling;
    at.remove();
    at = nx;
  }
  wallHtml = html;
  $("wallMore").hidden = !photoHasMore;
}

function loadImg(file) {
  return new Promise((res, rej) => {
    if (typeof createImageBitmap === "function") {
      createImageBitmap(file)
        .then((bm) => res({ im: bm, url: "", close: () => bm.close && bm.close() }))
        .catch(() => loadImgTag(file).then(res, rej));
      return;
    }
    loadImgTag(file).then(res, rej);
  });
}
function loadImgTag(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => res({ im, url, close: () => URL.revokeObjectURL(url) });
    im.onerror = () => {
      URL.revokeObjectURL(url);
      rej(new Error("decode"));
    };
    im.src = url;
  });
}
// 讓出一個畫面更新時機，避免連續處理多張照片時畫面短暫凍住（背景分頁時最多等 32ms）
function yieldFrame() {
  return new Promise((res) => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      res();
    };
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(go);
    setTimeout(go, 32);
  });
}
// 優先用非同步 toBlob 讓瀏覽器在背景執行緒壓縮，不支援時再退回 toDataURL
// 會存 WebP 的手機（Android Chrome）存 WebP：一樣清楚、檔案小約兩成；存不了的（iPhone Safari 會偷偷變成 PNG）照舊存 JPEG
let webpOk = null;
function canvasToDataUrl(c, q) {
  if (typeof c.toBlob !== "function") return Promise.resolve(c.toDataURL("image/jpeg", q));
  const type = webpOk === false ? "image/jpeg" : "image/webp";
  return new Promise((res) => {
    c.toBlob(
      (blob) => {
        if (type === "image/webp" && (!blob || blob.type !== "image/webp")) {
          webpOk = false;
          return canvasToDataUrl(c, q).then(res);
        }
        if (type === "image/webp") webpOk = true;
        if (!blob) {
          res(c.toDataURL("image/jpeg", q));
          return;
        }
        const r = new FileReader();
        r.onload = () => res(typeof r.result === "string" ? r.result : c.toDataURL("image/jpeg", q));
        r.onerror = () => res(c.toDataURL("image/jpeg", q));
        r.readAsDataURL(blob);
      },
      type,
      q,
    );
  });
}
// 照片檔案的副檔名（以前的照片都是 JPEG，新的可能是 WebP）
const imgExt = (t) => ({ "image/png": "png", "image/webp": "webp" })[String(t).replace(/^data:|;.*$/g, "")] || "jpg";
async function shrink(im, side, maxLen, q) {
  const iw = im.naturalWidth || im.width,
    ih = im.naturalHeight || im.height;
  const c = document.createElement("canvas"),
    ctx = c.getContext("2d");
  let out = "",
    lastW = 0,
    lastH = 0;
  for (let n = 0; n < 10; n++) {
    const s = Math.min(1, side / Math.max(iw, ih));
    const w = Math.max(1, Math.round(iw * s)),
      h = Math.max(1, Math.round(ih * s));
    if (w !== lastW || h !== lastH) {
      c.width = lastW = w;
      c.height = lastH = h;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(im, 0, 0, w, h);
    }
    out = await canvasToDataUrl(c, q);
    if (out.length <= maxLen) break;
    if (q > 0.55) q -= 0.1;
    else side *= 0.8;
    await yieldFrame();
  }
  c.width = c.height = 0;
  return out;
}
// 照片牆往下滑到快到底就自動載入更早的 30 張（不用按按鈕）；按鈕留著當備用，載入中圖示轉圈
// 只對最新 30 張開即時監聽，更早的照片改用一次性的游標分頁往下追加，滑很深也不會讓監聽越來越肥
let wallLoading = false;
async function loadMorePhotos(quiet) {
  if (wallLoading || !photoHasMore || !db) return;
  if (!photoCursor) {
    photoHasMore = false;
    $("wallMore").hidden = true;
    return;
  }
  wallLoading = true;
  $("wallMore").classList.add("busy");
  try {
    const s = await db.collection("photos").orderBy("date", "desc").startAfter(photoCursor).limit(30).get();
    if (s.docs.length) photoCursor = s.docs[s.docs.length - 1];
    photoHasMore = s.docs.length >= 30;
    const seen = new Set(photoOlder.map((p) => p.id));
    s.docs.forEach((d) => {
      const p = { id: d.id, ...d.data() };
      if (!p.trashed && !seen.has(p.id)) {
        seen.add(p.id);
        photoOlder.push(p);
      }
    });
    mergePhotos();
    renderAll();
    if (!photoHasMore) savePhCounts();
  } catch (e) {
    if (!quiet) toast("載入更早的照片失敗，請稍後再試");
  } finally {
    requestAnimationFrame(wallLoaded);
  }
}
function wallLoaded() {
  if (!wallLoading) return;
  wallLoading = false;
  $("wallMore").classList.remove("busy");
  // 載入的照片不夠把頁面撐長、底部還在眼前時，接著再載一批（IntersectionObserver 不會再通知一次）
  requestAnimationFrame(() => {
    const m = $("wallMore");
    if (!m.hidden && shownNow(m) && m.getBoundingClientRect().top < innerHeight + 800) loadMorePhotos();
  });
}
$("wallMore").onclick = loadMorePhotos;
if ("IntersectionObserver" in window)
  new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && shownNow($("wallMore")) && loadMorePhotos(), {
    rootMargin: "0px 0px 800px 0px",
  }).observe($("wallMore"));
// 長按照片（約半秒）直接存原圖到手機，不用先點開大圖；手指移動、放開或開始滑動（pointercancel）就取消
let lpTimer = 0,
  lpXY = null,
  lpFired = 0;
const lpCancel = () => {
  clearTimeout(lpTimer);
  lpTimer = 0;
  lpXY = null;
};
document.addEventListener("pointerdown", (ev) => {
  // 只給手機觸控用：電腦上按住滑鼠不要下載
  const o = ev.pointerType !== "mouse" && ev.button === 0 && ev.target.closest("[data-open]");
  lpCancel();
  if (!o || ev.target.closest("[data-capedit]")) return;
  lpXY = [ev.clientX, ev.clientY];
  lpTimer = setTimeout(async () => {
    lpTimer = 0;
    lpFired = Date.now();
    if (navigator.vibrate) navigator.vibrate(15);
    o.classList.add("saving");
    toast("存照片中…", 1500);
    try {
      const f = await photoFile(o.dataset.open);
      if (!f) throw new Error("no photo");
      downloadBlob(f.name, f.blob);
      toast("存好了 ⬇️");
    } catch (e) {
      toast("存不了，點開大圖再按「下載」試試");
    } finally {
      o.classList.remove("saving");
    }
  }, 550);
});
document.addEventListener("pointermove", (ev) => {
  if (lpXY && Math.hypot(ev.clientX - lpXY[0], ev.clientY - lpXY[1]) > 10) lpCancel();
});
["pointerup", "pointercancel"].forEach((t) => document.addEventListener(t, lpCancel, true));
// 長按存完照片後放開手指，不要又順便打開大圖
document.addEventListener(
  "click",
  (ev) => {
    if (lpFired && Date.now() - lpFired < 800 && ev.target.closest("[data-open]")) {
      lpFired = 0;
      ev.stopPropagation();
      ev.preventDefault();
    }
  },
  true,
);
// 照片上不要跳出瀏覽器自己的長按選單（那個只會存到小縮圖）
document.addEventListener("contextmenu", (ev) => {
  if (ev.target.closest("[data-open]")) ev.preventDefault();
});
document.addEventListener("click", (ev) => {
  const u = ev.target.closest("[data-up]");
  if (u && !u.disabled) {
    if (!db || photoErr || uploading) return;
    pendingDate = u.dataset.up;
    $("photoFile").multiple = true;
    $("photoFile").value = "";
    $("photoFile").click();
    return;
  }
  const o = ev.target.closest("[data-open]");
  if (o) {
    lbOriginEl = o; // 大圖從這張縮圖的位置長出來
    const box = o.closest("#wall") || o.closest(".wall-grid,.ph-big") || o.parentElement;
    lbSrcBox = box;
    openPhoto(
      o.dataset.open,
      [...box.querySelectorAll("[data-open]")].map((x) => x.dataset.open),
    );
  }
});
// 上傳中：兩個小人一起扛著一張照片走路（一左一右輪流跳），旁邊寫進度
let carryArt = "";
function upHtml(prog) {
  if (!carryArt)
    carryArt =
      `<span class="carry" aria-hidden="true"><span class="cr-p a">${face(NAMES[0], { mood: "excited" })}</span>` +
      `<span class="cr-ph">${ico("photo")}</span><span class="cr-p b">${face(NAMES[1], { mood: "excited" })}</span></span>`;
  return carryArt + `<span>${prog ? `上傳中 ${esc(prog)}` : "上傳中"}…</span>`;
}
// 上傳一張照片（每日照片和日記照片共用）：壓縮後存原圖到 pics、縮圖和說明到 photos
// opt.id 不給就用「日期_名字_亂數」；opt.entry 是所屬日記
const newPhotoId = (date) => `${date}_${myName()}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
async function savePhoto(file, date, opt = {}) {
  const { im, url, close } = await loadImg(file);
  let img, th;
  try {
    img = await shrinkFull(im);
    await yieldFrame();
    th = await shrinkThumb(im);
  } finally {
    if (close) close();
    else if (url) URL.revokeObjectURL(url);
  }
  const id = opt.id || newPhotoId(date);
  const meta = { date, by: myName(), th, cap: "", at: nowIso() };
  if (opt.entry) meta.entry = opt.entry;
  // 同時寫入原圖、縮圖與每日打卡紀錄，確保弱網下 0.2 秒內全部鎖進本機離線佇列
  const pPic = db.collection("pics").doc(id).set({ img, date, by: myName() });
  const pMeta = db.collection("photos").doc(id).set(meta);
  picCache.set(id, img);
  if (phSharp.size >= 20 && !phSharp.has(id)) phSharp.delete(phSharp.keys().next().value);
  phSharp.set(id, img);
  const item = { id, ...meta };
  Object.defineProperty(item, "_file", { value: file }); // 上傳失敗時「再試一次」用同一個檔案，不用重新選
  if (isCapPhoto(item)) {
    putCapPhotos([item]);
  } else {
    photos = photos.filter((p) => p.id !== id).concat([item]);
    calPhotos = calPhotos.filter((p) => p.id !== id).concat([item]);
  }
  const writeP = Promise.all([pPic, pMeta]);
  // 照片已經在畫面上了，不等伺服器回覆；呼叫的地方用 _commit 在背景確認有沒有存到
  item._writeP = writeP;
  item._commit = commit(writeP, 5000);
  item._origP = origEnqueue(id, file, !opt.deferOrig);
  return item;
}
// 背景確認一批照片有沒有存到：沒存成功的從畫面拿掉並提示，存在手機還沒上傳的提醒一下
// retry：給了就在失敗的提示上加「再試一次」，用剛剛那幾個檔案重傳
function settlePhotos(items, errMsg, retry) {
  return Promise.all(
    items.map((it) =>
      it._commit.then(
        (synced) => ({ it, synced }),
        (e) => ({ it, e }),
      ),
    ),
  ).then((rs) => {
    const bad = rs.filter((r) => r.e);
    if (bad.length) {
      const ids = new Set(bad.map((r) => r.it.id));
      photos = photos.filter((p) => !ids.has(p.id));
      calPhotos = calPhotos.filter((p) => !ids.has(p.id));
      capPhotos = capPhotos.filter((p) => !ids.has(p.id));
      ids.forEach(dropPicCache);
      const files = bad.map((r) => r.it._file).filter(Boolean),
        denied = bad.some((r) => r.e && r.e.code === "permission-denied");
      if (retry && files.length && !denied)
        toast(errMsg(bad[0].e).replace(/，請再試一次$/, ""), 8000, {
          label: "再試一次",
          icon: "refresh",
          fn: () => retry(files),
        });
      else toast(errMsg(bad[0].e));
      renderAll();
    } else if (rs.some((r) => !r.synced) && navigator.onLine) toast(QUEUED_HINT, 4500);
    updateSyncStatus();
    return rs.length - bad.length;
  });
}
function photoErrMsg(e) {
  if (e && e.code === "permission-denied") return "照片功能還沒開通，要先更新 Firebase 規則";
  if (e && e.message === "decode") return "有照片讀不到，換一張試試";
  return "有照片上傳失敗，請再試一次";
}
$("photoFile").addEventListener("change", () => {
  const date = pendingDate,
    files = pickFiles($("photoFile").files || [], 99);
  if (files.length && date) uploadDayPhotos(files, date);
});
// 傳今天（或某一天）的照片；失敗時提示上的「再試一次」也是呼叫這裡
async function uploadDayPhotos(files, date) {
  if (uploading) return;
  if (!myName()) {
    toast("請先登出再選你是誰");
    return;
  }
  const mainId = date + "_" + myName(),
    hasMain = myPhotos(date).some((p) => p.id === mainId);
  const room = DAY_PH_MAX - myPhotos(date).length;
  if (files.length > room) {
    files = files.slice(0, Math.max(0, room));
    toast(`一天最多 ${DAY_PH_MAX} 張，只放前 ${files.length} 張`);
  }
  if (!files.length) return;
  uploading = date;
  uploadingProg = files.length > 1 ? `1 / ${files.length}` : "";
  renderAll();
  const earned = !store.bonus.some((b) => b.id === mainId),
    partner = store.bonus.some((b) => b.date === date && b.by !== myName());
  let bonusSaved = false,
    ok = 0,
    msg = "";
  const writePs = [],
    savedList = [];
  await withBusy(async () => {
    for (let i = 0; i < files.length; i++) {
      if (files.length > 1) {
        uploadingProg = `${i + 1} / ${files.length}`;
        renderTodayPhotos();
      }
      try {
        // 第一張用固定的 id（日期_名字），其他張加亂數；原圖等整批壓完再統一送，省記憶體
        const saved = await savePhoto(files[i], date, {
          ...(!hasMain && ok === 0 ? { id: mainId } : {}),
          deferOrig: true,
        });
        if (earned && !bonusSaved) {
          bonusSaved = true;
          const doc = { date, xp: PHOTO_BONUS, by: myName(), at: nowIso() };
          store.bonus.push({ id: mainId, ...doc });
          xRef("bonus", mainId)
            .set(doc)
            .catch(() => {});
        }
        writePs.push(saved._writeP);
        savedList.push(saved);
        ok++;
        if (i < files.length - 1) renderAll();
      } catch (e) {
        msg = photoErrMsg(e);
      }
    }
  });
  if (ok) Promise.allSettled(savedList.map((x) => x._origP)).then(() => origFlush());
  uploading = null;
  uploadingProg = "";
  updateSyncStatus();
  if (ok) {
    const n = ok > 1 ? `${ok} 張照片` : "照片";
    const okMsg =
      msg ||
      (earned && partner
        ? `兩個人都傳了！+${PHOTO_BONUS} XP 📸`
        : earned
          ? `${n}上傳好了 📸 等對方也傳就 +${PHOTO_BONUS} XP`
          : `${n}上傳好了 📸`);
    lastCommitSynced = navigator.onLine;
    saveToast(okMsg);
    settlePhotos(savedList, photoErrMsg, (fs) => uploadDayPhotos(fs, date));
    notifyPartner(
      "📷 今日照片",
      `${myName()}傳了${ok > 1 ? ` ${ok} 張` : ""}今天的照片`,
      "#quests",
      "photo-" + date,
      Promise.all(writePs),
    );
  } else if (msg) toast(msg);
  renderAll();
}
let lbId = null,
  lbList = [],
  lbFull = "",
  lbBaseCount = "",
  lbSlowTimer = 0;
const picCache = new Map();
const picInFlight = new Map();
// 照片換過（同一個 id 新的圖）：記憶體和手機裡存的舊圖都不能再用，下次一定從雲端拿新的
const picStale = new Set();
function dropPicCache(id) {
  picCache.delete(id);
  phSharp.delete(id);
  picInFlight.delete(id);
  picStale.add(id);
  caches
    .open(PIC_KEEP)
    .then((c) => c.delete(picKeepUrl(id)))
    .catch(() => {});
}
// ===== 沒網路也能看最近的照片 =====
// 最近 40 張照片的大圖另外存在手機的快取（love-base-pics-1，大約 10～15MB）：沒訊號時大圖、輪播照樣打得開
// 存的時機：看過的大圖順便存；打開網站一陣子後在背景把最近的補齊（省數據、確定是行動網路時不補）
const PIC_KEEP = "love-base-pics-1",
  PIC_KEEP_N = 40;
const picKeepUrl = (id) => "/pic/" + encodeURIComponent(id);
async function picKept(id) {
  try {
    const r = await (await caches.open(PIC_KEEP)).match(picKeepUrl(id));
    return r ? await r.text() : "";
  } catch (e) {
    return "";
  }
}
async function picKeep(id, img) {
  try {
    const c = await caches.open(PIC_KEEP);
    await c.put(picKeepUrl(id), new Response(img, { headers: { "Content-Type": "text/plain" } }));
  } catch (e) {}
}
// 只留最近的 PIC_KEEP_N 張（照日期排），其他的刪掉
async function picKeepTrim() {
  try {
    const keep = new Set(recentPhotoIds().map(picKeepUrl)),
      c = await caches.open(PIC_KEEP);
    for (const k of await c.keys()) if (!keep.has(new URL(k.url).pathname)) await c.delete(k);
  } catch (e) {}
}
const recentPhotoIds = () =>
  photos
    .filter((p) => p.id && !p.trashed)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.at).localeCompare(String(a.at)))
    .slice(0, PIC_KEEP_N)
    .map((p) => p.id);
let picPreBusy = false;
async function prefetchRecentPics() {
  const c = navigator.connection;
  if (picPreBusy || !db || !navigator.onLine || document.hidden || !("caches" in window)) return;
  if (c && (c.saveData || c.type === "cellular")) return;
  if (Date.now() - (prefetchRecentPics.at || 0) < 600000) return;
  prefetchRecentPics.at = Date.now();
  picPreBusy = true;
  try {
    for (const id of recentPhotoIds()) {
      // 正在看大圖或輪播時先讓出網路
      if (document.hidden || !navigator.onLine || lbId || show) {
        prefetchRecentPics.at = 0;
        break;
      }
      if (await picKept(id)) continue;
      await fetchPicImg(id).catch(() => {});
    }
    await picKeepTrim();
  } finally {
    picPreBusy = false;
  }
}
function fetchPicImg(id) {
  if (picCache.has(id)) return Promise.resolve(picCache.get(id));
  if (!db) return Promise.resolve("");
  if (picInFlight.has(id)) return picInFlight.get(id);
  const remember = (img) => {
    if (img) {
      if (picCache.size >= 24) picCache.delete(picCache.keys().next().value);
      picCache.set(id, img);
    }
    return img;
  };
  // 手機裡存過的（最近的照片）直接拿，比再從雲端抓快很多；沒存過才上網抓
  const stale = picStale.has(id) && navigator.onLine;
  const p = (stale ? Promise.resolve("") : picKept(id).catch(() => ""))
    .then(
      (kept) =>
        kept ||
        db
          .collection("pics")
          .doc(id)
          .get()
          .then((s) => {
            const img = (s.exists && s.data()?.img) || "";
            picStale.delete(id);
            // 最近的照片才存進手機（太舊的看一下就好，不佔空間）
            if (img && recentPhotoIds().includes(id)) picKeep(id, img);
            return img;
          })
          .catch((e) => picKept(id).then((k) => k || Promise.reject(e))),
    )
    .then(remember)
    .finally(() => picInFlight.delete(id));
  picInFlight.set(id, p);
  return p;
}
function preloadAdjPics(id) {
  if (!navigator.onLine || lbId !== id) return;
  const i = lbList.indexOf(id);
  const adj = [lbList[i + 1], lbList[i - 1]].filter((x) => x && !picCache.has(x));
  (async () => {
    for (const nextId of adj) {
      if (lbId !== id || !navigator.onLine) break;
      await fetchPicImg(nextId).catch(() => {});
    }
  })();
}
function loadLbFull(id) {
  clearTimeout(lbSlowTimer);
  $("lbRetry").hidden = true;
  $("lbCount").textContent = (lbBaseCount ? lbBaseCount + " · " : "") + "讀取高畫質原圖…";
  lbSlowTimer = setTimeout(() => {
    if (lbId !== id || lbFull) return;
    $("lbCount").textContent = (lbBaseCount ? lbBaseCount + " · " : "") + "網路較慢，仍在讀取原圖…";
    $("lbRetry").hidden = false;
  }, 6000);
  fetchPicImg(id)
    .then((img) => {
      clearTimeout(lbSlowTimer);
      if (lbId !== id) return;
      if (img) {
        lbFull = img;
        lbSwap(img, id);
      }
      $("lbRetry").hidden = true;
      $("lbCount").textContent = lbBaseCount;
      preloadAdjPics(id);
    })
    .catch(() => {
      clearTimeout(lbSlowTimer);
      if (lbId !== id) return;
      $("lbCount").textContent = (lbBaseCount ? lbBaseCount + " · " : "") + "原圖沒載到，先顯示縮圖";
      $("lbRetry").hidden = false;
    });
}
// 換成清楚的大圖：先在背景解碼好再換上去（直接換 src，手機解碼那一下會空白，看起來像閃一下）
function lbSwap(src, id) {
  const im = new Image();
  im.src = src;
  (im.decode ? im.decode() : Promise.resolve())
    .catch(() => {})
    .then(() => {
      if (lbId === id || id === undefined) $("lbImg").src = src;
    });
}
// 大圖的大小照「照片區」算（等比例塞滿）：縮圖只有 420 像素，不算的話縮圖會比較小、換成清楚的那張時突然變大
function lbFit() {
  const img = $("lbImg"),
    st = img.parentElement;
  if (!img.naturalWidth || !st || $("lightbox").hidden) return;
  const r = st.getBoundingClientRect(),
    ratio = img.naturalWidth / img.naturalHeight,
    w = Math.max(1, Math.min(r.width, r.height * ratio)),
    h = w / ratio;
  img.style.width = w.toFixed(1) + "px";
  img.style.height = h.toFixed(1) + "px";
}
$("lbImg").addEventListener("load", lbFit);
addEventListener("resize", () => requestAnimationFrame(lbFit));
// 照片牆篩選條件（大圖的總張數也用同一個）
function phPass(p, f) {
  const me = myName();
  return f === "me"
    ? p.by === me
    : f === "them"
      ? p.by && p.by !== me
      : f === "cap"
        ? !!p.cap
        : f === "fav"
          ? isFav("p", p.id)
          : true;
}
// 照片總張數：全部讀完一次就記在手機（每次打開背景重讀會更新），還沒讀完時大圖右上角先用記下來的總數
const PH_COUNT_KEY = "love-base-ph-count";
function phCounts() {
  return lsJson(PH_COUNT_KEY) || {};
}
function savePhCounts() {
  if (photoHasMore || !phServer) return;
  const c = {};
  ["all", "me", "them", "cap", "fav"].forEach((f) => (c[f] = photos.filter((p) => phPass(p, f)).length));
  c.who = myName();
  c.at = Date.now();
  c.newest = photos.reduce((m, p) => (String(p.at || "") > m ? String(p.at) : m), "");
  try {
    localStorage.setItem(PH_COUNT_KEY, JSON.stringify(c));
  } catch (e) {}
}
// 某個篩選現在大概有幾張：上次全部讀完時記下的張數，加上之後新傳的（最新 30 張一定都在手機裡）
function phCountNow(f) {
  const c = phCounts();
  if (c.who !== myName() || typeof c[f] !== "number") return 0;
  return c[f] + photos.filter((p) => String(p.at || "") > (c.newest || "") && phPass(p, f)).length;
}
function lbTotal() {
  const n = lbList.length;
  if (!lbFrom || lbFrom.id !== "wall" || !photoHasMore) return n;
  return Math.max(n, phCountNow(phFilter));
}
function lbCountText() {
  const i = lbList.indexOf(lbId);
  // 還在背景讀、手機也還沒記過總數：先寫「30+」，讓人知道後面還有
  const t = lbTotal(),
    more = lbFrom && lbFrom.id === "wall" && photoHasMore && t === lbList.length;
  return lbList.length > 1 || t > 1 ? `${i + 1} / ${t}${more ? "+" : ""}` : "";
}
// 打開網站後在背景慢慢把更早的照片全部讀進來（一次 30 張、中間休息一下），照片牆、大圖、月曆、成就的張數就是完整的
let bgPhStarted = false,
  phServer = false; // 照片清單已經拿到雲端的版本（不是手機裡的舊快取），才知道還有沒有更早的
// 每次讀完全部照片都算 Firestore 的讀取次數（免費額度一天 5 萬次），照片越多越貴：一天最多整個讀一次，
// 其他時候用記下來的張數＋之後新傳的；要看更早的照片時照片牆、大圖還是會一批一批載
const PH_FULL_EVERY = 20 * 3600 * 1000;
function bgLoadPhotos() {
  if (bgPhStarted || !db) return;
  bgPhStarted = true;
  const c = phCounts();
  if (c.who === myName() && c.at && Date.now() - c.at < PH_FULL_EVERY) return;
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  const step = () => {
    if (!phServer) return setTimeout(step, 2000);
    if (!photoHasMore) return savePhCounts();
    const c = navigator.connection;
    if (!navigator.onLine || (c && c.saveData)) return setTimeout(step, 15000);
    if (wallLoading) return setTimeout(step, 1500);
    idle(
      () =>
        loadMorePhotos(true)
          .then(() => requestAnimationFrame(() => requestAnimationFrame(lbSyncList))) // 正在看大圖：張數跟著變完整
          .finally(() => setTimeout(step, 1200)),
      { timeout: 3000 },
    );
  };
  setTimeout(step, 2500);
}
// 從照片牆打開的大圖：滑到剩最後幾張、雲端還有更早的照片，就自動載入下一批接在後面（不用退出去滑照片牆）
let lbSrcBox = null, // 剛點的那張縮圖在哪一區（點縮圖時設，openPhoto 拿走）
  lbFrom = null, // 這次大圖是從哪一區打開的
  lbExtending = false;
// 照片牆多載了照片（大圖自己載的、或背景讀的）：大圖的清單和右上角張數馬上跟著更新
function lbSyncList() {
  if (!lbFrom || lbFrom.id !== "wall" || $("lightbox").hidden) return;
  const ids = [...lbFrom.querySelectorAll("[data-open]")].map((x) => x.dataset.open).filter((i) => findPhoto(i));
  if (ids.includes(lbId) && ids.length > lbList.length) {
    lbList = ids;
    $("lbNext").hidden = lbList.indexOf(lbId) === lbList.length - 1;
    preloadAdjPics(lbId);
  }
  lbBaseCount = lbCountText();
  $("lbCount").textContent = lbBaseCount;
}
function lbExtend() {
  if (lbExtending || !lbFrom || lbFrom.id !== "wall" || !photoHasMore || $("lightbox").hidden) return;
  if (lbList.indexOf(lbId) < lbList.length - 5) return;
  lbExtending = true;
  loadMorePhotos()
    .then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    .then(() => {
      lbExtending = false;
      if ($("lightbox").hidden) return;
      lbSyncList();
      lbExtend(); // 這批剛好沒有符合篩選的（例如只看我的）：再載下一批
    })
    .catch(() => (lbExtending = false));
}
// list：同一組照片的 id，可以左右切換
function openPhoto(id, list) {
  const p = findPhoto(id);
  if (!p) return;
  clearTimeout(lbSlowTimer);
  lbId = id;
  scheduleOrigPrefetch(p);
  const cached = picCache.get(id) || "";
  lbFull = cached;
  if (list) lbList = list.filter((i) => !!findPhoto(i));
  if (!lbList.includes(id)) lbList = [id];
  const i = lbList.indexOf(id),
    many = lbList.length > 1;
  if (list) {
    lbFrom = lbSrcBox;
    lbSrcBox = null;
  }
  lbBaseCount = lbCountText();
  $("lbCount").textContent = lbBaseCount;
  $("lbRetry").hidden = true;
  $("lbPrev").hidden = !many || i === 0;
  $("lbNext").hidden = !many || i === lbList.length - 1;
  $("lbImg").src = cached || p.th;
  $("lbImg").alt = p.by + " 的照片";
  lbResetZoom();
  const sd = shortDate(p.date),
    mine = p.by === myName();
  $("lbCap").textContent = `${sd ? sd + " · " : ""}${p.by}${mine ? "（我）" : ""}${p.cap ? "\n「" + p.cap + "」" : ""}`;
  $("lbCapForm").hidden = true;
  // 同一個按鈕：自己的照片還沒寫字、對方也還沒留言 →「寫一句話」；其他 →「回一句話」
  // 自己的照片的那句話（寫過的要改、還沒寫的要寫）：點照片下面的字
  const theyTalked = store.replies.some((r) => r.entry === id && r.kind === "text" && r.by !== myName()),
    capMode = mine && !p.cap && !theyTalked;
  $("lbCapEdit").hidden = false;
  $("lbCapEdit").classList.remove("on");
  $("lbCapEdit").dataset.mode = capMode ? "cap" : "reply";
  $("lbCapEdit").innerHTML = capMode ? ico("pencil") + "寫一句話" : ico("message") + "回一句話";
  $("lbCap").classList.toggle("can-edit", mine && (!!p.cap || !capMode));
  if (mine && !p.cap && !capMode) {
    // 按鈕拿去回話了：下面多一行「寫一句話」可以點
    const add = document.createElement("small");
    add.className = "cap-add";
    add.textContent = "✏️ 點這裡幫照片寫一句話";
    $("lbCap").append("\n", add);
  }
  const hasDate = /^\d{4}-\d{2}-\d{2}$/.test(String(p.date || ""));
  $("lbDay").hidden = !hasDate || isCapPhoto(p) || (view === "calendar" && calDay === p.date);
  const del = $("lbDel");
  del.hidden = !mine;
  delete del.dataset.confirm;
  del.textContent = "刪除";
  $("lbShare").hidden = !canShareFiles();
  syncLbFav();
  renderLbTalk();
  if ($("lightbox").hidden) history.pushState({ lb: 1 }, "", location.hash);
  const wasHidden = $("lightbox").hidden;
  $("lightbox").hidden = false;
  document.documentElement.classList.add("lb-lock");
  lbFit(); // 縮圖已經在記憶體裡時 load 不一定會再觸發，先算一次
  if (wasHidden && lbOriginEl) lbZoomIn(lbOriginEl);
  lbOriginEl = null;
  if (!cached) loadLbFull(id);
  lbExtend();
  // 32：左右兩張的原圖馬上在背景一起抓（不用等這張抓完），滑過去時就是清楚的
  setTimeout(() => preloadAdjPics(id), cached ? 0 : 250);
}
// 3：照片也能回應：大圖下面按表情、回一句話（存成 replies，entry＝照片 id，跟日記回應同一套）
function renderLbTalk() {
  const box = $("lbTalk"),
    id = lbId,
    me = myName();
  if (!box || !id || !db) {
    if (box) box.innerHTML = "";
    return;
  }
  const rs = store.replies.filter((r) => r.entry === id).sort(byAt),
    texts = rs.filter((r) => r.kind === "text"),
    emos = rs.filter((r) => r.kind === "emo"),
    ems = [...new Set([...REACTS, ...emos.map((r) => reN(r.text))])];
  const html =
    (texts.length ? `<div class="replies">${texts.map((r) => replyHtml(r, me)).join("")}</div>` : "") +
    `<div class="lb-react">${ems
      .map((em) => {
        const who = [...new Set(emos.filter((r) => reN(r.text) === em).map((r) => r.by))],
          mine = who.includes(me);
        return (
          `<button type="button" class="react-btn${who.length ? " has" : ""}${mine ? " on" : ""}" data-react="${esc(id)}" data-em="${em}"${reactStyle(em)} ` +
          `aria-pressed="${mine}" aria-label="${reactLabel(em)}">${reactIco(em)}${who.length ? `<small>${who.map((n) => avatar(n)).join("")}</small>` : ""}</button>`
        );
      })
      .join(
        "",
      )}<button type="button" class="react-btn react-more" data-reactmore="${esc(id)}" aria-label="更多表情" aria-haspopup="menu">${ico("plus")}</button></div>`;
  if (box._html === html && box._id === id) return;
  box._html = html;
  box._id = id;
  box.innerHTML = html; // esc-ok: replyHtml/reactIco 裡的文字都已轉義
}
async function sendLbReply(id, text) {
  const me = myName(),
    p = findPhoto(id);
  await addDoc("replies", { entry: id, kind: "text", text, by: me, at: nowIso() });
  notifyPartner(
    "💬 照片回應",
    `${me}回應了你的照片：「${text.slice(0, 30)}」`,
    "#calendar:" + (p?.date || ""),
    "ph-reply-" + id,
  );
}
$("lbRetry").onclick = () => {
  if (lbId && !lbFull) loadLbFull(lbId);
};
$("lbFav").onclick = () => {
  if (lbId) toggleFav("p", lbId, $("lbFav"));
};
function lbStep(n) {
  const i = lbList.indexOf(lbId) + n;
  if (i >= 0 && i < lbList.length) {
    sliderTick();
    openPhoto(lbList[i]);
    return true;
  }
  return false;
}
$("lbPrev").onclick = () => lbStep(-1);
$("lbNext").onclick = () => lbStep(1);
// 大圖手勢：雙指捏合縮放、連點兩下放大／還原、放大時單指拖曳視角、未放大時左右滑換張與下滑關閉
let lbResetZoom = () => {},
  lbKeepTouch = false; // 滑到一半換張時，不要把手指正在做的手勢清掉
(() => {
  let mode = "",
    x0 = null,
    y0 = 0,
    dx = 0,
    dy = 0,
    axis = "",
    raf = 0,
    zScale = 1,
    zX = 0,
    zY = 0,
    pDist = 0,
    pMidX = 0,
    pMidY = 0,
    pScale = 1,
    pX = 0,
    pY = 0,
    cx0 = 0,
    cy0 = 0,
    lastTap = 0,
    tapX = 0,
    tapY = 0,
    moved = false;
  const im = $("lbImg"),
    stage = document.querySelector("#lightbox .stage"),
    // 3：左右滑時旁邊那張跟著手指一起滑進來（像相簿）
    peek = document.createElement("img");
  peek.className = "peek";
  peek.alt = "";
  peek.draggable = false;
  peek.hidden = true;
  stage.prepend(peek);
  let peekDir = 0,
    switching = false, // 剛放開、正在換成下一張（預覽那張還蓋在中間）：這段時間不能動預覽，不然中間會閃出別張
    queued = 0; // 換到一半又滑了一次：記下方向，換好再接著換
  const peekGap = () => stage.offsetWidth + 20;
  function setPeek(dir) {
    if (dir === peekDir) return;
    peekDir = dir;
    const nid = dir ? lbList[lbList.indexOf(lbId) + dir] : null,
      p = nid && findPhoto(nid);
    if (!p) {
      peek.hidden = true;
      return;
    }
    peek.src = picCache.get(nid) || p.th;
    peek.hidden = false;
    // 原圖還沒到：先放縮圖，原圖一到就換上（手指還在拖也一樣）
    if (!picCache.has(nid))
      fetchPicImg(nid)
        .then((img) => {
          if (img && peekDir === dir && !peek.hidden) peek.src = img;
        })
        .catch(() => {});
  }
  function hidePeek() {
    peekDir = 0;
    peek.hidden = true;
    peek.style.transition = "none";
    peek.style.transform = "";
  }
  function clampPan(x, y, s) {
    if (s <= 1) return [0, 0];
    const mx = Math.max(0, (im.offsetWidth * (s - 1)) / 2),
      my = Math.max(0, (im.offsetHeight * (s - 1)) / 2);
    return [Math.max(-mx, Math.min(mx, x)), Math.max(-my, Math.min(my, y))];
  }
  function applyZoom(animate) {
    im.style.transition = animate ? "transform .22s cubic-bezier(.22,1,.36,1),opacity .2s ease" : "none";
    im.style.opacity = "";
    im.style.cursor = zScale > 1 ? "grab" : "";
    im.style.transform =
      zScale > 1 ? `translate3d(${zX.toFixed(1)}px,${zY.toFixed(1)}px,0) scale(${zScale.toFixed(3)})` : "";
  }
  lbResetZoom = () => {
    if (!lbKeepTouch) {
      mode = "";
      x0 = null;
    }
    zScale = 1;
    zX = zY = 0;
    im.style.transition = "none";
    im.style.transform = "";
    im.style.opacity = "";
    im.style.cursor = "";
  };
  function toggleZoomAt(clientX, clientY) {
    sliderTick();
    if (zScale > 1.05) {
      zScale = 1;
      zX = zY = 0;
    } else {
      const r = im.getBoundingClientRect(),
        cX = r.left + r.width / 2,
        cY = r.top + r.height / 2;
      zScale = 2.5;
      [zX, zY] = clampPan((cX - clientX) * (zScale - 1), (cY - clientY) * (zScale - 1), zScale);
    }
    applyZoom(true);
  }
  function paint() {
    raf = 0;
    if (switching) return; // 換好以後會再畫一次（跟上手指現在的位置）
    if (mode === "pinch" || mode === "pan") {
      applyZoom(false);
      return;
    }
    if (x0 === null) return;
    if (axis === "y") {
      const y = Math.max(-30, dy * 0.72),
        s = Math.max(0.82, 1 - Math.max(0, dy) / 680);
      im.style.transform = `translate3d(0,${y.toFixed(1)}px,0) scale(${s.toFixed(3)})`;
      im.style.opacity = Math.max(0.35, 1 - Math.max(0, dy) / 420).toFixed(2);
    } else if (axis === "x") {
      const i = lbList.indexOf(lbId),
        atEdge = (dx > 0 && i <= 0) || (dx < 0 && i >= lbList.length - 1);
      const x = dx * (atEdge ? 0.18 : 1);
      im.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      setPeek(atEdge || !dx ? 0 : dx < 0 ? 1 : -1);
      if (peekDir) {
        peek.style.transition = "none";
        peek.style.transform = `translate3d(${(x + peekDir * peekGap()).toFixed(1)}px,0,0)`;
      }
    }
  }
  stage.addEventListener(
    "touchstart",
    (e) => {
      if (e.target.closest("button")) return;
      im.style.transition = "none";
      if (e.touches.length === 2) {
        const [t0, t1] = e.touches,
          r = im.getBoundingClientRect();
        mode = "pinch";
        moved = true;
        x0 = null;
        pDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        pMidX = (t0.clientX + t1.clientX) / 2;
        pMidY = (t0.clientY + t1.clientY) / 2;
        pScale = zScale;
        pX = zX;
        pY = zY;
        cx0 = r.left + r.width / 2 - zX;
        cy0 = r.top + r.height / 2 - zY;
        return;
      }
      if (e.touches.length !== 1) return;
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      dx = dy = 0;
      axis = "";
      moved = false;
      if (zScale > 1.02) {
        mode = "pan";
        pX = zX;
        pY = zY;
      } else {
        mode = "swipe";
      }
    },
    { passive: true },
  );
  stage.addEventListener(
    "touchmove",
    (e) => {
      if (mode === "pinch" && e.touches.length === 2) {
        const [t0, t1] = e.touches,
          dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY),
          midX = (t0.clientX + t1.clientX) / 2,
          midY = (t0.clientY + t1.clientY) / 2,
          ns = Math.max(1, Math.min(4, pScale * (dist / Math.max(12, pDist)))),
          ratio = ns / pScale;
        zScale = ns;
        [zX, zY] = clampPan(midX - cx0 - (pMidX - cx0 - pX) * ratio, midY - cy0 - (pMidY - cy0 - pY) * ratio, ns);
        if (!raf) raf = requestAnimationFrame(paint);
        return;
      }
      if (x0 === null || e.touches.length !== 1) return;
      dx = e.touches[0].clientX - x0;
      dy = e.touches[0].clientY - y0;
      if (Math.hypot(dx, dy) >= 8) moved = true;
      if (mode === "pan") {
        [zX, zY] = clampPan(pX + dx, pY + dy, zScale);
        if (!raf) raf = requestAnimationFrame(paint);
        return;
      }
      if (!axis) {
        if (!moved) return;
        axis = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
      }
      if (!raf) raf = requestAnimationFrame(paint);
    },
    { passive: true },
  );
  stage.addEventListener(
    "touchend",
    (e) => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (mode === "pinch") {
        if (e.touches.length === 1 && zScale > 1.02) {
          mode = "pan";
          x0 = e.touches[0].clientX;
          y0 = e.touches[0].clientY;
          pX = zX;
          pY = zY;
          return;
        }
        if (zScale < 1.05) {
          zScale = 1;
          zX = zY = 0;
        } else {
          [zX, zY] = clampPan(zX, zY, zScale);
        }
        applyZoom(true);
        mode = "";
        return;
      }
      if (e.touches.length > 0 || x0 === null) return;
      const endX = x0,
        endY = y0;
      x0 = null;
      if (!moved && e.changedTouches.length === 1) {
        const now = Date.now();
        if (now - lastTap < 280 && Math.hypot(endX - tapX, endY - tapY) < 40) {
          lastTap = 0;
          mode = "";
          toggleZoomAt(endX, endY);
          return;
        }
        lastTap = now;
        tapX = endX;
        tapY = endY;
      }
      if (mode === "pan") {
        mode = "";
        [zX, zY] = clampPan(zX, zY, zScale);
        applyZoom(true);
        return;
      }
      mode = "";
      if (switching) {
        // 上一張還在換：這一下先記著，換好馬上接著換（不動蓋在中間的預覽）
        if (axis === "x" && Math.abs(dx) > 45) queued = dx < 0 ? 1 : -1;
        return;
      }
      const nextIdx = lbList.indexOf(lbId) + (dx < 0 ? 1 : -1);
      if (axis === "x" && Math.abs(dx) > 45 && nextIdx >= 0 && nextIdx < lbList.length) {
        const dir = dx < 0 ? 1 : -1,
          ease = "transform .24s cubic-bezier(.22,1,.36,1)";
        if (peekDir === dir && !peek.hidden) {
          im.style.transition = ease;
          im.style.transform = `translate3d(${-dir * peekGap()}px,0,0)`;
          peek.style.transition = ease;
          peek.style.transform = "translate3d(0,0,0)";
          switching = true;
          queued = 0;
          setTimeout(() => {
            // 換成下一張時，大圖會移回中間、換新圖片；新圖還沒畫好的那一格會露出上一張（看起來閃一下）
            // → 先藏著，等新圖解碼好再跟蓋在上面的那張同一格交換
            im.style.visibility = "hidden";
            // 換到一半手指又按下去了：留著這次手勢（換好再跟上手指）
            lbKeepTouch = true;
            try {
              lbResetZoom();
              lbStep(dir);
            } finally {
              lbKeepTouch = false;
            }
            let shown = false;
            const swap = () => {
              if (shown) return;
              shown = true;
              lbFit();
              requestAnimationFrame(() => {
                im.style.visibility = "";
                hidePeek();
                switching = false;
                if (queued) {
                  const q = queued;
                  queued = 0;
                  lbResetZoom();
                  lbStep(q);
                } else if (x0 !== null && axis === "x" && !raf) raf = requestAnimationFrame(paint);
              });
            };
            (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(swap);
            setTimeout(swap, 500); // 保險：解碼太久也不會一直藏著
          }, 240);
        } else {
          hidePeek();
          lbResetZoom();
          lbStep(dir);
        }
      } else if (axis === "y" && dy > 55) {
        sliderTick();
        im.style.transition = "transform .15s ease-out,opacity .15s ease-out";
        im.style.transform = "translate3d(0,160px,0) scale(.8)";
        im.style.opacity = "0";
        setTimeout(() => {
          lbResetZoom();
          closePhotoByUser();
        }, 145);
      } else {
        if (peekDir) {
          peek.style.transition = "transform .22s cubic-bezier(.22,1,.36,1)";
          peek.style.transform = `translate3d(${peekDir * peekGap()}px,0,0)`;
          setTimeout(hidePeek, 230);
        }
        applyZoom(true);
      }
    },
    { passive: true },
  );
  im.addEventListener("dblclick", (e) => {
    e.preventDefault();
    toggleZoomAt(e.clientX, e.clientY);
  });
  stage.addEventListener(
    "wheel",
    (e) => {
      if ($("lightbox").hidden) return;
      e.preventDefault();
      const ns = Math.max(1, Math.min(4, zScale * (e.deltaY < 0 ? 1.18 : 0.85)));
      zScale = ns < 1.05 ? 1 : ns;
      [zX, zY] = clampPan(zX, zY, zScale);
      applyZoom(false);
    },
    { passive: false },
  );
  let mousePan = false;
  im.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || zScale <= 1.02) return;
    mousePan = true;
    x0 = e.clientX;
    y0 = e.clientY;
    pX = zX;
    pY = zY;
    im.style.cursor = "grabbing";
    im.setPointerCapture?.(e.pointerId);
  });
  im.addEventListener("pointermove", (e) => {
    if (!mousePan) return;
    [zX, zY] = clampPan(pX + e.clientX - x0, pY + e.clientY - y0, zScale);
    applyZoom(false);
  });
  const endMousePan = () => {
    if (!mousePan) return;
    mousePan = false;
    x0 = null;
    im.style.cursor = zScale > 1 ? "grab" : "";
  };
  im.addEventListener("pointerup", endMousePan);
  im.addEventListener("pointercancel", endMousePan);
})();
// 寫一句話／回一句話：按了按鈕才出現打字框（同一個位置），寫照片說明和回話共用
function lbOpenText(mode) {
  const p = findPhoto(lbId);
  if (!p) return;
  const f = $("lbCapForm"),
    t = $("lbCapText");
  f.dataset.mode = mode;
  t.maxLength = mode === "cap" ? 60 : 200;
  t.placeholder = mode === "cap" ? "幫照片寫一句話" : "回一句話…";
  t.setAttribute("aria-label", mode === "cap" ? "照片說明" : "回應這張照片");
  f.querySelector("[type=submit]").textContent = mode === "cap" ? "存" : "送出";
  f.hidden = false;
  $("lbCapEdit").classList.add("on"); // 按鈕留在原位、亮起來（不消失，旁邊的按鈕才不會跟著移）
  t.value = mode === "cap" ? p.cap || "" : "";
  t.focus();
}
// 再按一次同一個按鈕就收起來
$("lbCapEdit").onclick = () =>
  $("lbCapForm").hidden ? lbOpenText($("lbCapEdit").dataset.mode || "cap") : lbCloseText();
// 自己寫過的那句話：點它就可以改
$("lbCap").onclick = () => {
  if ($("lbCap").classList.contains("can-edit") && $("lbCapForm").hidden) lbOpenText("cap");
};
$("lbDay").onclick = () => {
  const p = findPhoto(lbId);
  if (!p || !/^\d{4}-\d{2}-\d{2}$/.test(String(p.date || ""))) return;
  const d = p.date;
  // 照片大圖關掉時會退一步瀏覽紀錄：等退完再打開那一天，免得那一筆被退掉
  if (history.state && history.state.lb)
    window.addEventListener("popstate", () => setTimeout(() => openDay(d)), { once: true });
  else setTimeout(() => openDay(d));
  lbNoZoom = true; // 下面要打開那一天的卡片，不用縮回縮圖
  closePhotoByUser();
};
function lbCloseText() {
  $("lbCapForm").hidden = true;
  $("lbCapEdit").classList.remove("on");
}
$("lbCapClose").onclick = lbCloseText;
$("lbCapForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const id = lbId,
    cap = $("lbCapText").value.trim(),
    p = findPhoto(id);
  if (!p) return;
  if ($("lbCapForm").dataset.mode === "reply") {
    if (!cap) return;
    $("lbCapText").value = "";
    lbCloseText();
    try {
      await sendLbReply(id, cap);
    } catch (e) {
      toast(NOSAVE);
    }
    return;
  }
  try {
    await commit(db.collection("photos").doc(id).update({ cap }));
    [photos, calPhotos, capPhotos].forEach((l) => {
      const x = l.find((y) => y.id === id);
      if (x) x.cap = cap;
    });
    openPhoto(id);
    renderAll();
    toast("寫好了 ✏️");
  } catch (e) {
    toast(NOSAVE);
  }
});
// 照片大圖：下載（直接存成檔案）和分享（叫出手機的分享選單）
function lbFile() {
  return photoFile(lbId);
}
// 讓下載原圖快一點：
// 1. 打開網站、回到網站、打開大圖時先送一個很小的請求叫醒 Google 的程式（閒置一陣子後第一次叫要多等 1～3 秒），4 分鐘內只叫一次
// 2. 在同一張大圖停 0.6 秒，就先在背景把原圖抓好，按下載／分享時直接用；手機開了省數據或確定在用行動網路就不先抓
let origPreT = 0;
function origWarm() {
  if (!origUrl() || !navigator.onLine || Date.now() - (origWarm.at || 0) < 240000) return;
  origWarm.at = Date.now();
  origPost({ a: "ping" }, origUrl(), 20000).catch(() => {});
}
function scheduleOrigPrefetch(p) {
  clearTimeout(origPreT);
  if (!p || !p.orig || !origUrl()) return;
  origWarm();
  const c = navigator.connection;
  if ((c && (c.saveData || c.type === "cellular")) || photoFiles.has(p.id)) return;
  origPreT = setTimeout(() => {
    if (lbId !== p.id) return;
    photoFile(p.id, true)
      .then((f) => {
        // 原圖沒抓到（雲端掛了）就不要記著壓小的版本，按下載時再試一次原圖
        if (f && !f.orig) photoFiles.delete(p.id);
      })
      .catch(() => {});
  }, 600);
}
// 下載／分享用的照片檔先記著（最多 4 張）：先按下載再按分享、或連按兩下，都不用再跟伺服器抓一次
const photoFiles = new Map();
function photoFile(id, quiet) {
  if (photoFiles.has(id)) return photoFiles.get(id);
  const job = loadPhotoFile(id, quiet).then(
    (f) => {
      // 有原圖卻只拿到網站上的版本（雲端太慢或掛了）就不要記著，下次按還會再試原圖
      if (!f || (!f.orig && f.p && f.p.orig)) photoFiles.delete(id);
      return f;
    },
    (e) => {
      photoFiles.delete(id);
      throw e;
    },
  );
  if (photoFiles.size >= 4) photoFiles.delete(photoFiles.keys().next().value);
  photoFiles.set(id, job);
  return job;
}
// 拿一張照片的原圖檔（大圖已經載好就直接用，不然去伺服器抓；抓不到就用縮圖）
async function loadPhotoFile(id, quiet) {
  const p = findPhoto(id);
  if (!p) return null;
  // 有存原圖就拿原圖（Google 雲端），拿不到再用網站上壓小的版本
  if (p.orig && origUrl()) {
    if (!quiet) toast("下載原圖中…", 2500);
    const o = await origFetch(p, !quiet);
    if (o) {
      const name = `love-base-${p.date}-${p.by}.${o.ext}`;
      return { p, blob: o.blob, name, file: new File([o.blob], name, { type: o.blob.type }), orig: true };
    }
  }
  let src = lbId === id ? lbFull : "";
  if (!src && db) {
    const img = await fetchPicImg(p.id).catch(() => "");
    if (img) {
      src = img;
      if (lbId === p.id) {
        lbFull = img;
        lbSwap(img, p.id);
      }
    }
  }
  const blob = await (await fetch(src || p.th)).blob(),
    type = blob.type || "image/jpeg",
    name = `love-base-${p.date}-${p.by}.${imgExt(type)}`;
  return { p, blob, name, file: new File([blob], name, { type }) };
}
const canShareFiles = () => {
  try {
    return !!(navigator.canShare && navigator.canShare({ files: [new File([""], "x.jpg", { type: "image/jpeg" })] }));
  } catch (e) {
    return false;
  }
};
// 按鈕在忙的時候：只把圖示換成轉圈，文字不變（換字會讓按鈕變寬、整排跳位置），一下就好的話不換（免得閃一下）；按第二次不會重複做
async function busyBtn(b, fn) {
  if (b.classList.contains("busy")) return;
  const html = b.innerHTML;
  b.classList.add("busy");
  const t = setTimeout(() => (b.innerHTML = ico("refresh") + esc(b.textContent.trim())), 150);
  try {
    return await fn();
  } finally {
    clearTimeout(t);
    b.innerHTML = html; // esc-ok: 放回按鈕原本的內容
    b.classList.remove("busy");
  }
}
function sharePhoto(f) {
  const sd = shortDate(f.p.date),
    text = `${sd ? sd + " " : ""}${f.p.by}${f.p.cap ? "：「" + f.p.cap + "」" : ""}`;
  const data = { files: [f.file], title: "我們的戀愛遊戲基地", text };
  return navigator.share(navigator.canShare(data) ? data : { files: [f.file] });
}
$("lbSave").onclick = () =>
  busyBtn($("lbSave"), async () => {
    try {
      const f = await lbFile();
      if (!f) return;
      downloadBlob(f.name, f.blob);
      toast("下載好了 ⬇️");
    } catch (e) {
      toast("下載不了，可以長按照片再選「儲存」");
    }
  });
$("lbShare").onclick = () =>
  busyBtn($("lbShare"), async () => {
    let f;
    try {
      f = await lbFile();
      if (!f) return;
      await sharePhoto(f);
    } catch (e) {
      if (e && e.name === "AbortError") return;
      // iPhone 規定按下去後要馬上叫出分享選單；原圖抓比較久就會被擋，這時候給一個按鈕再點一次（照片已經準備好了）
      if (f && e && e.name === "NotAllowedError")
        toast("照片準備好了", 8000, { label: "分享", icon: "send", fn: () => sharePhoto(f).catch(() => {}) });
      else toast("分享不了，可以先下載再分享");
    }
  });
// ===== 大圖從縮圖長出來、關掉時縮回縮圖（像 iPhone 相簿）=====
// 大圖先縮成縮圖的大小和位置（用 clip-path 裁成縮圖的形狀），再放大回來；關掉時反過來。
let lbOriginEl = null,
  lbClosing = null,
  lbNoZoom = false;
function lbThumbFor(id) {
  if (!id) return null;
  return (
    [...document.querySelectorAll(`[data-open="${CSS.escape(id)}"]`)].find(
      (e) => !e.closest("#lightbox") && shownNow(e),
    ) || null
  );
}
function lbZoomAnim(fromEl, dir) {
  const img = $("lbImg");
  if (!fromEl || !img.naturalWidth || !img.animate || matchMedia("(prefers-reduced-motion: reduce)").matches)
    return null;
  const t = (fromEl.querySelector("img") || fromEl).getBoundingClientRect(),
    r = img.getBoundingClientRect();
  if (!t.width || !r.width || t.bottom < 0 || t.top > innerHeight) return null;
  const s = Math.max(t.width / r.width, t.height / r.height),
    dx = t.left + t.width / 2 - (r.left + r.width / 2),
    dy = t.top + t.height / 2 - (r.top + r.height / 2),
    cx = Math.max(0, (r.width - t.width / s) / 2),
    cy = Math.max(0, (r.height - t.height / s) / 2);
  const small = {
      transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${s.toFixed(4)})`,
      clipPath: `inset(${cy.toFixed(1)}px ${cx.toFixed(1)}px round ${(10 / s).toFixed(1)}px)`,
    },
    big = { transform: "none", clipPath: "inset(0px 0px round 16px)" };
  return img.animate(dir === "in" ? [small, big] : [big, small], {
    duration: dir === "in" ? 340 : 260,
    easing: dir === "in" ? "cubic-bezier(.2,.9,.25,1)" : "cubic-bezier(.4,0,.6,1)",
  });
}
function lbZoomIn(el) {
  const lb = $("lightbox"),
    img = $("lbImg");
  // lb-zoom 會關掉大圖原本的淡入動畫；長完以後也要一直留著（拿掉的話那個淡入會重播一次，看起來像閃一下），關大圖時才拿掉
  lb.classList.add("lb-zoom");
  const done = () => {};
  const go = () => {
    const a = lbZoomAnim(el, "in");
    a ? (a.onfinish = a.oncancel = done) : done();
  };
  if (img.complete && img.naturalWidth) requestAnimationFrame(go);
  else {
    img.addEventListener("load", () => requestAnimationFrame(go), { once: true });
    setTimeout(done, 600);
  }
}
function closePhoto() {
  // 縮回現在這張的縮圖（左右滑換過照片也找得到）；找不到縮圖（不在畫面上）就直接關
  // 往下滑關掉（照片已經飛走、變透明了）或刪掉照片時直接關，不縮回去
  const instant = lbNoZoom || $("lbImg").style.opacity === "0";
  lbNoZoom = false;
  if (!$("lightbox").hidden && !lbClosing && !instant) {
    const a = lbZoomAnim(lbThumbFor(lbId), "out");
    if (a) {
      $("lightbox").classList.add("lb-out");
      lbClosing = a;
      a.onfinish = a.oncancel = () => {
        lbClosing = null;
        $("lightbox").classList.remove("lb-out");
        closePhotoNow();
      };
      return;
    }
  }
  if (lbClosing) return;
  closePhotoNow();
}
function closePhotoNow() {
  $("lightbox").classList.remove("lb-zoom");
  clearTimeout(lbSlowTimer);
  clearTimeout(origPreT);
  setTimeout(prefetchPartnerOrigs, 3000); // 看大圖時背景先抓停下來了，關掉後接著抓
  lbResetZoom();
  $("lightbox").hidden = true;
  $("lbRetry").hidden = true;
  document.documentElement.classList.remove("lb-lock");
  lbId = null;
  lbList = [];
  lbFull = "";
  lbBaseCount = "";
  $("lbImg").removeAttribute("src");
}
// ===== 照片輪播 =====
// 照片牆按 ▷：照現在的篩選，從最舊播到最新（像在看我們的故事）；每張 4.6 秒，照片淡入淡出加慢慢放大
// 點畫面暫停／繼續，左右滑換張，✕ 或返回鍵結束；會先載好下一張的大圖
const SHOW_MS = 4600;
let show = null;
function startShow(list) {
  if (!list.length) {
    toast("還沒有照片可以播");
    return;
  }
  show = { list, i: 0, t: 0, paused: false };
  const w = $("slideshow");
  w.hidden = false;
  w.classList.remove("paused");
  $("showPaused").hidden = true;
  $("showStage").innerHTML = "";
  document.documentElement.classList.add("lb-lock");
  history.pushState({ show: 1 }, "", location.hash);
  w.style.setProperty("--dur", SHOW_MS + "ms");
  showGo(0);
}
function stopShow() {
  if (!show) return;
  clearTimeout(show.t);
  show = null;
  $("slideshow").hidden = true;
  $("showStage").innerHTML = "";
  document.documentElement.classList.remove("lb-lock");
}
function stopShowByUser() {
  if (history.state && history.state.show) history.back();
  else stopShow();
}
async function showGo(i) {
  if (!show) return;
  const s = show;
  s.i = (i + s.list.length) % s.list.length;
  clearTimeout(s.t);
  const p = s.list[s.i],
    my = s.i;
  // 先放縮圖（馬上有東西），大圖到了再換上去
  const stage = $("showStage"),
    bg = document.createElement("img"),
    im = document.createElement("img");
  bg.className = "blur";
  bg.alt = "";
  bg.src = picCache.get(p.id) || p.th;
  im.alt = p.cap || `${p.by} 的照片`;
  im.src = picCache.get(p.id) || p.th;
  const dir = s.i % 4;
  im.style.setProperty("--kx", ["-2%", "2%", "1.5%", "-1.5%"][dir]);
  im.style.setProperty("--ky", ["-1.5%", "1%", "-1%", "1.5%"][dir]);
  stage.append(bg, im);
  requestAnimationFrame(() => {
    bg.classList.add("on");
    im.classList.add("on");
  });
  // 舊的那兩張淡出後拿掉
  [...stage.children].slice(0, -2).forEach((x) => {
    x.classList.remove("on");
    x.style.opacity = "0";
    setTimeout(() => x.remove(), 1200);
  });
  fetchPicImg(p.id)
    .then((img) => {
      if (img && show === s && s.i === my) {
        im.src = img;
        bg.src = img;
      }
    })
    .catch(() => {});
  const nx = s.list[(s.i + 1) % s.list.length];
  if (nx) fetchPicImg(nx.id).catch(() => {});
  $("showCount").textContent = `${s.i + 1} / ${s.list.length}`;
  const cap = $("showCap");
  cap.innerHTML = `<b>${esc(mdw(p.date))} · ${esc(p.by || "")}</b>${p.cap ? `<span>${esc(p.cap)}</span>` : ""}`;
  cap.classList.remove("fade");
  void cap.offsetWidth;
  cap.classList.add("fade");
  const bar = $("showBar");
  bar.classList.remove("run");
  void bar.offsetWidth;
  bar.classList.add("run");
  s.start = Date.now();
  s.left = SHOW_MS;
  if (!s.paused) s.t = setTimeout(() => showGo(s.i + 1), SHOW_MS);
}
function showToggle() {
  if (!show) return;
  show.paused = !show.paused;
  $("slideshow").classList.toggle("paused", show.paused);
  $("showPaused").hidden = !show.paused;
  haptic(12);
  clearTimeout(show.t);
  if (!show.paused) showGo(show.i + 1);
}
document.addEventListener("click", (ev) => {
  const yb = ev.target.closest("[data-recapy]");
  if (yb) return openRecap(0, 0, +yb.dataset.recapy);
  const b = ev.target.closest("[data-recap]");
  if (b) openRecap(+b.dataset.recap, +b.dataset.recapm || 0);
});
$("phPlay").onclick = () => {
  // 篩選用手指滑動切換時，畫面上的選項會先亮、真正切換晚一點才生效：照畫面上亮的那一個來播
  const on = $("phFilter").querySelector('[aria-pressed="true"]');
  if (on && on.dataset.pf !== phFilter) {
    phFilter = on.dataset.pf;
    renderWall();
  }
  const me = myName(),
    list = photos
      .filter((p) =>
        phFilter === "me"
          ? p.by === me
          : phFilter === "them"
            ? p.by && p.by !== me
            : phFilter === "cap"
              ? !!p.cap
              : phFilter === "fav"
                ? isFav("p", p.id)
                : true,
      )
      .slice()
      .sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.at).localeCompare(String(b.at)));
  startShow(list);
};
$("showClose").onclick = (e) => {
  e.stopPropagation();
  stopShowByUser();
};
(() => {
  // 跟 IG 限時動態一樣：點右邊下一張、點左邊上一張、按住暫停（放開繼續）、左右滑換張、往下滑結束
  const w = $("slideshow");
  let x0 = null,
    y0 = 0,
    t0 = 0,
    holdT = 0,
    held = false;
  const hold = (on) => {
    if (!show || held === on || show.paused) return;
    held = on;
    w.classList.toggle("paused", on);
    if (on) {
      clearTimeout(show.t);
      show.left -= Date.now() - show.start;
    } else {
      show.start = Date.now();
      const s = show;
      s.t = setTimeout(() => showGo(s.i + 1), Math.max(300, s.left));
    }
  };
  const down = (x, y, ev) => {
    if (ev.target.closest(".show-btn")) return;
    x0 = x;
    y0 = y;
    t0 = Date.now();
    holdT = setTimeout(() => hold(true), 220);
  };
  const up = (x, y) => {
    clearTimeout(holdT);
    if (x0 === null || !show) return;
    const dx = x - x0,
      dy = y - y0,
      wasHeld = held;
    x0 = null;
    if (wasHeld) {
      hold(false);
      return;
    }
    if (dy > 90 && dy > Math.abs(dx)) stopShowByUser();
    else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      haptic(10);
      showGo(show.i + (dx < 0 ? 1 : -1));
    } else if (Date.now() - t0 < 400 && Math.hypot(dx, dy) < 12) {
      haptic(8);
      // 暫停中點一下就繼續；不然點左邊三分之一上一張、其他地方下一張
      if (show.paused) showToggle();
      else showGo(show.i + (x < innerWidth / 3 ? -1 : 1));
    }
  };
  w.addEventListener("touchstart", (e) => down(e.touches[0].clientX, e.touches[0].clientY, e), { passive: true });
  w.addEventListener("touchend", (e) => {
    if (e.target.closest(".show-btn")) return;
    e.preventDefault();
    up(e.changedTouches[0].clientX, e.changedTouches[0].clientY);
  });
  w.addEventListener("touchcancel", () => {
    clearTimeout(holdT);
    x0 = null;
    hold(false);
  });
  w.addEventListener("mousedown", (e) => !e.button && down(e.clientX, e.clientY, e));
  w.addEventListener("mouseup", (e) => !e.target.closest(".show-btn") && up(e.clientX, e.clientY));
  document.addEventListener("keydown", (e) => {
    if (!show) return;
    if (e.key === "Escape") stopShowByUser();
    else if (e.key === "ArrowRight") showGo(show.i + 1);
    else if (e.key === "ArrowLeft") showGo(show.i - 1);
    else if (e.key === " ") {
      e.preventDefault();
      showToggle();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (show && document.hidden && !show.paused) showToggle();
  });
})();
// 使用者自己關大圖時，順便退掉打開時加的那一筆返回紀錄（Android 返回手勢會先關大圖）
function closePhotoByUser() {
  if (history.state && history.state.lb) history.back();
  else closePhoto();
}
$("lbClose").onclick = closePhotoByUser;
$("lightbox").addEventListener("click", (ev) => {
  if (ev.target.id === "lightbox") closePhotoByUser();
});
document.addEventListener("keydown", (ev) => {
  if ($("lightbox").hidden || ev.target.tagName === "INPUT") return;
  if (ev.key === "Escape") closePhotoByUser();
  else if (ev.key === "ArrowLeft") lbStep(-1);
  else if (ev.key === "ArrowRight") lbStep(1);
});
$("lbDel").onclick = async () => {
  const b = $("lbDel"),
    id = lbId;
  if (!id || !confirmTap(b, "再按一次", "刪除")) return;
  const item = findPhoto(id),
    mark = trashMark();
  try {
    await commit(db.collection("photos").doc(id).update({ trashed: mark }));
    if (item && !trash.photos.some((x) => x.id === id)) trash.photos.push({ ...item, trashed: mark });
    photos = photos.filter((p) => p.id !== id);
    calPhotos = calPhotos.filter((p) => p.id !== id);
    capPhotos = capPhotos.filter((p) => p.id !== id);
    dropPicCache(id);
    lbNoZoom = true;
    closePhotoByUser();
    renderAll();
    trashedToast("photos", id);
  } catch (e) {
    toast("刪除失敗，請再試一次");
  }
};
const isCapPhoto = (p) => String(p?.entry || "").startsWith("cap_");
let capPhotos = [];
const capPhLoaded = new Set();
function putCapPhotos(list) {
  const m = new Map(capPhotos.map((p) => [p.id, p]));
  list.forEach((p) => {
    if (!p.trashed && isCapPhoto(p)) m.set(p.id, p);
  });
  capPhotos = [...m.values()];
}
function findPhoto(id) {
  return calAllPhotos().find((x) => x.id === id) || capPhotos.find((x) => x.id === id);
}
function loadCapPhotos(capId) {
  if (!db || !capId || capPhLoaded.has(capId)) return;
  capPhLoaded.add(capId);
  db.collection("photos")
    .where("entry", "==", "cap_" + capId)
    .get()
    .then((s) => {
      const got = s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => !p.trashed);
      if (got.length) {
        putCapPhotos(got);
        renderCapsules();
      }
    })
    .catch(() => capPhLoaded.delete(capId));
}
let photoLive = [],
  photoOlder = [],
  photoCursor = null,
  photoHasMore = false;
function mergePhotos() {
  const liveIds = new Set(photoLive.map((p) => p.id)),
    all = [...photoLive, ...photoOlder.filter((p) => !liveIds.has(p.id) && !p.trashed)];
  putCapPhotos(all.filter(isCapPhoto));
  photos = all.filter((p) => !isCapPhoto(p));
}
function subPhotos() {
  if (!db) return;
  if (photoUnsub) photoUnsub();
  photoUnsub = db
    .collection("photos")
    .orderBy("date", "desc")
    .limit(photoLimit)
    .onSnapshot(
      { includeMetadataChanges: true },
      (s) => {
        syncBroken.photos = false;
        pendingSync.photos = !!s.metadata?.hasPendingWrites;
        updateSyncStatus();
        // 雲端確認過了（手機快取的照片跟雲端一樣時，這一次只有狀態變、沒有照片變，下面會直接跳過）
        if (!s.metadata?.fromCache) phServer = true;
        if (photoLive.length && typeof s.docChanges === "function" && !s.docChanges().length) return;
        const prev = new Map(photoLive.map((p) => [p.id, p]));
        const next = s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => !p.trashed);
        const nextIds = new Set(next.map((p) => p.id));
        prev.forEach((old, id) => {
          if (!nextIds.has(id)) dropPicCache(id);
        });
        next.forEach((p) => {
          const old = prev.get(p.id);
          if (old && (old.at !== p.at || old.th !== p.th)) dropPicCache(p.id);
        });
        photoLive = next;
        if (!photoOlder.length) {
          photoCursor = s.docs[s.docs.length - 1] || null;
          photoHasMore = s.docs.length >= photoLimit;
        }
        mergePhotos();
        photoErr = "";
        renderAll();
        syncPhotoBonus();
        requestAnimationFrame(wallLoaded);
      },
      (e) => {
        wallLoaded();
        photoErr = e && e.code === "permission-denied" ? "rules" : "net";
        if (photoErr === "net") syncBroken.photos = true;
        updateSyncStatus();
        renderAll();
      },
    );
}

const NAME_KEY = "love-base-name",
  NAMES = ["寒冰", "夏夏"];
// 兩個人的小頭像（日記署名、表情回應、回顧）：也是小角色，戴著換裝間選的配件和節日裝扮（不會動、點了也不會跳）
const avatar = (n) =>
  NAMES.includes(n)
    ? face(n).replace('<span class="av ', '<span aria-hidden="true" class="av av-mini ').replace(' role="img"', "")
    : "";
function myName() {
  return lsGet(NAME_KEY);
}
// ===== 兩個人的小角色（開場、今天頁那排用；其他地方的小頭像太小，還是用 avatar()） =====
// face(名字, { mood, deco })：mood＝normal 平常／happy 今天完成了（眼睛彎彎）／sleepy 還沒完成（打瞌睡）／love 在想你（愛心眼）
// deco＝xmas 聖誕帽＋圍巾（12 月）／bday 派對帽（壽星）／heart 捧著愛心（情人節等）／party 派對眼鏡（跨年、元旦）
const AV_PINK = "#ff5c93";
function face(n, o = {}) {
  const ice = n === NAMES[0],
    mood = o.mood || "normal",
    // 節日裝扮（12 月聖誕帽和圍巾、生日帽…）沒指定就自動戴上，整個網站的小角色都一樣
    deco = o.deco === undefined ? avDeco(n) : o.deco || "",
    // 配件可以同時戴好幾件（帽子、髮飾、眼鏡、脖子各一件），存成用逗號隔開的字串
    wl = String(o.wear === undefined ? avWear(n) : o.wear || "")
      .split(",")
      .filter(Boolean),
    has = (w) => wl.includes(w),
    wear = wl.join(" "),
    // 自己選的配件優先：同一個位置（頭、臉、脖子）有配件，節日裝扮就讓開
    wHead = wl.some((w) => WEAR_SLOT[w] === "hat" || WEAR_SLOT[w] === "clip"),
    wFace = wl.some((w) => WEAR_SLOT[w] === "eye"),
    wNeck = has("scarf"),
    E = ice ? [9.6, 12.05, 14.4] : [9.8, 14.25, 14.2], // 左眼 x、眼睛 y、右眼 x
    M = ice ? [12, 15.3] : [12, 17.1],
    C = ice ? [8, 14.3, 16] : [8.3, 16.3, 15.7],
    top = ice ? 4.5 : 8.6,
    p = (d, st = "") => `<path d="${d}"${st ? ` style="${st}"` : ""}/>`;
  const eye = (x) => {
    const y = E[1];
    if (mood === "happy" || mood === "excited") return p(`M${x - 1} ${y + 0.45}l1 -1l1 1`);
    if (mood === "tired") return p(`M${x - 1} ${y + 0.1}h2`);
    if (mood === "grumpy")
      return p(`M${x} ${y - 0.3}v.9`) + p(x < 12 ? `M${x - 1.2} ${y - 1.9}l2.2 .8` : `M${x + 1.2} ${y - 1.9}l-2.2 .8`);
    if (mood === "sleepy") return p(`M${x - 1} ${y - 0.1}q1 .9 2 0`);
    if (mood === "love")
      return p(
        `M${x} ${y + 1.2}l-1.3 -1.3a.78 .78 0 0 1 1.3 -1a.78 .78 0 0 1 1.3 1z`,
        `fill:${AV_PINK};stroke:${AV_PINK};stroke-width:.7`,
      );
    return p(`M${x} ${y - 0.65}v1.3`);
  };
  const [mx, my] = M,
    mouth =
      mood === "excited"
        ? p(`M${mx - 1.8} ${my - 0.6}h3.6a1.8 1.8 0 0 1 -3.6 0z`, "fill:#ff8fb4")
        : mood === "tired" || mood === "grumpy"
          ? p(`M${mx - 1.1} ${my + 0.2}h2.2`)
          : mood === "sad"
            ? p(`M${mx - 1.6} ${my + 0.7}c.9 -.9 2.3 -.9 3.2 0`)
            : mood === "happy"
              ? p(`M${mx - 2.1} ${my - 0.3}c1.2 1.5 3 1.5 4.2 0`)
              : mood === "sleepy"
                ? p(`M${mx - 0.55} ${my + 0.1}a.55 .55 0 1 0 1.1 0a.55 .55 0 1 0 -1.1 0`)
                : p(
                    ice
                      ? `M${mx - 1.9} ${my - 0.1}c1.1 .9 2.7 .9 3.8 0`
                      : `M${mx - 1.6} ${my - 0.1}c.9 .7 2.3 .7 3.2 0`,
                  );
  const cheek = (x) => `<circle class="ck" cx="${x}" cy="${C[1]}" r="1.15" style="fill:${AV_PINK};stroke:none"/>`;
  const body = ice
    ? p("M7 4.5h10a3 3 0 0 1 3 3v9a3 3 0 0 1 -3 3h-10a3 3 0 0 1 -3 -3v-9a3 3 0 0 1 3 -3z") +
      p("M7.3 9c.15 -1.1 .85 -1.8 1.9 -2")
    : p("M6 14.6a6 6 0 1 0 12 0a6 6 0 1 0 -12 0");
  const sprout = ice
    ? ""
    : `<g class="sprout">${p("M12 8.6v-2.4")}${p("M12 6.3c-.4 -1.9 -1.9 -3.1 -4.1 -3.1c.3 2 1.8 3.2 4.1 3.1z")}${p("M12 6.3c.4 -1.6 1.8 -2.7 3.6 -2.7c-.3 1.7 -1.6 2.8 -3.6 2.7z")}</g>`;
  // 帽子畫在頭頂（夏夏的小芽從帽子上穿出來）
  const hatL = ice ? 5 : 6.6,
    hatR = ice ? 19 : 17.4,
    yb = top + 0.6;
  let behind = "",
    front = "",
    acc = "";
  if (deco === "xmas" && !wHead) {
    behind += p(
      `M${hatL + 0.8} ${yb - 1}c.4 -4.4 3 -7 6.3 -7c2.6 0 4.6 1.8 5.6 5l-.8 2z`,
      "fill:#ff4d5e;stroke:#d92f45;stroke-width:.8",
    );
    front +=
      `<rect x="${hatL}" y="${yb - 1.6}" width="${hatR - hatL}" height="2.7" rx="1.35" style="fill:#fff;stroke:#e9d6dc;stroke-width:.6"/>` +
      `<circle cx="${hatR + 0.6}" cy="${yb - 3.6}" r="1.5" style="fill:#fff;stroke:#e9d6dc;stroke-width:.6"/>`;
  }
  if (deco === "xmas" && !wNeck) {
    front += ice
      ? p(
          "M4.2 16.6h15.6v2.4a.9 .9 0 0 1 -.9 .9h-13.8a.9 .9 0 0 1 -.9 -.9z",
          "fill:#ff4d5e;stroke:#d92f45;stroke-width:.7",
        ) + p("M15 19.6l.8 3.4l2.2 -.4l-.9 -3", "fill:#ff4d5e;stroke:#d92f45;stroke-width:.7")
      : p("M7.6 19.7h8.8a1 1 0 0 1 0 2h-8.8a1 1 0 0 1 0 -2z", "fill:#ff4d5e;stroke:#d92f45;stroke-width:.7") +
        p("M13.8 21.5l.6 2.6l1.9 -.3l-.7 -2.4", "fill:#ff4d5e;stroke:#d92f45;stroke-width:.7");
  }
  if (deco === "bday" && !wHead) {
    const cx = (hatL + hatR) / 2;
    behind += p(
      `M${cx - 3.4} ${yb}L${cx} ${yb - 7.5}L${cx + 3.4} ${yb}z`,
      "fill:#ffb300;stroke:#e08a00;stroke-width:.7",
    );
    front +=
      p(`M${cx - 2.2} ${yb - 2.6}l4.4 -1.4M${cx - 1.2} ${yb - 5}l2.4 -.8`, "stroke:#ff4d8b;stroke-width:1") +
      `<circle cx="${cx}" cy="${yb - 7.9}" r="1.2" style="fill:#ff4d8b;stroke:none"/>`;
  } else if (deco === "heart") {
    front += p(
      `M21.2 22.4l-2.6 -2.6a1.6 1.6 0 0 1 2.6 -2a1.6 1.6 0 0 1 2.6 2z`,
      `fill:${AV_PINK};stroke:#e8467f;stroke-width:.7`,
    );
  } else if (deco === "party" && !wFace) {
    const [lx, y, rx] = E;
    front +=
      `<circle cx="${lx}" cy="${y}" r="2.2" style="stroke:#ffb300;stroke-width:1.1"/><circle cx="${rx}" cy="${y}" r="2.2" style="stroke:#ffb300;stroke-width:1.1"/>` +
      p(`M${lx + 2.2} ${y}h${rx - lx - 4.4}`, "stroke:#ffb300;stroke-width:1.1");
  }
  // 自己選的配件（換裝間）：先畫帽子，再畫眼鏡、圍巾，最後畫髮飾（髮飾才不會被帽子蓋住）
  // 夏夏的頭是圓的、頭頂有小芽：帽子要讓小芽從中間長出來，髮飾放在頭的側邊避開葉子
  const hatOn = wl.some((w) => WEAR_SLOT[w] === "hat");
  if (has("crown")) {
    if (ice)
      behind += p(
        "M8.4 5l.5 -3.4l1.9 1.7l1.2 -2.6l1.2 2.6l1.9 -1.7l.5 3.4z",
        "fill:#ffd36e;stroke:#e0a000;stroke-width:.7",
      );
    // 夏夏：小皇冠戴在頭頂，小芽從皇冠中間長出來
    else
      acc += p(
        "M8.9 9.5l.4 -3l1.6 1.4l1.1 -2.2l1.1 2.2l1.6 -1.4l.4 3q-3.1 .9 -6.2 0z",
        "fill:#ffd36e;stroke:#e0a000;stroke-width:.7",
      );
  }
  if (has("beanie")) {
    if (ice) {
      behind += p("M5 5.1q0 -6.4 7 -6.4q7 0 7 6.4z", "fill:#ff8a65;stroke:#e0603f;stroke-width:.8");
      acc +=
        `<rect x="4.7" y="3.4" width="14.6" height="2.8" rx="1.4" style="fill:#fff0e0;stroke:#e0b090;stroke-width:.6"/>` +
        p("M9.5 .9v1.6M12 .1v1.8M14.5 .9v1.6", "stroke:#ffd0b8;stroke-width:.8") +
        `<circle cx="12" cy="-1.7" r="1.5" style="fill:#fff0e0;stroke:#e0b090;stroke-width:.6"/>`;
    } else {
      // 夏夏：毛帽包住頭頂，沒有毛球（小芽就是毛球的位置）
      behind += p("M6.7 11.2q0 -6 5.3 -6q5.3 0 5.3 6z", "fill:#ff8a65;stroke:#e0603f;stroke-width:.8");
      acc +=
        `<rect x="6.3" y="9.6" width="11.4" height="2.5" rx="1.25" style="fill:#fff0e0;stroke:#e0b090;stroke-width:.6"/>` +
        p("M9.3 7.6v1.4M14.7 7.6v1.4", "stroke:#ffd0b8;stroke-width:.8");
    }
  }
  if (has("wreath")) {
    const cols = ["#ffb3cf", "#ffd36e", "#b8e6a0"],
      [cy, rx, ry] = ice ? [5.2, 6.6, 2.2] : [10.2, 5, 1.9];
    acc += [-1, -0.66, -0.33, 0, 0.33, 0.66, 1]
      .map((k, i) => {
        const x = 12 + k * rx,
          y = cy - Math.sqrt(Math.max(0, 1 - k * k)) * ry;
        return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${ice ? 1.15 : 1.05}" style="fill:${cols[i % 3]};stroke:#fff;stroke-width:.4"/>`;
      })
      .join("");
  }
  if (has("glasses")) {
    const [lx, y, rx] = E,
      r = ice ? 2.1 : 1.95;
    acc +=
      `<circle cx="${lx}" cy="${y}" r="${r}" style="stroke:#6b4a3a;stroke-width:.95"/><circle cx="${rx}" cy="${y}" r="${r}" style="stroke:#6b4a3a;stroke-width:.95"/>` +
      p(`M${lx + r} ${y - 0.2}q${(rx - lx - 2 * r) / 2} -.5 ${rx - lx - 2 * r} 0`, "stroke:#6b4a3a;stroke-width:.95");
  }
  if (has("sunglasses")) {
    const [lx, y, rx] = E,
      w = ice ? 4.6 : 4.1;
    acc +=
      `<rect x="${lx - w / 2}" y="${y - 1.5}" width="${w}" height="3.1" rx="1.4" style="fill:#3a2a33;stroke:#24161e;stroke-width:.6"/>` +
      `<rect x="${rx - w / 2}" y="${y - 1.5}" width="${w}" height="3.1" rx="1.4" style="fill:#3a2a33;stroke:#24161e;stroke-width:.6"/>` +
      p(`M${lx + w / 2} ${y - 0.6}h${rx - lx - w}`, "stroke:#24161e;stroke-width:.8") +
      p(`M${lx - 1.2} ${y - 0.6}l.9 -.5M${rx - 1.2} ${y - 0.6}l.9 -.5`, "stroke:#fff;stroke-width:.5;opacity:.8");
  }
  if (has("scarf")) {
    const st = "fill:#7cc8f5;stroke:#3a9fd8;stroke-width:.7";
    acc += ice
      ? p("M4.2 16.6h15.6v2.4a.9 .9 0 0 1 -.9 .9h-13.8a.9 .9 0 0 1 -.9 -.9z", st) +
        p("M15 19.6l.8 3.4l2.2 -.4l-.9 -3", st)
      : // 夏夏：圍巾繞著下巴彎一圈，尾巴垂在右邊
        p("M8 18.6q4 3 8 0l.6 1.6q-4.6 3.3 -9.2 0z", st) + p("M14.4 20.6l.5 2.9l1.9 -.4l-.7 -2.8", st);
  }
  // 髮飾：沒戴帽子時在頭頂側邊；戴了帽子就移到臉的側邊，不會被帽子蓋住
  const clipAt = ice ? (hatOn ? [19.3, 8.3] : [16.6, 4.7]) : hatOn ? [17.4, 12.4] : [16.9, 10.6];
  if (has("bow")) {
    const [bx, by] = clipAt;
    acc +=
      p(`M${bx} ${by}l-2.3 -1.5v3zM${bx} ${by}l2.3 -1.5v3z`, "fill:#ff6fa3;stroke:#e8467f;stroke-width:.7") +
      `<circle cx="${bx}" cy="${by}" r=".8" style="fill:#e8467f;stroke:none"/>`;
  }
  if (has("flower")) {
    const [fx, fy] = ice ? (hatOn ? [4.7, 8.3] : [7.3, 4.8]) : hatOn ? [6.6, 12.4] : [7.1, 10.6];
    acc +=
      [0, 72, 144, 216, 288]
        .map((a) => {
          const r = (a * Math.PI) / 180;
          return `<circle cx="${(fx + Math.cos(r) * 1.3).toFixed(2)}" cy="${(fy + Math.sin(r) * 1.3).toFixed(2)}" r="1" style="fill:#ffd6e6;stroke:#ff8fb4;stroke-width:.5"/>`;
        })
        .join("") + `<circle cx="${fx}" cy="${fy}" r=".72" style="fill:#ffcf4a;stroke:none"/>`;
  }
  if (has("maple")) {
    const [bx, by] = clipAt;
    acc += `<path transform="translate(${bx} ${by}) scale(1.1) rotate(15)" d="M0 -2.4l.6 1.2l1.3 -.5l-.4 1.4l1.3 .5l-1.2 .7l.5 1.3l-1.4 -.3l-.7 1.3l-.7 -1.3l-1.4 .3l.5 -1.3l-1.2 -.7l1.3 -.5l-.4 -1.4l1.3 .5z" style="fill:#ff8a3d;stroke:#d9601f;stroke-width:.45"/>`;
  }
  // 配件和節日裝扮放進臉（.bd）裡一起動：臉在呼吸、跳、搖的時候，眼鏡帽子才不會跟臉錯開
  acc = front + acc;
  front = "";
  // 心情的小道具：累累的頭上一朵雲、難過掉一滴眼淚、興奮旁邊閃一顆星
  if (mood === "tired")
    front += `<g class="cloud">${p("M17.6 2.6a1.5 1.5 0 0 1 .4 -2.9a2.1 2.1 0 0 1 4 .6a1.25 1.25 0 0 1 .2 2.3z", "fill:#fff;stroke:#9aa6b8;stroke-width:.7")}</g>`;
  if (mood === "sad")
    front += `<g class="tear">${p(`M${E[0]} ${E[1] + 1.4}c-.5 .7 -.8 1.2 -.8 1.6a.8 .8 0 0 0 1.6 0c0 -.4 -.3 -.9 -.8 -1.6z`, "fill:#7cc8f5;stroke:none")}</g>`;
  if (mood === "excited")
    front += `<g class="spark">${p("M21 .2l.55 1.3l1.3 .55l-1.3 .55l-.55 1.3l-.55 -1.3l-1.3 -.55l1.3 -.55z", "fill:#ffd36e;stroke:#e0a000;stroke-width:.5")}</g>`;
  const zz =
    mood === "sleepy"
      ? `<g class="zz" style="stroke-width:1.1">${p("M20.5 2.2h2l-2 2h2")}${p("M23.3 -1.4h1.5l-1.5 1.5h1.5")}</g>`
      : "";
  const blush = mood === "love" || mood === "happy" || mood === "excited" ? `${cheek(C[0])}${cheek(C[2])}` : "";
  return (
    `<span class="av ${ice ? "av-i" : "av-l"} m-${mood}${deco ? " d-" + deco : ""}${wl.map((w) => " w-" + w).join("")}" data-av="${esc(n)}" role="img" aria-label="${esc(n)}">` +
    `<svg viewBox="-2 -6 28 31" aria-hidden="true"><g class="bd">${behind}${body}${sprout}${blush}${eye(E[0])}${eye(E[2])}${mouth}${acc}</g>${front}${zz}</svg></span>`
  );
}
// 配件的位置：同一個位置只能戴一件，換一件就把原本那件拿下來
const WEAR_SLOT = {
  crown: "hat",
  beanie: "hat",
  wreath: "hat",
  bow: "clip",
  flower: "clip",
  maple: "clip",
  glasses: "eye",
  sunglasses: "eye",
  scarf: "neck",
};
const SLOT_NAME = { hat: "帽子", clip: "髮飾", eye: "眼鏡", neck: "脖子" };
// ===== 換裝間：拿到徽章就解鎖配件，各自選要戴什麼（存在 x~prefs~名字 的 wear，對方也看得到） =====
const WEAR = [
  ["bow", "蝴蝶結", "diary-1"],
  ["flower", "小花", "wish-1"],
  ["scarf", "圍巾", "streak-7"],
  ["glasses", "圓眼鏡", "round-10"],
  ["crown", "皇冠", "day-100"],
];
// 解鎖了哪些配件：要把徽章進度全部算一次，同一次畫面（renderVer 沒變）只算一次就記住
let wearCache = { v: -1, s: null };
function wearUnlocked() {
  const v = typeof renderVer === "number" ? renderVer : 0;
  if (wearCache.s && wearCache.v === v) return wearCache.s;
  let set;
  try {
    const st = badgeStats();
    set = new Set(BADGES.filter((b) => b[6](st) >= b[5]).map((b) => b[0]));
  } catch (e) {
    set = new Set();
  }
  wearCache = { v, s: set };
  return set;
}
// 季節限定配件：在那一季自己寫滿 15 篇日記就解鎖（之後一直留著）；冬天＝12～2 月（算到 12 月那年）
const SEASON_WEAR = [
  ["beanie", "毛帽", "冬天", [12, 1, 2]],
  ["wreath", "花圈", "春天", [3, 4, 5]],
  ["sunglasses", "太陽眼鏡", "夏天", [6, 7, 8]],
  ["maple", "楓葉髮夾", "秋天", [9, 10, 11]],
];
const SEASON_NEED = 15;
const seasonKey = (k) => {
  const y = +String(k).slice(0, 4),
    m = +String(k).slice(5, 7),
    i = SEASON_WEAR.findIndex((x) => x[3].includes(m));
  return i < 0 ? "" : `${i}:${m <= 2 ? y - 1 : y}`;
};
let seasonCache = { v: -1, m: null };
function seasonCounts(n) {
  const v = typeof renderVer === "number" ? renderVer : 0;
  if (!seasonCache.m || seasonCache.v !== v) {
    const m = {};
    entries.forEach((e) => {
      const sk = e.by && e.date ? seasonKey(e.date) : "";
      if (!sk) return;
      const id = e.by + "|" + sk;
      m[id] = (m[id] || 0) + 1;
    });
    seasonCache = { v, m };
  }
  return seasonCache.m;
}
function seasonUnlocked(n) {
  const m = seasonCounts(n),
    got = new Set();
  Object.entries(m).forEach(([id, c]) => {
    const [who, sk] = id.split("|");
    if (who === n && c >= SEASON_NEED) got.add(SEASON_WEAR[+sk.split(":")[0]][0]);
  });
  return got;
}
function avWear(n) {
  try {
    const ok = (w) => {
      const it = WEAR.find((x) => x[0] === w);
      return it ? wearUnlocked().has(it[2]) : seasonUnlocked(n).has(w);
    };
    return String(store.prefs.find((x) => x.id === n)?.wear || "")
      .split(",")
      .filter((w) => w && WEAR_SLOT[w] && ok(w))
      .join(",");
  } catch (e) {
    return "";
  }
}
let wdDebut = false;
function renderWardrobe() {
  const box = $("wardrobe"),
    me = myName();
  if (!box || !NAMES.includes(me)) return;
  const other = NAMES.find((x) => x !== me),
    got = wearUnlocked(),
    cur = avWear(me),
    curL = cur.split(",").filter(Boolean),
    bName = (id) => (BADGES.find((b) => b[0] === id) || [, , ""])[2];
  const html =
    `<div class="row between"><h3>換裝間</h3><small class="sub">帽子、髮飾、眼鏡、脖子各可以戴一件</small></div>` +
    `<div class="wd-stage"><div class="wd-me${wdDebut ? " debut" : ""}">${face(me, { mood: "happy" })}<b>${esc(me)}（我）</b></div><div>${face(other, { mood: "happy" })}<b>${esc(other)}</b></div></div>` +
    `<div class="wd-items" role="group" aria-label="選配件">` +
    `<button type="button" class="wd-it" data-wear="" aria-pressed="${!cur}">${face(me, { wear: "", deco: "" })}<span>全部拿下</span></button>` +
    WEAR.map(([id, label, badge]) =>
      got.has(badge)
        ? `<button type="button" class="wd-it" data-wear="${id}" aria-pressed="${curL.includes(id)}">${face(me, { wear: id, deco: "" })}<span>${label}</span><em>${SLOT_NAME[WEAR_SLOT[id]]}</em></button>`
        : `<button type="button" class="wd-it locked" disabled title="拿到徽章「${esc(bName(badge))}」解鎖">${face(me, { wear: id, deco: "" })}<span>${ico("lock")}${esc(bName(badge))}</span></button>`,
    ).join("") +
    `</div>` +
    // 季節限定：這一季寫滿 15 篇日記就解鎖（看自己寫的）
    (() => {
      const sg = seasonUnlocked(me),
        nowSk = seasonKey(key(today())),
        nowI = +nowSk.split(":")[0],
        cnt = seasonCounts(me)[me + "|" + nowSk] || 0;
      return (
        `<div class="row between wd-sh"><b>季節限定</b><small class="sub">這一季寫滿 ${SEASON_NEED} 篇日記解鎖</small></div><div class="wd-items">` +
        SEASON_WEAR.map(([id, label, season], i) =>
          sg.has(id)
            ? `<button type="button" class="wd-it" data-wear="${id}" aria-pressed="${curL.includes(id)}">${face(me, { wear: id, deco: "" })}<span>${label}</span><em>${SLOT_NAME[WEAR_SLOT[id]]}</em></button>`
            : `<button type="button" class="wd-it locked${i === nowI ? " now" : ""}" disabled>${face(me, { wear: id, deco: "" })}<span>${i === nowI ? season : `${ico("lock")}${season}`}</span><em>${i === nowI ? `${cnt} / ${SEASON_NEED} 篇` : "限定"}</em>${i === nowI ? `<i class="wd-bar"><b style="width:${Math.min(100, (cnt / SEASON_NEED) * 100).toFixed(0)}%"></b></i>` : ""}</button>`,
        ).join("") +
        `</div>`
      );
    })();
  if (box._html === html) return;
  box._html = html;
  box.innerHTML = html; // esc-ok: 名字、徽章名稱都是程式裡固定的字
  box.querySelectorAll("[data-wear]").forEach(
    (b) =>
      (b.onclick = async () => {
        // 點一件：沒戴就戴上（同一個位置原本那件拿下來），已經戴著就拿下來；「全部拿下」清空
        const id = b.dataset.wear,
          old = store.prefs.find((x) => x.id === me),
          before = old ? { ...old } : null,
          was = curL.includes(id),
          gone = id ? curL.find((w) => w !== id && WEAR_SLOT[w] === WEAR_SLOT[id]) : "",
          v = id ? (was ? curL.filter((w) => w !== id) : curL.filter((w) => w !== gone).concat(id)).join(",") : "",
          nameOfW = (w) => ([...WEAR, ...SEASON_WEAR].find((x) => x[0] === w) || [, ""])[1];
        haptic(15);
        if (old) old.wear = v;
        else store.prefs.push({ id: me, wear: v });
        wdDebut = !!id && !was;
        renderWardrobe();
        wdDebut = false;
        renderStreak.html = "";
        safeRun(renderStreak);
        try {
          await commit(xRef("prefs", me).set({ wear: v, by: me, at: nowIso() }, { merge: true }));
          toast(
            !id
              ? "配件都拿下來了"
              : was
                ? `${nameOfW(id)}拿下來了`
                : `戴上${nameOfW(id)}了${gone ? `（換掉${nameOfW(gone)}）` : ""}`,
          );
        } catch (e) {
          store.prefs = store.prefs.filter((x) => x.id !== me);
          if (before) store.prefs.push(before);
          renderWardrobe();
          toast(NOSAVE);
        }
      }),
  );
}
// ===== 12 月聖誕倒數樹（12/1～12/25 在今天頁）：12/1～12/24 每天每個人寫一篇日記就掛一顆裝飾（寒冰藍色、夏夏粉紅） =====
// 樹上 48 個位置（24 天 × 2 個人），用固定的亂數排，每次打開位置都一樣
const XMAS_SPOTS = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const out = [];
  // 三層三角形：每層從上往下排幾列，每列幾顆
  const tiers = [
    [26, 44, 3],
    [44, 66, 4],
    [66, 92, 5],
  ];
  tiers.forEach(([y0, y1, rows]) => {
    for (let r = 0; r < rows; r++) {
      const y = y0 + ((r + 0.7) / rows) * (y1 - y0),
        half = 6 + ((y - y0) / (y1 - y0)) * (y1 === 92 ? 34 : y1 === 66 ? 27 : 20),
        n = Math.max(2, Math.round(half / 6));
      for (let k = 0; k < n; k++)
        out.push([50 - half + 4 + ((k + 0.5) / n) * (half * 2 - 8) + (rnd() - 0.5) * 3, y + (rnd() - 0.5) * 2.5]);
    }
  });
  return out
    .map((p) => [p, rnd()])
    .sort((a, b) => a[1] - b[1])
    .map((x) => x[0])
    .slice(0, 48);
})();
// 某一年的聖誕樹：12/1～12/24（或到 upto 號）每天每個人寫一篇日記就掛一顆
function xmasTree(y, upto = 24, lit = false) {
  const hung = [];
  for (let d = 1; d <= Math.min(24, upto); d++) {
    const k = `${y}-12-${String(d).padStart(2, "0")}`;
    NAMES.forEach((n) => {
      if (entries.some((e) => e.date === k && e.by === n)) hung.push(n);
    });
  }
  const orn = hung
    .map((n, i) => {
      const [cx, cy] = XMAS_SPOTS[i] || [50, 60];
      return `<circle class="orn ${n === NAMES[0] ? "o-i" : "o-l"}" style="--i:${i}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.1"/>`;
    })
    .join("");
  const svg =
    `<svg class="xm-tree" viewBox="0 0 100 112" aria-hidden="true">` +
    `<path class="tr" d="M50 14L30 46h40zM50 30L23 68h54zM50 48L14 94h72z"/>` +
    `<rect class="tk" x="44" y="94" width="12" height="11" rx="2"/>` +
    orn +
    `<path class="star${lit || hung.length >= 48 ? " lit" : ""}" d="M50 3l2.9 5.9l6.5 .9l-4.7 4.6l1.1 6.4l-5.8 -3l-5.8 3l1.1 -6.4l-4.7 -4.6l6.5 -.9z"/></svg>`;
  return { svg, hung };
}
// 聖誕節過後（12/26 起）：每一年的聖誕樹收進成就頁當紀念（那年有掛到裝飾才放）
function renderXmasKeep() {
  const box = $("xmasKeep");
  if (!box) return;
  const t = today(),
    last = t.getMonth() === 11 && t.getDate() >= 26 ? t.getFullYear() : t.getFullYear() - 1,
    trees = [];
  for (let y = last; y >= LOVE_START.getFullYear(); y--) {
    const x = xmasTree(y, 24, true);
    if (!x.hung.length) continue;
    const by = (n) => x.hung.filter((h) => h === n).length;
    trees.push(
      `<div class="xk-item">${x.svg}<div><b>${y} 聖誕樹</b><span>一起掛了 <b>${x.hung.length}</b> 顆裝飾</span>` +
        `<small><i class="o-i"></i>${esc(NAMES[0])} ${by(NAMES[0])} 顆<i class="o-l"></i>${esc(NAMES[1])} ${by(NAMES[1])} 顆</small></div></div>`,
    );
  }
  const html = trees.length ? `<div class="row between"><h3>聖誕樹紀念</h3></div>${trees.join("")}` : "";
  box.hidden = !html;
  if (box._html === html) return;
  box._html = html;
  box.innerHTML = html; // esc-ok: 只有數字、名字和固定的圖
}
function renderXmas() {
  const box = $("xmasCard");
  if (!box) return;
  const t = today(),
    y = t.getFullYear(),
    on = t.getMonth() === 11 && t.getDate() <= 25;
  box.hidden = !on;
  if (!on) return;
  const left = 25 - t.getDate(),
    { svg: tree, hung } = xmasTree(y, t.getDate(), left === 0);
  // 平常收成一條細細的橫條（小樹＋一行字），點一下才展開大的樹，不搶今天任務的注意力
  const bar =
    `<button type="button" class="xm-bar" aria-expanded="false">${tree.replace('class="xm-tree"', 'class="xm-tree mini"')}` +
    `<span>${left ? `再 <b>${left}</b> 天聖誕節・樹上 <b>${hung.length}</b> 顆裝飾` : `<b>聖誕快樂！</b>・樹上 <b>${hung.length}</b> 顆裝飾`}</span><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6l6 -6"/></svg></button>`;
  const html =
    bar +
    `<div class="xm-body">` +
    tree +
    `<div class="xm-txt">` +
    (left
      ? `<p class="xm-k">再</p><b class="num">${left}</b><p class="xm-k">天就是聖誕節</p>`
      : `<b class="xm-big">聖誕快樂！</b>`) +
    `<p class="xm-sub">${left ? "每天各寫一篇日記，樹上就多一顆裝飾" : "這個月一起掛上的裝飾"}・已經掛了 <b>${hung.length}</b> 顆</p>` +
    `<p class="xm-leg"><i class="o-i"></i>${esc(NAMES[0])}<i class="o-l"></i>${esc(NAMES[1])}</p></div></div>`;
  if (box._html === html) return;
  box._html = html;
  box.innerHTML = html; // esc-ok: 只有數字、名字和固定的圖
  const b = box.querySelector(".xm-bar");
  b.setAttribute("aria-expanded", box.classList.contains("open"));
  b.onclick = () => {
    const on = box.classList.toggle("open");
    b.setAttribute("aria-expanded", on);
    haptic(10);
  };
}
// ===== 紀念日倒數（每日任務卡片最下面）：接下來 7 天內最近的特別日子（滿月只提前 3 天） =====
// 特別日子跟月曆一樣（specialOf：週年、整百天、生日、七夕、滿月），再加上跨年、情人節、白色情人節、520；聖誕節有聖誕樹就不重複
const CD_DAYS = {
  "12-31": ["🎉", "跨年"],
  "02-14": ["💝", "情人節"],
  "03-14": ["💝", "白色情人節"],
  "05-20": ["💝", "520"],
};
function renderCountdown() {
  const box = $("cdBar");
  if (!box) return;
  let hit = null;
  for (let i = 1; i <= 7 && !hit; i++) {
    const k = key(addDays(today(), i)),
      sp = specialOf(k),
      hol = CD_DAYS[k.slice(5)];
    if (sp && (!/個月/.test(sp.text) || i <= 3)) hit = { i, emo: sp.emo, text: sp.text };
    else if (hol) hit = { i, emo: hol[0], text: hol[1] };
  }
  box.hidden = !hit;
  if (!hit) return;
  const html = `${emoIco(hit.emo)}<span>${hit.i === 1 ? "明天" : `再 <b>${hit.i}</b> 天`}就是「${esc(hit.text)}」</span>`;
  if (box._html === html) return;
  box._html = html;
  box.innerHTML = html; // esc-ok: 文字已經轉義，圖示是固定的
}
// 日記寫的心情 → 小角色的表情（今天頁那排）
function diaryMood(n) {
  const e = entries
    .filter((x) => x.by === n && x.date === key(today()) && x.mood)
    .sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")))[0];
  const t = e ? String(e.mood) : "";
  if (!t) return "";
  if (/累|睏|疲|想睡/.test(t)) return "tired";
  if (/難過|哭|傷心|不開心|低落|委屈/.test(t)) return "sad";
  if (/煩|氣|不爽/.test(t)) return "grumpy";
  if (/興奮|期待|嗨|好耶/.test(t)) return "excited";
  if (/幸福|想你|愛/.test(t)) return "love";
  if (/開心|快樂|讚|好棒|哈|爽|滿足/.test(t)) return "happy";
  return "";
}
// 今天適合的裝扮：壽星戴派對帽＞跨年元旦派對眼鏡＞情人節等捧愛心＞12 月聖誕帽
function avDeco(n) {
  const t = today(),
    m = t.getMonth() + 1,
    d = t.getDate(),
    md = m * 100 + d,
    qx = { 2027: 808, 2028: 826, 2029: 816, 2030: 805, 2031: 824, 2032: 812 }[t.getFullYear()];
  if (lsJson("love-base-bdays", []).some((b) => b[0] === n && b[1] === m && b[2] === d)) return "bday";
  if (md === 1231 || md === 101) return "party";
  if ([214, 314, 520, qx].includes(md)) return "heart";
  if (m === 12) return "xmas";
  return "";
}
// 點小角色：冰塊抖一下掉冰屑、小芽的葉子轉一圈冒出新葉子；2.5 秒內連點 5 下＝彩蛋（畫面上的小角色一起轉圈、中間冒愛心）
let avTaps = [];
function avBits(el, kind) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = el.getBoundingClientRect(),
    n = kind === "ice" ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const b = document.createElement("i");
    b.className = "av-bit " + kind;
    b.style.left = r.left + r.width / 2 + "px";
    b.style.top = r.top + (kind === "ice" ? r.height * 0.7 : r.height * 0.15) + "px";
    document.body.append(b);
    const dx = (Math.random() - 0.5) * 46,
      dy = kind === "ice" ? 22 + Math.random() * 20 : -(18 + Math.random() * 16);
    b.animate(
      [
        { transform: "translate(-50%,-50%) scale(1) rotate(0)", opacity: 1 },
        {
          transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.6) rotate(${dx * 6}deg)`,
          opacity: 0,
        },
      ],
      { duration: 650 + Math.random() * 250, easing: "cubic-bezier(.2,.7,.4,1)" },
    ).onfinish = () => b.remove();
  }
}
document.addEventListener(
  "click",
  (ev) => {
    const a = ev.target.closest(".av[data-av]");
    if (!a || a.closest(".splash,.st-opt,.date-pals")) return;
    ev.stopPropagation();
    haptic(15);
    const now = Date.now();
    avTaps = avTaps.filter((t) => now - t < 2500).concat(now);
    if (avTaps.length >= 5) {
      avTaps = [];
      document.querySelectorAll(".av[data-av]").forEach((x) => {
        x.classList.remove("egg");
        void x.offsetWidth;
        x.classList.add("egg");
        setTimeout(() => x.classList.remove("egg"), 1100);
      });
      popFloat(a, "💞");
      return;
    }
    a.classList.remove("poke");
    void a.offsetWidth;
    a.classList.add("poke");
    setTimeout(() => a.classList.remove("poke"), 700);
    avBits(a, a.classList.contains("av-i") ? "ice" : "leaf");
    if (a.closest(".stk-who")) avSay(a);
  },
  true,
);
// 小角色即時狀態（存在 prefs 的 st／stAt，隔天自動失效）
const PAL_STATES = [
  ["happy", "心情好", "happy"],
  ["busy", "忙忙的", "normal"],
  ["sleepy", "好想睡", "sleepy"],
  ["eat", "吃好料", "excited"],
  ["charge", "充電中", "tired"],
  ["miss", "好想你", "love"],
];
function palStateOf(nm) {
  const p = store.prefs.find((x) => x.id === nm);
  if (!p || !p.st || dayOf(p.stAt) !== key(today())) return null;
  const hit = PAL_STATES.find((s) => s[0] === p.st);
  if (hit) return { id: hit[0], label: hit[1], mood: hit[2] };
  const t = String(p.st);
  const mood = /累|睏|睡/.test(t)
    ? "sleepy"
    : /忙|充|疲/.test(t)
      ? "tired"
      : /想你|愛|幸福/.test(t)
        ? "love"
        : /吃|玩|嗨|約/.test(t)
          ? "excited"
          : "happy";
  return { id: "", label: t, mood };
}
async function savePalState(v) {
  const me = myName();
  if (!me) return;
  const old = store.prefs.find((x) => x.id === me),
    before = old ? { ...old } : null,
    at = v ? nowIso() : "";
  haptic(18);
  if (old) {
    old.st = v;
    old.stAt = at;
  } else {
    store.prefs.push({ id: me, st: v, stAt: at });
  }
  renderStreak.html = "";
  safeRun(renderStreak);
  closePop("statePop");
  try {
    if (db) await commit(xRef("prefs", me).set({ st: v, stAt: at, by: me, at: nowIso() }, { merge: true }));
    else saveLocal();
    toast(v ? "狀態更新好了" : "狀態清掉了");
  } catch (e) {
    store.prefs = store.prefs.filter((x) => x.id !== me);
    if (before) store.prefs.push(before);
    renderStreak.html = "";
    safeRun(renderStreak);
    toast(NOSAVE);
  }
}
function openStatePop() {
  const me = myName(),
    cur = palStateOf(me);
  $("stGrid").innerHTML = PAL_STATES.map(
    ([id, label, mood]) =>
      `<button type="button" class="st-opt${cur?.id === id ? " on" : ""}" data-stopt="${id}" aria-pressed="${cur?.id === id}">${face(me, { mood, deco: avDeco(me) })}<span>${label}</span></button>`,
  ).join("");
  $("stText").value = cur && !cur.id ? cur.label : "";
  $("stClear").hidden = !cur;
  openPop("statePop");
}
$("stGrid").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-stopt]");
  if (!b) return;
  const cur = palStateOf(myName());
  savePalState(cur?.id === b.dataset.stopt ? "" : b.dataset.stopt);
});
$("stForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const v = $("stText").value.trim().slice(0, 16);
  if (!v) return;
  savePalState(v);
});
$("stClear").onclick = () => savePalState("");
// 今天頁點小角色：冒出對話泡泡，說那個人現在的狀態或今天日記寫的（想對你說＞心情）；還沒寫就說還沒寫
let sayEl = null,
  sayT = 0;
function avSay(a) {
  const n = a.dataset.av,
    st = palStateOf(n),
    e = entries
      .filter((x) => x.by === n && x.date === key(today()))
      .sort((x, y) => String(y.at || "").localeCompare(String(x.at || "")))[0],
    raw = e ? e.say || e.mood || bookSay(e) : "",
    txt = raw
      ? (st ? `【${st.label}】` : "") + (String(raw).length > 36 ? String(raw).slice(0, 35) + "…" : String(raw))
      : st
        ? `現在：${st.label}`
        : n === myName()
          ? "今天還沒寫日記喔"
          : "我今天還沒寫日記～";
  if (!sayEl) {
    sayEl = document.createElement("div");
    sayEl.setAttribute("role", "status");
    document.body.append(sayEl);
    document.addEventListener("pointerdown", (ev) => {
      if (sayEl && !ev.target.closest(".av,.av-say")) sayEl.classList.remove("on");
    });
    addEventListener("scroll", () => sayEl.classList.remove("on"), { passive: true });
  }
  sayEl.className = "av-say " + (n === NAMES[0] ? "s-i" : "s-l");
  sayEl.textContent = txt;
  const r = a.getBoundingClientRect(),
    w = Math.min(240, innerWidth - 24),
    left = Math.max(12, Math.min(innerWidth - 12 - w, r.left + r.width / 2 - 30));
  sayEl.style.maxWidth = w + "px";
  sayEl.style.left = left + "px";
  sayEl.style.top = r.top - 8 + "px";
  sayEl.style.setProperty("--ax", r.left + r.width / 2 - left + "px");
  requestAnimationFrame(() => sayEl.classList.add("on"));
  clearTimeout(sayT);
  sayT = setTimeout(() => sayEl.classList.remove("on"), 3500);
}
// 送出想你：自己的小角色丟一顆愛心飛到對方的小角色，對方接到時臉紅（兩個都在畫面上才播）
function missFly() {
  const me = myName(),
    other = NAMES.find((x) => x !== me),
    vis = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.width && r.bottom > 0 && r.top < innerHeight ? r : null;
    },
    to = document.querySelector(`#streak .av[data-av="${other}"]`),
    from = document.querySelector(`#streak .av[data-av="${me}"]`),
    a = vis(from) || vis($("missBtn")),
    b = vis(to);
  if (!a || !b || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const h = document.createElement("i");
  h.className = "av-fly";
  h.innerHTML = ico("heart");
  h.style.left = a.left + a.width / 2 + "px";
  h.style.top = a.top + a.height / 2 + "px";
  document.body.append(h);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2),
    dy = b.top + b.height / 2 - (a.top + a.height / 2);
  h.animate(
    [
      { transform: "translate(-50%,-50%) scale(.4)", opacity: 0 },
      {
        transform: `translate(calc(-50% + ${dx * 0.5}px),calc(-50% + ${dy * 0.5 - 46}px)) scale(1.25)`,
        opacity: 1,
        offset: 0.5,
      },
      { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.7)`, opacity: 0.9 },
    ],
    { duration: 820, easing: "cubic-bezier(.4,0,.3,1)" },
  ).onfinish = () => {
    h.remove();
    to.classList.add("blush");
    to.classList.remove("poke");
    void to.offsetWidth;
    to.classList.add("poke");
    setTimeout(() => to.classList.remove("blush", "poke"), 1800);
  };
}
// 離線提示條：兩個小角色打瞌睡；每一頁滑到最底：兩個小角色從下面的選單後面探出頭揮手
// 往下拉重新整理（彈力繩）：兩個小角色掛在畫面頂端的彈力繩上，往下拉繩子被拉長、越拉越緊；手指左右晃它們跟著盪。
// 拉到一半兩個人轉向對方、中間的愛心慢慢填滿；拉滿愛心發光、變愛心眼、輕震一下；
// 放開：拉滿就被彈上去、愛心炸開、重新整理網頁；沒拉滿就像彈力繩一樣彈幾下縮回去。
// 只在「加到主畫面」打開時才有（瀏覽器本身就有下拉更新，兩個會打架）。
function bindPull() {
  const R = document.documentElement,
    FULL = 96, // 拉到這麼長（像素）就算拉滿
    MAX = 150,
    wrap = document.querySelector(".wrap"),
    // 剛換好新版本：index.html 已經先把換版本前那一格的小人畫出來了，直接接著用（不會消失一下）
    reuse = document.querySelector(".ptr2"),
    el = reuse || document.createElement("div");
  el.className = el.className || "ptr2";
  el.setAttribute("aria-hidden", "true");
  // 三種表情先畫好、拉的時候只切換（不在拉的途中重畫角色）；繩子是會被拉長的虛線（只用 transform，不重畫）
  const moods = (n) =>
    ["normal", "excited", "love"].map((m) => `<span class="pm pm-${m}">${face(n, { mood: m })}</span>`).join("");
  if (!reuse)
    el.innerHTML =
      `<i class="ptr-r r1"></i><i class="ptr-r r2"></i><i class="ptr-r r3"></i><i class="ptr-r r4"></i>` +
      `<div class="ptr-p p1"></div><div class="ptr-p p2"></div>` +
      `<div class="ptr-h"><svg viewBox="0 0 24 24"><path class="hb" d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/></svg>` +
      `<svg class="hfill" viewBox="0 0 24 24"><path class="hf" d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/></svg></div>`; // esc-ok: 自己畫的角色和固定圖形
  if (!reuse) document.body.append(el);
  const p1 = el.querySelector(".p1"),
    p2 = el.querySelector(".p2"),
    r1 = el.querySelector(".r1"),
    r2 = el.querySelector(".r2"),
    // 有牌子時繩子分兩段：上段吊到小人頭上、下段從小人腳下接到牌子（線不會從小人身上穿過去）
    [r3, r4] = ["r3", "r4"].map((c) => {
      let r = el.querySelector("." + c);
      if (!r) {
        r = document.createElement("i");
        r.className = "ptr-r " + c;
        r2.after(r);
      }
      return r;
    }),
    heart = el.querySelector(".ptr-h"),
    fill = el.querySelector(".hfill");
  // 角色的三種表情很花時間畫（打開網站時佔掉最多時間），等手機有空再畫；真的要用到前還沒畫就當場畫
  const fillPals = () => {
    if (p1.firstChild) return;
    p1.innerHTML = moods(NAMES[0]); // esc-ok: 自己畫的角色
    p2.innerHTML = moods(NAMES[1]); // esc-ok: 自己畫的角色
  };
  (window.requestIdleCallback || ((fn) => setTimeout(fn, 2500)))(fillPals, { timeout: 5000 });
  let sy = null,
    sx = 0,
    d = 0,
    sway = 0,
    stage = "",
    raf = 0,
    busy = false,
    W = innerWidth,
    ub = null, // 有新版的牌子時：牌子兩條繩子的位置（小人改吊在這兩條繩子上，繩子接得起來）
    m = 0, // 1 = 吊在牌子的繩子上，0 = 一般的樣子（中間兩條）；換版本前會慢慢變回 0
    calm = 0, // 換版本前讓搖晃慢慢停下來（新頁面從不晃的樣子接著開始）
    scroll0 = 0, // 開始拉的時候頁面捲到哪
    ubLive = false, // 牌子正在收起來：每一格重新量牌子在哪，繩子跟著它（不會穿過牌子）
    lowK = 1, // 下段繩子（小人到牌子）還剩多少：牌子收起來時一起往上收
    loading = false, // 放開後正在更新：吊在半空中晃、愛心當讀取中
    force = "", // 指定表情（更新完的愛心眼、沒網路的難過臉）
    last = {}; // 上一格設過的值：一樣就不再設，少做一點事
  const setStage = (st) => {
    if (st === stage) return;
    const was = stage;
    stage = st;
    el.dataset.st = st;
    el.classList.toggle("full", st === "full");
    if (st === "full" && was && !busy) haptic(18);
  };
  // 把現在的長度 d、左右晃 sway 畫出來
  const set = (k, node, prop, v) => {
    if (last[k] === v) return;
    last[k] = v;
    node.style[prop] = v;
  };
  // 繩子：從頂端的釘子 (ax,0) 拉到頭頂 (bx,by)；虛線一起被拉長，看起來像彈力繩
  const rope = (k, node, ax, ay, bx, by) => {
    const len = Math.max(0, Math.hypot(bx - ax, by - ay)),
      ang = (Math.atan2(-(bx - ax), by - ay) * 180) / Math.PI;
    set(
      k,
      node,
      "transform",
      `translate3d(${ax.toFixed(1)}px,${ay.toFixed(1)}px,0) rotate(${ang.toFixed(2)}deg) scaleY(${(len / 200).toFixed(4)})`,
    );
  };
  const mix = (a, b, t) => a + (b - a) * t;
  // 量牌子兩條繩子在畫面上的位置（跟 style.css 的 .update-bar::before/::after 一樣：左右 22%、往上 90px）
  const measureUb = () => {
    const bar = $("updateBar");
    if (!bar || bar.hidden) return null;
    const r = bar.getBoundingClientRect(),
      st = parseFloat(getComputedStyle(r1).top) || 0,
      iw = r.width - 2,
      top = r.top + 1 - st - (last.wd || 0); // 頁面往下移之前的位置
    return { x1: r.left + 2 + 0.22 * iw, x2: r.right - 2 - 0.22 * iw, top, ay: top - 90, st, sy0: scrollY };
  };
  const draw = () => {
    const cx = W / 2,
      gap = 34,
      p = Math.max(0, Math.min(1, d / FULL)),
      hp = loading ? 1 : Math.max(0, (p - 0.3) / 0.7),
      lean = p > 0.45 ? (p - 0.45) * 40 : 0, // 拉過一半兩個人轉向對方
      g = ub && m > 0 ? ub : null;
    if (g && ubLive) {
      const bar = $("updateBar");
      if (bar && !bar.hidden) g.top = bar.getBoundingClientRect().top + 1 - g.st - (last.wd || 0) + scrollY - g.sy0;
    }
    // 拉到一半改成往上滑、頁面捲動了：牌子和空隙跟著頁面往上跑，小人和繩子也要跟著（不然會留在原地穿過牌子）
    const sc = busy ? 0 : scrollY - (g ? g.sy0 : scroll0),
      y = d - 58 - sc; // 角色吊在被拉開的空隙裡（頁面整個往下移 d）
    // 一般：繩子從頂端吊到小人頭上。有牌子：繩子從牌子繩子的頂端一路接到牌子上，小人抓在繩子中間
    let a1 = cx - gap,
      a2 = cx + gap,
      ay = -4,
      ey = y + 15,
      ex = sway,
      px = sway;
    if (g) {
      a1 = mix(a1, g.x1, m);
      a2 = mix(a2, g.x2, m);
      ay = mix(ay, g.ay - sc, m);
      ey = mix(ey, y + 15, m); // 上段：吊到小人頭上
      ex = sway * (1 - m); // 牌子不會左右晃，繩子下端固定在牌子上
      px = sway * mix(1, 0.15, m);
    }
    const x1 = a1 + px,
      x2 = a2 + px;
    p1.style.transform = `translate3d(${x1.toFixed(1)}px,${y}px,0) translate(-50%,0) rotate(${(sway * 0.35 + lean).toFixed(1)}deg)`;
    p2.style.transform = `translate3d(${x2.toFixed(1)}px,${y}px,0) translate(-50%,0) rotate(${(sway * 0.35 - lean).toFixed(1)}deg)`;
    rope("r1", r1, a1, ay, a1 + ex, ey);
    rope("r2", r2, a2, ay, a2 + ex, ey);
    // 下段：小人腳下 → 牌子上緣（牌子跟著頁面往下移 d）；沒有牌子、或小人已經在牌子下面就收起來
    const sy = g ? g.top + d - sc : 0,
      fy = y + 46,
      low = g && sy > fy + 1 ? m * lowK : 0;
    rope("r3", r3, x1, fy, x1 + (a1 - x1) * low, fy + (sy - fy) * low);
    rope("r4", r4, x2, fy, x2 + (a2 - x2) * low, fy + (sy - fy) * low);
    set("r3o", r3, "opacity", low > 0.02 ? "1" : "0");
    set("r4o", r4, "opacity", low > 0.02 ? "1" : "0");
    heart.style.transform = `translate3d(${((x1 + x2) / 2).toFixed(1)}px,${y + 6}px,0) translate(-50%,0) scale(${(0.35 + 0.65 * hp).toFixed(3)})`;
    set("ho", heart, "opacity", p > 0.3 ? "1" : "0");
    set("hf", fill, "clipPath", `inset(${(100 - 100 * hp).toFixed(1)}% 0 0 0)`);
    // 直接改 .wrap 本身（改根元素的變數會讓整頁每一格都重算樣式，很卡）
    set("w", wrap, "transform", d > 0.5 ? `translate3d(0,${d.toFixed(1)}px,0)` : "");
    last.wd = d > 0.5 ? d : 0;
    set("o", el, "opacity", d > 4 || g ? "1" : "0"); // 有牌子時繩子一開始就要在（接替牌子自己的繩子）
    setStage(force || (loading ? "half" : p >= 1 ? "full" : p > 0.45 ? "half" : "start"));
  };
  // 放開後：用彈簧算位置，一格一格畫（上下彈幾下再縮回去）
  const spring = (to, done) => {
    cancelAnimationFrame(raf);
    let v = 0,
      vs = 0,
      last = performance.now();
    const step = (now) => {
      const dt = Math.min(32, now - last) / 1000;
      last = now;
      v += (-(d - to) * 170 - v * 9) * dt;
      d += v * dt;
      vs += (-sway * 120 - vs * 7) * dt;
      sway += vs * dt;
      draw();
      if (Math.abs(d - to) < 0.5 && Math.abs(v) < 4 && Math.abs(sway) < 0.5) {
        d = to;
        sway = 0;
        draw();
        raf = 0;
        if (!busy) wrap.classList.remove("ptr-go");
        return done && done();
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const burst = () => {
    const r = heart.getBoundingClientRect();
    for (let i = 0; i < 9; i++) {
      const h = document.createElement("i");
      h.className = "ptr-bit";
      h.innerHTML = ico("heart");
      h.style.left = r.left + r.width / 2 + "px";
      h.style.top = r.top + r.height / 2 + "px";
      document.body.append(h);
      const a = (i / 9) * Math.PI * 2,
        dist = 50 + Math.random() * 30;
      h.animate(
        [
          { transform: "translate(-50%,-50%) scale(.4)", opacity: 1 },
          {
            transform: `translate(calc(-50% + ${Math.cos(a) * dist}px),calc(-50% + ${Math.sin(a) * dist}px)) scale(1)`,
            opacity: 0,
          },
        ],
        { duration: 700, easing: "cubic-bezier(.2,.7,.3,1)" },
      ).onfinish = () => h.remove();
    }
  };
  // ===== 放開之後（也給「馬上更新」用）=====
  // 1. 吊在半空中（頁面留一點空隙），兩個人輕輕左右盪、愛心一直跳 → 這段就是「更新中」
  const ubPull = (on) => {
    const bar = $("updateBar");
    if (on && bar && bar.dataset.done) {
      hideUpdatedBar();
      return;
    }
    if (on && !ub) {
      lowK = 1;
      ubLive = false;
      ub = measureUb();
      m = ub ? 1 : 0;
    }
    if (!on && ub) {
      // 收回來：牌子的繩子跟小人的繩子在同一個位置，直接換回去（不淡入淡出才不會閃）
      ub = null;
      m = 0;
      el.classList.add("ubm");
      draw();
      requestAnimationFrame(() => el.classList.remove("ubm"));
    }
    el.classList.toggle("ubm", !!ub);
    if (bar) bar.classList.toggle("ub-pull", on);
  };
  const HOLD = 74;
  const startHold = () => {
    fillPals();
    busy = true;
    loading = true;
    wrap.classList.add("ptr-go");
    el.classList.add("loading");
    cancelAnimationFrame(raf);
    const t0 = performance.now();
    let v = 0,
      lastT = t0;
    const hold = (now) => {
      const dt = Math.min(32, now - lastT) / 1000;
      lastT = now;
      v += (-(d - HOLD) * 170 - v * 12) * dt;
      d += v * dt;
      sway =
        9 *
        Math.sin((now - t0) / 280) *
        Math.min(1, (now - t0) / 500) *
        (calm ? Math.max(0, 1 - (now - calm) / 450) : 1);
      draw();
      raf = requestAnimationFrame(hold);
    };
    raf = requestAnimationFrame(hold);
  };
  const finish = (ok) => {
    ubPull(false);
    d = 0;
    force = "";
    draw();
    el.classList.remove("fly");
    wrap.classList.remove("ptr-go");
    busy = false;
    window.__ptrDone = ok;
  };
  // 2. 收尾：愛心炸開、變愛心眼、被彈上去；動畫跑完才做 after（重畫畫面、說一聲）
  const flyAway = (after) => {
    cancelAnimationFrame(raf);
    raf = 0;
    loading = false;
    el.classList.remove("loading");
    force = "full";
    haptic(18);
    burst();
    el.classList.add("fly");
    spring(-140, () => {
      finish(1);
      after && after();
    });
  };
  // 有新版本：吊著晃一下就重新載入；新頁面一打開會接著從「吊著」開始，然後彈上去（換版本也是同一段動畫）
  const updateNow = () => {
    // 真的要換版本了才把牌子收起來：慢慢縮掉（不是一下子不見，頁面才不會跳）
    const bar = $("updateBar");
    if (!bar.hidden) {
      bar.classList.add("ub-out");
      setTimeout(() => ((bar.hidden = true), bar.classList.remove("ub-out", "ub-pull")), 320);
    }
    // 繩子從牌子的位置慢慢移回中間、搖晃停下來 → 換版本前最後一格 = 新頁面打開的第一格
    const t0 = performance.now(),
      m0 = m;
    calm = t0 + 150;
    ubLive = true;
    const back = (now) => {
      lowK = 1 - Math.min(1, (now - t0) / 280); // 跟牌子縮掉同一段時間
      const t = Math.min(1, Math.max(0, (now - t0 - 120) / 480));
      m = m0 * (1 - t * t * (3 - 2 * t));
      if (t < 1) requestAnimationFrame(back);
    };
    if (m0) requestAnimationFrame(back);
    // 頁面內容先淡掉（新頁面等資料好了才淡回來，中間不會看到讀取中的灰色格子）
    setTimeout(() => wrap.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" }), 640);
    try {
      sessionStorage.setItem("love-base-upd", "1");
    } catch (e) {}
    setTimeout(() => {
      try {
        sessionStorage.setItem("love-base-ptr", el.outerHTML); // 新頁面一打開就先畫這一格
      } catch (e) {}
      window.__noReload ? (window.__reloaded = 1) : location.reload();
    }, 900);
  };
  const run = () => {
    if (busy) return;
    haptic(25);
    ubPull(true);
    startHold();
    if (window.__updReady && !busyOps && !hasActiveUpload()) return updateNow();
    // 真的去更新；最少給 0.7 秒（太快會像閃一下），雲端回話了才收尾
    const minWait = new Promise((r) => setTimeout(r, navigator.onLine ? 700 : 0)); // 沒網路就不用假裝在等
    try {
      swReg && swReg.update(); // 有新版本的話會跳出新版的牌子
    } catch (e) {}
    Promise.all([syncNow(), minWait]).then(([ok]) => {
      if (window.__updReady && !busyOps && !hasActiveUpload()) return updateNow(); // 等的時候剛好抓到新版本：直接換
      if (!ok) {
        // 沒網路：難過臉，慢慢縮回去
        cancelAnimationFrame(raf);
        loading = false;
        el.classList.remove("loading");
        force = "sad";
        draw();
        toast("沒有網路，等等再拉一次");
        return setTimeout(() => spring(0, () => finish(-1)), 450);
      }
      flyAway(() => {
        renderVer++;
        renderAll();
        prerenderIdle(); // 其他分頁也趁空檔先畫好，切過去才不會卡
        toast("都是最新的了");
      });
    });
  };
  window.__ptrRun = run;
  // 小人吊在牌子繩子上時頁面一捲動就重畫一次（繩子跟著牌子，不會慢一格）
  addEventListener("scroll", () => ub && m > 0 && !busy && draw(), { passive: true });
  // 剛換好新版本：一打開就是「吊著」的樣子，接著彈上去
  try {
    if (sessionStorage.getItem("love-base-upd")) {
      sessionStorage.removeItem("love-base-upd");
      sessionStorage.removeItem("love-base-ptr");
      d = HOLD;
      startHold();
      // 開頁前已經先把頁面往下移、內容先藏起來了（index.html），現在交給動畫接手；內容等資料好了才淡進來
      wrap.style.opacity = "0";
      R.classList.remove("ptr-resume");
      let shown = false;
      const show = () => {
        if (shown) return;
        shown = true;
        wrap.style.opacity = "";
        wrap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
      };
      setTimeout(show, 7000); // 保險：怎樣都會出現
      // 等資料真的載好（畫面不再是讀取中的樣子）再彈上去：換版本前後是同一段動畫，中間不會重來一次
      const t0 = Date.now();
      const wait = () =>
        (typeof dataReady !== "undefined" && dataReady) || Date.now() - t0 > 6000
          ? setTimeout(
              () => (
                show(),
                flyAway(() => whatsNew().then((t) => (t ? showUpdatedBar(t) : toast("更新好了，現在是新版"))))
              ),
              200,
            )
          : setTimeout(wait, 120);
      wait();
    }
  } catch (e) {}
  const can = (t) =>
    (isStandalone() || window.__ptrForce) &&
    !busy &&
    scrollY <= 0 &&
    !t.closest(
      "input,textarea,select,.react-pick,#hearts,.chart,.ph-stage,.swipe,.pop-wrap,.lightbox,.recap,.tabbar",
    ) &&
    !R.classList.contains("lb-lock") &&
    !R.classList.contains("pop-lock") &&
    !R.classList.contains("boot-in") &&
    $("lightbox").hidden &&
    $("gate").hidden;
  document.addEventListener(
    "touchstart",
    (ev) => {
      sy = ev.touches.length === 1 && can(ev.target) ? ev.touches[0].clientY : null;
      W = innerWidth;
      sx = sy == null ? 0 : ev.touches[0].clientX;
      if (sy != null && !busy) scroll0 = scrollY;
      if (sy != null) (cancelAnimationFrame(raf), (raf = 0));
    },
    { passive: true },
  );
  document.addEventListener(
    "touchmove",
    (ev) => {
      if (sy == null) return;
      const t = ev.touches[0],
        dy = t.clientY - sy,
        dx = t.clientX - sx;
      if (dy <= 0 || scrollY > 0) {
        (cancelAnimationFrame(raf), (raf = 0));
        if (d > 0) spring(0, () => ubPull(false));
        else (wrap.classList.remove("ptr-go"), ubPull(false));
        sy = null;
        return;
      }
      // 越拉越緊：手指拉越遠，繩子長得越慢；一個畫面只畫一次（觸控事件比畫面更新還密）
      d = MAX * (1 - Math.exp(-dy / 170));
      wrap.classList.add("ptr-go");
      fillPals();
      ubPull(true); // 新版的牌子：繩子先收起來，畫面上只留兩個小人的兩條繩子
      sway = Math.max(-40, Math.min(40, dx * 0.35));
      if (!raf) raf = requestAnimationFrame(() => ((raf = 0), draw()));
    },
    { passive: true },
  );
  const end = () => {
    if (sy == null) return;
    sy = null;
    (cancelAnimationFrame(raf), (raf = 0));
    if (d < 0.5) return wrap.classList.remove("ptr-go");
    if (d >= FULL) return run();
    spring(0, () => ubPull(false));
  };
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener("touchcancel", end, { passive: true });
}
// ===== 對方在線上 =====
// 開著基地時每分鐘存一次「我在」（x~presence~名字：at、away）；切到背景存 away。
// 對方的「我在」在 95 秒內、而且不是 away，今天頁最上面的卡片右上角就冒出「夏夏也在」，她的小角色揮手。
const PRES_BEAT = 60000,
  PRES_FRESH = 95000;
let presLast = 0;
function presenceBeat(away) {
  if (!db || !dataReady) return;
  const me = myName();
  if (!NAMES.includes(me)) return;
  presLast = Date.now();
  xRef("presence", me)
    .set({ by: me, at: nowIso(), away: !!away })
    .catch(() => {});
}
function partnerOnline() {
  const other = NAMES.find((n) => n !== myName()),
    x = store.presence.find((p) => p.id === other);
  return !!x && !x.away && Date.now() - Date.parse(x.at || 0) < PRES_FRESH;
}
function renderPresence() {
  const chip = $("onlineChip");
  if (!chip) return;
  const other = NAMES.find((n) => n !== myName()),
    on = !!db && dataReady && partnerOnline();
  if (on && !chip.hidden && !chip.classList.contains("bye")) return;
  if (on) {
    chip.classList.remove("bye");
    if (chip.dataset.who !== other) {
      chip.dataset.who = other;
      chip.innerHTML = `${face(other, { mood: "happy" })}<span><i class="on-dot"></i>${esc(other)}也在</span>`; // esc-ok: 自己畫的角色，名字有 esc
    }
    chip.setAttribute("aria-label", `${other}現在也開著基地`);
    chip.hidden = false;
    // 每次冒出來時揮手幾下（只揮一次，不一直動）
    chip.classList.remove("wave");
    void chip.offsetWidth;
    chip.classList.add("wave");
  } else if (!chip.hidden && !chip.classList.contains("bye")) {
    chip.classList.add("bye");
    setTimeout(() => {
      if (chip.classList.contains("bye")) {
        chip.hidden = true;
        chip.classList.remove("bye");
      }
    }, 320);
  }
}
function presenceStart() {
  if (presenceStart.on) return;
  presenceStart.on = true;
  presenceBeat(document.hidden);
  renderPresence();
  setInterval(() => {
    if (!document.hidden && Date.now() - presLast >= PRES_BEAT - 1000) presenceBeat(false);
    renderPresence(); // 對方很久沒更新就算離開了（就算沒有新資料進來）
  }, 20000);
  document.addEventListener("visibilitychange", () => {
    presenceBeat(document.hidden);
    renderPresence();
  });
  addEventListener("pagehide", () => presenceBeat(true));
}
function bootPals() {
  safeRun(bindPull);
  // 背景跟著時間換顏色：每 10 分鐘看一次現在是早上、白天、傍晚還是晚上
  const tod = () => {
    const hh = new Date().getHours();
    document.documentElement.dataset.tod =
      hh >= 5 && hh < 10 ? "morning" : hh < 16 ? "day" : hh < 19 ? "dusk" : "night";
  };
  // 每 10 分鐘：背景換顏色，今天要做的事也照時間重排一次（開著網站跨過晚上 6 點也會換）
  setInterval(() => {
    tod();
    if (dataReady) safeRun(renderTodo);
  }, 600000);
  const ob = $("offlineBar");
  if (ob)
    ob.innerHTML =
      `<span class="ob-pals">${face(NAMES[0], { mood: "sleepy" })}${face(NAMES[1], { mood: "sleepy" })}</span>` +
      "<span>網路休息中，資料先存在手機</span>";
  if (document.querySelector(".pal-peek")) return;
  const pk = document.createElement("div");
  pk.className = "pal-peek";
  pk.setAttribute("aria-hidden", "true");
  pk.innerHTML =
    face(NAMES[0], { mood: "happy", deco: avDeco(NAMES[0]) }) +
    face(NAMES[1], { mood: "happy", deco: avDeco(NAMES[1]) });
  document.body.append(pk);
  let tm = 0,
    shown = false;
  const check = () => {
    const doc = document.documentElement,
      gap = doc.scrollHeight - (scrollY + innerHeight),
      long = doc.scrollHeight > innerHeight * 1.15,
      busy = doc.classList.contains("lb-lock") || doc.classList.contains("pop-lock");
    // 滑到最底探頭一次（2.6 秒後自己縮回去）；要往上捲離開底部一段才會再探頭
    if (!shown && long && gap <= 6 && scrollY > 60 && !busy) {
      shown = true;
      pk.classList.add("on");
      clearTimeout(tm);
      tm = setTimeout(() => pk.classList.remove("on"), 2600);
    } else if (shown && gap > 160) {
      shown = false;
      clearTimeout(tm);
      pk.classList.remove("on");
    }
  };
  addEventListener("scroll", () => requestAnimationFrame(check), { passive: true });
}
// 開場：兩個小頭像換成小角色（有節日裝扮）。app.js 跑完、開場開始播之前先換一次
function splashFaces(love) {
  const sp = $("splash");
  if (!sp) return;
  [".sn1", ".sn2"].forEach((sel, i) => {
    const el = sp.querySelector(sel),
      n = NAMES[i];
    if (!el) return;
    const old = el.querySelector("svg, .av");
    if (old) old.remove();
    el.insertAdjacentHTML("afterbegin", face(n, { mood: love === n ? "love" : "normal", deco: avDeco(n) }));
  });
}
// 開場的小劇場（資料到了、卡片飛走前演一段）：對方在想你→對方變愛心眼、跑過來蹭一下；昨天兩個人都完成→一起跳、冒愛心；
// 三天以上兩個人都沒寫日記→先背對背再轉回來碰頭。有演就回傳 true（卡片多停一下）
function splashAct(sp) {
  const me = myName(),
    other = NAMES.find((x) => x !== me),
    miss = NAMES.includes(me) && store.hugs.some((h) => h.by === other && !h.backAt),
    tk = key(today()),
    both = activeDays().has(key(addDays(today(), -1))),
    apart = entries.length > 0 && !entries.some((e) => e.date && e.date >= key(addDays(today(), -3)) && e.date <= tk),
    play = miss ? "miss" : both ? "both" : apart ? "apart" : "";
  if (!play || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (miss) splashFaces(other);
  const names = sp.querySelector(".splash-names");
  if (names && play !== "apart" && !names.querySelector(".sn-h"))
    names.insertAdjacentHTML("beforeend", `<i class="sn-h">${ico("heart")}</i>`);
  sp.classList.add("st-" + play);
  if (miss) sp.classList.add(other === NAMES[0] ? "st-from1" : "st-from2");
  return true;
}

let who = "all";
function byChip(n) {
  if (!n) return '<span class="by">未署名</span>';
  const me = n === myName();
  const who = n === NAMES[0] ? " ice" : n === NAMES[1] ? " leaf" : "";
  return `<span class="by ${me ? "me" : "them"}${who}">${avatar(n)}${esc(n)}${me ? "（我）" : ""}</span>`;
}
function diaryDl(e) {
  return [
    ["心情", e.mood],
    ["吃了", e.food],
    ["最好笑", e.funny],
    ["想對你說", e.say],
  ]
    .filter((r) => r[1])
    .map((r) => `<dt>${r[0]}</dt><dd>${escLink(r[1])}</dd>`)
    .join("");
}
function diaryQuote(e) {
  return e.s1 || e.s2
    ? `<blockquote>今天雖然${esc(e.s1 || "＿＿")}，但因為有你${esc(e.s2 || "＿＿")}。</blockquote>`
    : "";
}
/* ===== 日記卡片、列表與表單 ===== */
let justIn = null; // 剛寫好的日記 { id, popped }：畫出來時彈一下
let diaryPending = [];
function diaryCard(e, where, n) {
  const me = myName(),
    cls =
      (e.by ? (e.by === me ? "me" : "them") : "") +
      (e.by === NAMES[0] ? " by-ice" : e.by === NAMES[1] ? " by-leaf" : "") +
      (justIn && !justIn.popped && justIn.id === e.id && where === "today" ? " just-in" : ""),
    star = e.happy ? `${ico("star")}${esc(e.happy)}/10` : "";
  // 編輯、刪除收在右上角的「⋯」裡（跟約會卡一樣），按了才在標題下面展開
  const faved = isFav("d", e.id),
    favBtn = `<button type="button" class="fav-btn${faved ? " on" : ""}" data-fav="d" data-favid="${esc(e.id)}" aria-pressed="${faved}" aria-label="${faved ? "取消珍藏這篇日記" : "珍藏這篇日記"}">${ico("star")}</button>`,
    more = `<button type="button" class="dc-more" data-emore aria-label="更多" aria-expanded="false"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M19 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/></svg></button>`,
    menu =
      `<div class="dc-menu entry-menu" hidden>${!e.by || e.by === me ? `<button class="btn ghost edit" type="button" data-id="${esc(e.id)}">${ico("pencil")}編輯</button>` : ""}` +
      `<button class="btn ghost del" type="button" data-id="${esc(e.id)}">刪除</button></div>`;
  const head = n
    ? `<header><b>我們的第 ${n} 篇日記</b><span class="eh-r">${esc(shortDate(e.date))}${star ? " · " + star : ""}${favBtn}${more}</span></header><div>${byChip(e.by)}</div>`
    : `<header><div>${byChip(e.by)}</div><span class="eh-r">${star}${favBtn}${more}</span></header>`;
  const cloud =
    e.by === me && diaryPending.includes(e.id)
      ? `<div class="dc-pending">${ico("cloud")}還沒上傳，有網路就會自動傳上去（${esc(nameOf(NAMES.find((x) => x !== me) || "對方"))}還看不到）</div>`
      : "";
  return `<article class="entry ${cls}">${head}${cloud}${menu}<dl>${diaryDl(e)}</dl>${diaryQuote(e)}${entryExtras(e, where)}</article>`;
}

let monthOpen = {}; // 月份 -> 使用者手動開合的狀態
const SEARCH_PAGE = 30;
let lastQ = "",
  searchShown = SEARCH_PAGE;
function renderEntries() {
  const box = $("entries");
  if (!entries.length) {
    box.innerHTML = '<div class="empty">還沒有日記。寫下第一篇，就是「我們的第 1 篇日記」。</div>';
    return;
  }
  const sorted = [...entries].sort((a, b) => (a.date + a.at).localeCompare(b.date + b.at));
  const num = new Map(sorted.map((e, i) => [e.id, i + 1]));
  const me = myName();
  const q = $("dSearch").value.trim().toLowerCase();
  const meta = entryMetaMap();
  const hit = (e) => {
    if (!q) return true;
    const rs = meta.repliesByEntry.get(e.id) || [],
      own = meta.photosByEntry.get(e.id) || [],
      daily = meta.firstEntryIds.has(e.id) ? meta.dailyPhotosByKey.get(e.date + "_" + e.by) || [] : [];
    return [
      e.date,
      e.mood,
      e.food,
      e.funny,
      e.say,
      e.s1,
      e.s2,
      e.by,
      ...rs.filter((r) => r.kind === "text").map((r) => r.text),
      ...own.map((p) => p.cap),
      ...daily.map((p) => p.cap),
    ].some((v) =>
      String(v || "")
        .toLowerCase()
        .includes(q),
    );
  };
  const shown = sorted
    .slice()
    .reverse()
    .filter(
      (e) => (who === "all" || (who === "fav" ? isFav("d", e.id) : who === "me" ? e.by === me : e.by !== me)) && hit(e),
    );
  $("dSearchN").textContent = q && shown.length ? `找到 ${shown.length} 篇` : ""; // 0 篇時下面已經有「找不到」的卡片
  if (!shown.length) {
    box.innerHTML = `<div class="empty">${q ? `找不到「${esc(q)}」的日記。` : who === "fav" ? "還沒有珍藏的日記，點日記右上角的星星就能珍藏。" : who === "me" ? "你還沒寫過日記。" : "對方還沒寫過日記。"}</div>`;
    return;
  }
  const groups = new Map();
  shown.forEach((e) => {
    const m = String(e.date).slice(0, 7);
    if (!groups.has(m)) groups.set(m, []);
    groups.get(m).push(e);
  });
  const cur = key(today()).slice(0, 7),
    first = groups.has(cur) ? cur : [...groups.keys()][0];
  // 日記多了以後不能一次全部畫出來：只畫打開的月份，搜尋結果先畫前 SEARCH_PAGE 篇
  if (q !== lastQ) {
    lastQ = q;
    searchShown = SEARCH_PAGE;
  }
  let budget = q ? searchShown : Infinity;
  const isOpen = (m) => (q ? budget > 0 : (monthOpen[m] ?? m === first));
  box.innerHTML =
    [...groups]
      .map(([m, list]) => {
        const [y, mo] = m.split("-").map(Number),
          open = isOpen(m);
        let body = "";
        if (open) {
          const part = list.slice(0, budget);
          budget -= part.length;
          body = part.map((e) => diaryCard(e, "list", num.get(e.id))).join("");
        }
        return (
          `<details class="month" data-m="${esc(m)}" ${open ? "open" : ""}><summary>${y} 年 ${mo} 月<span>${list.length}` +
          ` 篇</span></summary><div class="month-body">${body}</div></details>`
        );
      })
      .join("") +
    (q && shown.length > searchShown
      ? `<button class="btn ghost" type="button" id="dSearchMore">再顯示 ${Math.min(SEARCH_PAGE, shown.length - searchShown)}` +
        ` 篇（還有 ${shown.length - searchShown} 篇）</button>`
      : "");
  if (q && shown.length > searchShown)
    $("dSearchMore").onclick = () => {
      searchShown += SEARCH_PAGE;
      renderEntries();
    };
  // 點開月份時才畫那個月的日記和載入照片
  box.querySelectorAll(".month summary").forEach(
    (s) =>
      (s.onclick = () => {
        const d = s.parentNode,
          m = d.dataset.m,
          opening = !d.open;
        monthOpen[m] = opening;
        if (opening && !q) {
          loadCalPhotos(m);
          if (!d.querySelector(".month-body").children.length) setTimeout(renderEntries, 0);
        }
      }),
  );
  box.querySelectorAll("details.month[open]").forEach((d) => loadCalPhotos(d.dataset.m));
  if (q) markHits(box, q, ".entry dd, .entry blockquote, .entry .reply-t, .entry .ph-cap");
  bindEntryActs(box, "list");
}
async function delEntry(id) {
  const item = entries.find((e) => e.id === id);
  if (!item) return;
  if (editId === id) endEdit();
  const mark = trashMark();
  entries = entries.filter((e) => e.id !== id);
  trash.diary.push({ ...item, trashed: mark });
  renderAll();
  try {
    db ? await commit(db.collection("diary").doc(id).update({ trashed: mark })) : saveLocal();
    trashedToast("diary", id);
  } catch (e) {
    if (!entries.some((x) => x.id === id)) entries.push(item);
    trash.diary = trash.diary.filter((x) => x.id !== id);
    renderAll();
    toast("刪除失敗");
  }
}

let happy = 0,
  editId = null;
// 今天的心情：下面一排可以直接點的心情，點了填進去（點兩個會用「、」接起來，再點一次拿掉），之後還能自己補字
const MOODS = ["開心", "超幸福", "想你", "累累的", "平靜", "興奮", "有點煩", "難過"];
$("moodChips").innerHTML = MOODS.map(
  (m) => `<button type="button" class="chip" data-mood="${m}" aria-pressed="false">${m}</button>`,
).join(""); // esc-ok: 固定的字
const moodParts = () =>
  $("dMood")
    .value.split(/[、,，\s]+/)
    .map((x) => x.trim())
    .filter(Boolean);
function syncMoodChips() {
  const on = new Set(moodParts());
  $("moodChips")
    .querySelectorAll("[data-mood]")
    .forEach((b) => b.setAttribute("aria-pressed", String(on.has(b.dataset.mood))));
}
$("moodChips").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-mood]");
  if (!b) return;
  const m = b.dataset.mood,
    parts = moodParts(),
    next = parts.includes(m) ? parts.filter((x) => x !== m) : parts.concat(m);
  $("dMood").value = next.join("、").slice(0, 60);
  $("dMood").dispatchEvent(new Event("input", { bubbles: true })); // 讓草稿照常存
  haptic(10);
});
$("dMood").addEventListener("input", syncMoodChips);
const FIELDS = { dMood: "mood", dFood: "food", dFunny: "funny", dSay: "say", dS1: "s1", dS2: "s2" };
function clearPromptHint() {
  if (!$("dPromptHint")) return;
  $("dPromptHint").textContent = "";
  $("dPromptHint").hidden = true;
}
// 「多寫一點」（日期、吃了什麼）平常收起來；編輯舊日記、日期不是今天或已經填了吃了什麼時自動展開
function syncDiaryMore() {
  $("dMore").open = !!($("dFood").value.trim() || ($("dDate").value && $("dDate").value !== key(today())));
}
function resetDiaryFields() {
  for (const el of Object.keys(FIELDS)) $(el).value = "";
  syncMoodChips();
  $("dFunny").closest("label").hidden = true;
  $("dS1").closest(".summary").hidden = true;
  $("dDate").value = key(today());
  happy = 0;
  clearPromptHint();
  renderHearts();
  growAll();
  syncDiaryMore();
}
function startEdit(id) {
  const e = entries.find((x) => x.id === id);
  if (!e) return;
  editId = id;
  clearPromptHint();
  renderDiaryToday();
  $("dDate").value = e.date || key(today());
  for (const [el, f] of Object.entries(FIELDS)) $(el).value = e[f] || "";
  syncMoodChips();
  $("dFunny").closest("label").hidden = !e.funny;
  $("dS1").closest(".summary").hidden = !(e.s1 || e.s2);
  happy = Number(e.happy) || 0;
  renderHearts();
  growAll();
  syncDiaryMore();
  $("editBar").hidden = false;
  $("editText").innerHTML = `${ico("pencil")}正在編輯 ${esc(e.date ? mdw(e.date) : "")} 的日記`;
  delete $("editCancel").dataset.confirm;
  $("editCancel").textContent = "取消編輯";
  $("diaryForm").classList.add("editing");
  $("dSave").textContent = "儲存修改";
  $("dMsg").textContent = "";
  $("dDraftClear").hidden = true;
  openFor("diaryForm");
  growAll();
}
function editDirty() {
  const e = entries.find((x) => x.id === editId);
  if (!e) return false;
  if ($("dDate").value !== (e.date || "")) return true;
  if ((happy || 0) !== (Number(e.happy) || 0)) return true;
  return Object.entries(FIELDS).some(([el, f]) => $(el).value.trim() !== String(e[f] || "").trim());
}
function endEdit() {
  editId = null;
  delete $("editCancel").dataset.confirm;
  $("editCancel").textContent = "取消編輯";
  $("editBar").hidden = true;
  $("diaryForm").classList.remove("editing");
  $("dSave").textContent = "寫進日記";
  resetDiaryFields();
  restoreDraft();
  renderDiaryToday();
}
$("editCancel").onclick = () => {
  if (editId && editDirty() && !confirmTap($("editCancel"), "確定放棄修改？再按一次", "取消編輯")) return;
  endEdit();
};
let heartDragged = false,
  heartStart = null,
  heartStartVal = 0;
(function buildHearts() {
  $("hearts").innerHTML = [...Array(10)]
    .map(
      (_, i) => `<button type="button" role="radio" aria-label="${i + 1} 分" data-v="${i + 1}">${ico("star")}</button>`,
    )
    .join("");
  $("hearts").addEventListener("click", (ev) => {
    if (heartDragged) return;
    const b = ev.target.closest("button[data-v]");
    if (!b) return;
    ev.preventDefault();
    const v = +b.dataset.v;
    happy = happy === v ? 0 : v;
    sliderTick();
    renderHearts();
    saveDraft();
  });
  const pick = (x) => {
    const bs = $("hearts").querySelectorAll("button[data-v]"),
      l = bs[0].getBoundingClientRect().left,
      r = bs[9].getBoundingClientRect().right;
    return Math.max(1, Math.min(10, Math.ceil(((x - l) / (r - l)) * 10)));
  };
  $("hearts").addEventListener("pointerdown", (ev) => {
    heartStart = ev.clientX;
    heartStartVal = happy;
    heartDragged = false;
  });
  $("hearts").addEventListener("pointermove", (ev) => {
    if (heartStart === null) return;
    if (!heartDragged && Math.abs(ev.clientX - heartStart) < 8) return;
    heartDragged = true;
    const v = pick(ev.clientX);
    if (v !== happy) {
      happy = v;
      sliderTick();
      renderHearts();
    }
  });
  const endDrag = () => {
    if (heartDragged) {
      sliderDragEndTick(happy !== heartStartVal);
      saveDraft();
    }
    heartStart = null;
    setTimeout(() => (heartDragged = false), 60);
  };
  $("hearts").addEventListener("pointerup", endDrag);
  $("hearts").addEventListener("pointercancel", endDrag);
})();
function renderHearts() {
  $("hearts")
    .querySelectorAll("button[data-v]")
    .forEach((b) => {
      const v = +b.dataset.v;
      b.classList.toggle("on", v <= happy);
      b.setAttribute("aria-checked", v === happy);
    });
  // 分數大大的放在標題右邊；還沒打分數時顯示淡淡的「— / 10」
  $("score").innerHTML = `<b class="num">${happy || "—"}</b> / 10`;
  $("score").classList.toggle("none", !happy);
}
// 填寫時框框自動變高
function grow(t) {
  if (!t.value) {
    if (t.style.height) t.style.height = "";
    return;
  }
  t.style.height = "auto";
  if (t.scrollHeight > 0) t.style.height = t.scrollHeight + 2 + "px";
  else t.style.height = "";
}
function growAll() {
  document.querySelectorAll("textarea").forEach(grow);
}
document.addEventListener("input", (ev) => {
  if (ev.target.tagName === "TEXTAREA") grow(ev.target);
});
// 單行欄位按 Enter 不要送出（中文選字的 Enter 也不會）
$("diaryForm").addEventListener("keydown", (ev) => {
  if (ev.key === "Enter" && ev.target.tagName === "INPUT" && !ev.isComposing && ev.keyCode !== 229) ev.preventDefault();
});
const DIARY_PROMPTS = [
  "今天哪個瞬間突然很想對方？",
  "今天最想誇獎對方的一件事是什麼？",
  "下次見面最想一起去哪裡或吃什麼？",
  "今天有沒有遇到什麼好笑或特別的小事？",
  "如果給今天一個小標題，會叫什麼？",
  "最近對方做的哪件小事讓你覺得被照顧到？",
  "今天最開心的一刻是什麼時候？",
  "現在最想對對方撒嬌說的一句話是？",
  "今天有沒有看到什麼東西突然想到對方？",
  "這週最期待跟對方一起做的事是什麼？",
];
let promptIdx = -1;
$("dPromptBtn").onclick = () => {
  promptIdx = (promptIdx + 1) % DIARY_PROMPTS.length;
  const tip = DIARY_PROMPTS[promptIdx];
  $("dSay").placeholder = tip;
  if ($("dPromptHint")) {
    $("dPromptHint").innerHTML = ico("bulb") + esc(tip);
    $("dPromptHint").hidden = false;
  }
  $("dSay").focus();
};

// ===== 用說的寫日記 =====
// 「今天想記下的事」旁邊的麥克風：講的話即時打進輸入框（插在游標的地方，原本打的字不會被蓋掉）；
// 再按一次或停頓一下就停。手機不支援就不出現；不准用麥克風、或 iPhone 加到主畫面時不能用，就提示並把按鈕藏起來。
(() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition,
    btn = $("dMic"),
    ta = $("dSay");
  if (!btn || !ta || !SR) return;
  btn.hidden = false;
  let rec = null,
    lastAt = -1; // 按麥克風時輸入框已經失去焦點：記住離開前游標在哪
  ta.addEventListener("blur", () => (lastAt = ta.selectionStart));
  ta.addEventListener("focus", () => (lastAt = -1));
  const off = () => {
    rec = null;
    btn.classList.remove("on");
    btn.setAttribute("aria-pressed", "false");
  };
  btn.onclick = () => {
    if (rec) return rec.stop();
    const v = ta.value,
      at = document.activeElement === ta ? ta.selectionStart : lastAt >= 0 && lastAt <= v.length ? lastAt : v.length,
      before = v.slice(0, at),
      after = v.slice(at);
    let said = "";
    rec = new SR();
    rec.lang = "zh-TW";
    rec.interimResults = true;
    rec.continuous = true;
    rec.onresult = (ev) => {
      let live = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) said += r[0].transcript;
        else live += r[0].transcript;
      }
      ta.value = (before + said + live + after).slice(0, ta.maxLength > 0 ? ta.maxLength : 1000);
      ta.dispatchEvent(new Event("input", { bubbles: true })); // 草稿照常自動存
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        toast("這支手機現在不能用說的（要允許使用麥克風）");
        btn.hidden = true;
      } else if (e.error !== "no-speech" && e.error !== "aborted") toast("聽不太清楚，再試一次");
    };
    rec.onend = off;
    try {
      rec.start();
      btn.classList.add("on");
      btn.setAttribute("aria-pressed", "true");
    } catch (e) {
      off();
    }
  };
})();
$("diaryForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  if ($("dSave").disabled) return;
  const e = {
    date: $("dDate").value,
    mood: $("dMood").value.trim(),
    food: $("dFood").value.trim(),
    funny: $("dFunny").value.trim(),
    say: $("dSay").value.trim(),
    happy: happy || null,
    s1: $("dS1").value.trim(),
    s2: $("dS2").value.trim(),
    at: nowIso(),
    by: myName(),
  };
  if (!e.mood && !e.food && !e.funny && !e.say && !e.s1 && !e.s2) {
    $("dMsg").textContent = "至少寫一格再存喔";
    // 跳到第一格、輕震一下，讓人知道要先寫
    haptic(30);
    const first = $("dMood");
    first.scrollIntoView({ block: "center", behavior: "smooth" });
    first.focus({ preventScroll: true });
    first.classList.remove("nudge");
    void first.offsetWidth;
    first.classList.add("nudge");
    return;
  }
  $("dSave").disabled = true;
  $("dMsg").textContent = "";
  if (editId) {
    const old = entries.find((x) => x.id === editId);
    if (!old) {
      $("dMsg").textContent = "這篇日記已經被刪除了";
      endEdit();
      $("dSave").disabled = false;
      return;
    }
    const upd = { ...e, at: old.at, by: old.by || myName(), edited: nowIso() };
    try {
      if (db) await commit(db.collection("diary").doc(editId).set(upd));
      else {
        Object.assign(old, upd);
        saveLocal();
      }
      Object.assign(old, upd);
      endEdit();
      renderAll();
      saveToast("修改好了 ✏️");
    } catch (err) {
      $("dMsg").textContent = "沒存到，請再試一次";
    }
    $("dSave").disabled = false;
    return;
  }
  // 先把日記放進畫面、清空表單，存檔在背景；內容另外備份一份，萬一沒存成功就整篇放回表單
  const id = db ? db.collection("diary").doc().id : "l" + Date.now();
  const backup = JSON.stringify(e);
  lsSet(SAVING_KEY, backup);
  entries.push({ id, ...e });
  if (!db) saveLocal();
  diaryFormOpen = false;
  clearDraft();
  $("dMsg").textContent = "";
  resetDiaryFields();
  renderAll();
  lastCommitSynced = navigator.onLine;
  // 寫完的回饋：新日記卡片彈一下、飄出愛心，提示對方寫了沒
  const partner = nameOf(NAMES.find((n) => n !== myName()) || "對方"),
    isToday = e.date === key(today()),
    both = entries.some((x) => x.date === e.date && x.by && x.by !== myName());
  // 新卡片畫出來時自己加 .just-in 彈一下並飄 💌（diaryCard／renderDiaryToday 處理），補寫以前的日子就從按鈕飄
  if (isToday) {
    justIn = { id, popped: false };
    setTimeout(() => {
      if (justIn && justIn.id === id) justIn = null;
    }, 1500);
  } else popFloat($("dSave"), "💌");
  // 12 月 1～24 號那天的第一篇：聖誕樹多掛一顆裝飾，提示多一句、樹的橫條閃一下
  const xm =
    /-12-(0[1-9]|1\d|2[0-4])$/.test(String(e.date)) &&
    today().getMonth() === 11 &&
    today().getDate() <= 25 &&
    entries.filter((x) => x.date === e.date && x.by === myName()).length === 1;
  if (xm && $("xmasCard")) {
    $("xmasCard").classList.add("flash");
    setTimeout(() => $("xmasCard").classList.remove("flash"), 2400);
  }
  saveToast(
    (!isToday ? "補寫好了 💌" : both ? "寫好了 💌 今天你們兩個都寫了" : `寫好了 💌 等${partner}也來寫`) +
      (xm ? "，聖誕樹多了一顆裝飾" : ""),
  );
  $("dSave").disabled = false;
  if (!db) {
    lsDel(SAVING_KEY);
    return;
  }
  const writeP = db.collection("diary").doc(id).set(e);
  const saving = commit(writeP);
  const preview = (e.mood || e.say || e.food || e.funny || "").slice(0, 24);
  notifyPartner(
    "💌 新日記",
    `${myName()}寫了一篇新日記${preview ? `：「${preview}」` : ""}`,
    e.date === key(today()) ? "#quests" : "#calendar:" + e.date,
    "diary-" + e.date,
  );
  let rolledBack = false;
  const rollback = () => {
    if (rolledBack) return;
    rolledBack = true;
    const i = entries.findIndex((x) => x.id === id);
    if (i >= 0) entries.splice(i, 1);
    if (!lsGet(DRAFT_KEY)) lsSet(DRAFT_KEY, backup);
    if (lsGet(SAVING_KEY) === backup) lsDel(SAVING_KEY);
    diaryFormOpen = true;
    restoreDraft();
    renderAll();
    $("dMsg").textContent = "沒存到，請確認網路後再按一次「寫進日記」";
    toast(NOSAVE);
  };
  writeP.then(
    () => {
      if (lsGet(SAVING_KEY) === backup) lsDel(SAVING_KEY);
    },
    () => rollback(),
  );
  try {
    const synced = await saving;
    if (!synced && navigator.onLine) toast(QUEUED_HINT, 4500);
  } catch (err) {
    rollback();
  }
});

// 抽題：每天輪流抽一題（寒冰、夏夏隔天輪），每個月的題庫在 questions.json
// 兩人共用同一題，每人一份答案，都答完才揭曉
let lastRound = null,
  MONTHLY = null;
const need = () => (db ? 2 : 1);
fetch("questions.json", { cache: "no-cache" })
  .then((r) => (r.ok ? r.json() : null))
  .then((j) => {
    if (j) {
      MONTHLY = j;
      renderVer++;
      renderOpen();
    }
  })
  .catch(() => {});
/* ===== 今日隨機抽題 ===== */
function monthBank() {
  const m = key(today()).slice(0, 7),
    b = MONTHLY && MONTHLY[m];
  return b && Array.isArray(b.q) && b.q.length
    ? { month: Number(m.slice(5)), theme: b.theme || "", q: b.q }
    : { month: Number(m.slice(5)), theme: "", q: QUESTIONS };
}
function allQuestions() {
  return [...monthBank().q, ...store.custom.filter((c) => c.kind === "q").map((c) => c.text)];
}
function roundDay(r) {
  return r.day || dayOf(r.at);
}
function curRound() {
  return store.rounds.reduce((a, b) => (!a || String(b.at) > String(a.at) ? b : a), null);
}
function todayRound() {
  const tk = key(today());
  return store.rounds
    .filter((r) => roundDay(r) === tk)
    .reduce((a, b) => (!a || String(b.at) > String(a.at) ? b : a), null);
}
function turnOf(k) {
  const [y, m, d] = k.split("-").map(Number);
  return NAMES[Math.floor(Date.UTC(y, m - 1, d) / 864e5) % 2];
}
function myTurn() {
  return !db || myName() === turnOf(key(today()));
}
// 畫面上顯示的題目：今天的題目；今天還沒抽的話，顯示還沒揭曉（或今天剛補答揭曉）的舊題目
function shownRound() {
  const t = todayRound();
  if (t) return t;
  const r = curRound();
  if (!r) return null;
  const ans = pairOf(r.id);
  return ans.length < need() || ans.some((a) => dayOf(a.at) === key(today())) ? r : null;
}
let _pairsMap = null;
function pairOf(id) {
  if (!_pairsMap) {
    _pairsMap = new Map();
    const byRound = new Map();
    store.answers.forEach((a) => {
      if (!byRound.has(a.round)) byRound.set(a.round, []);
      byRound.get(a.round).push(a);
    });
    const me = myName();
    for (const [rid, list] of byRound) {
      const seen = new Map();
      list.sort(byAt).forEach((a) => {
        if (!seen.has(a.by)) seen.set(a.by, a);
      });
      _pairsMap.set(
        rid,
        [...seen.values()].sort((a, b) => (b.by === me) - (a.by === me)),
      );
    }
  }
  return _pairsMap.get(id) || [];
}
function renderDraw() {
  const tk = key(today()),
    bank = monthBank(),
    extra = store.custom.filter((c) => c.kind === "q").length;
  const turn = turnOf(tk),
    tomorrow = new Date(today());
  tomorrow.setDate(tomorrow.getDate() + 1);
  const next = turnOf(key(tomorrow));
  $("drawHint").textContent =
    `${bank.month} 月${bank.theme ? "主題「" + bank.theme + "」" : "題庫"} · 共 ${bank.q.length} 題${extra ? `（另有自訂 ${extra} 題）` : ""}`;
  renderLog();
  const t = todayRound(),
    r = shownRound(),
    b = $("drawBtn"),
    c = $("qCard");
  // 抽題按鈕：今天輪到的人才看得到；已經有人答了就不能換題
  if (!t) {
    b.hidden = !myTurn();
    b.innerHTML = ico("dice") + "抽今天的題目";
  } else {
    b.hidden = !myTurn() || pairOf(t.id).length > 0;
    b.innerHTML = ico("refresh") + "換一題";
  }
  // 已經抽好題目時，「換一題」改成低調的按鈕，主角是上面的「送出答案」
  b.classList.toggle("ghost", !!t);
  b.classList.toggle("dark", !t);
  const turnLine = db
    ? t
      ? next === myName()
        ? "明天輪到你抽"
        : `明天輪到 ${next} 抽`
      : myTurn()
        ? "今天輪到你抽題"
        : `今天輪到 ${turn} 抽題`
    : "";
  if (!r) {
    c.innerHTML = !db
      ? "按下面的按鈕抽今天的題目"
      : myTurn()
        ? `${ico("dice")}今天輪到你抽題`
        : `${ico("dice")}今天輪到 ${esc(turn)} 抽題`;
    $("ansForm").hidden = true;
    $("reveal").hidden = true;
    $("drawWho").hidden = true;
    // 輪到對方時卡片上已經寫了「今天輪到 誰 抽題」，下面就不再重複一次
    $("ansHint").textContent = db ? "" : turnLine; // 卡片上已經寫了今天輪到誰
    lastRound = null;
    return;
  }
  c.textContent = r.q;
  if (lastRound && r.id !== lastRound) {
    ansEditing = false;
    $("ansText").value = "";
    grow($("ansText"));
    c.classList.remove("flip");
    void c.offsetWidth;
    c.classList.add("flip");
  }
  lastRound = r.id;
  const d = new Date(r.at),
    ans = pairOf(r.id),
    mine = ans.find((a) => a.by === myName()),
    over = ans.length >= need(),
    shownAns = over ? ans : mine ? [mine] : [];
  $("drawWho").hidden = false;
  $("drawWho").innerHTML =
    (r === t ? "" : over ? ico("check") + "今天剛揭曉的題目 · " : ico("pin") + "還沒揭曉的題目 · ") +
    `${ico("dice")}${r.by ? esc(nameOf(r.by)) : "有人"} 在 ${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())} 抽的`;
  if (over) ansEditing = false;
  $("ansForm").hidden = !!mine && (!ansEditing || over);
  if (!mine && !ansEditing && document.activeElement !== $("ansText") && !$("ansText").value) {
    const ad = lsJson(ANS_DRAFT_KEY);
    if (ad && ad.round === r.id && ad.text) {
      $("ansText").value = ad.text;
      grow($("ansText"));
    }
  }
  $("ansSave").textContent = mine ? "儲存修改" : "送出答案";
  $("reveal").hidden = !shownAns.length;
  if (shownAns.length) {
    $("reveal").innerHTML = shownAns
      .map(
        (a) =>
          `<div class="rev-row${a.by === NAMES[0] ? " rev-ice" : a.by === NAMES[1] ? " rev-leaf" : ""}"><span><b>${esc(nameOf(a.by))}</b>${esc(a.text)}</span>` +
          `${a.by === myName() && !over ? `<button type="button" class="btn ghost small ans-edit" id="ansEditBtn">${ansEditing ? ico("x") + "取消修改" : ico("pencil") + "修改答案"}</button>` : ""}</div>`,
      )
      .join("");
    if (mine && !over)
      $("ansEditBtn").onclick = () => {
        ansEditing = !ansEditing;
        renderDraw();
        if (ansEditing) {
          $("ansText").value = mine.text;
          grow($("ansText"));
          $("ansText").focus();
        } else {
          $("ansText").value = "";
          grow($("ansText"));
        }
      };
  }
  const st = over
    ? `過關！+${DRAW_XP} XP · 答案收進過關紀錄了`
    : mine
      ? `你答好了，等對方回答就會揭曉（+${DRAW_XP} XP）`
      : ans.length
        ? `對方答好了，換你（+${DRAW_XP} XP）`
        : "";
  $("ansHint").textContent = [st, turnLine].filter(Boolean).join(" · ");
}
const LOG_PAGE = 24;
let lastLogQ = "",
  logShown = LOG_PAGE;
function renderLog() {
  const all = store.rounds
    .filter((r) => pairOf(r.id).length >= need())
    .sort(byAt)
    .reverse();
  $("logN").textContent = `${all.length} 題`;
  const q = $("lSearch").value.trim().toLowerCase();
  if (q !== lastLogQ) {
    lastLogQ = q;
    logShown = LOG_PAGE;
  }
  const hit = (r) =>
    !q ||
    [r.q, roundDay(r), ...pairOf(r.id).flatMap((a) => [a.text, a.by])].some((v) =>
      String(v || "")
        .toLowerCase()
        .includes(q),
    );
  const list = all.filter(hit);
  $("lSearch").parentNode.hidden = !all.length;
  $("lSearchN").textContent = q && list.length ? `找到 ${list.length} 題` : "";
  if (q && !list.length) {
    $("logList").innerHTML = `<div class="empty">找不到「${esc(q)}」的過關紀錄。</div>`;
    return;
  }
  const part = list.slice(0, logShown);
  $("logList").innerHTML = list.length
    ? part
        .map(
          (r) =>
            `<article class="entry"><header><b>${esc(r.q)}</b><span>${esc(shortDate(roundDay(r)))}</span></header>` +
            `<dl>${pairOf(r.id)
              .map((a) => `<dt>${esc(nameOf(a.by))}</dt><dd>${esc(a.text)}${ansReacts(a)}</dd>`)
              .join("")}</dl></article>`,
        )
        .join("") +
      (list.length > logShown
        ? `<button class="btn ghost" type="button" id="logMore">看更早的紀錄（還有 ${list.length - logShown} 題）</button>`
        : "")
    : '<div class="empty">還沒有過關的題目。</div>';
  if (q) markHits($("logList"), q, ".entry header b, .entry dd");
  if (list.length > logShown)
    $("logMore").onclick = () => {
      logShown += LOG_PAGE;
      renderLog();
    };
}
// 17：過關紀錄每個回答下面可以按表情（存成回應，entry＝回答的 id）；只顯示按過的，＋ 打開表情選單
function ansReacts(a) {
  if (!db || !a.id) return "";
  const me = myName(),
    emos = store.replies.filter((r) => r.entry === a.id && r.kind === "emo"),
    ems = [...new Set(emos.map((r) => reN(r.text)))],
    btn = (em) => {
      const who = [...new Set(emos.filter((r) => reN(r.text) === em).map((r) => r.by))],
        mine = who.includes(me);
      return (
        `<button type="button" class="react-btn has${mine ? " on" : ""}" data-react="${esc(a.id)}" data-em="${em}"${reactStyle(em)} ` +
        `aria-pressed="${mine}" aria-label="${reactLabel(em)}" title="${esc(who.join("、"))}">${reactIco(em)}<small>${who.map((n) => avatar(n)).join("")}</small></button>`
      );
    },
    // 自己的回答不放 ＋（只顯示對方按的）
    more =
      a.by === me
        ? ""
        : `<button type="button" class="react-btn react-more" data-reactmore="${esc(a.id)}" aria-label="對這個回答按表情" aria-haspopup="menu">${ico("plus")}</button>`;
  return ems.length || more ? `<span class="ans-react">${ems.map(btn).join("")}${more}</span>` : "";
}
async function drawQ() {
  if (!myTurn()) return;
  const t = todayRound(),
    b = $("drawBtn");
  if (t && pairOf(t.id).length) return;
  // 這個月的題目裡，挑抽過次數最少的
  const all = allQuestions(),
    cntMap = new Map();
  store.rounds.forEach((x) => {
    if (x.id !== t?.id) cntMap.set(x.q, (cntMap.get(x.q) || 0) + 1);
  });
  const cnt = (q) => cntMap.get(q) || 0,
    min = Math.min(...all.map(cnt));
  let pool = all.filter((q) => cnt(q) === min && q !== t?.q);
  if (!pool.length) pool = all.filter((q) => q !== t?.q);
  if (!pool.length) return;
  const q = pool[Math.floor(Math.random() * pool.length)];
  b.disabled = true;
  try {
    if (t) await updDoc("rounds", t.id, { q, at: nowIso(), by: myName() });
    else {
      await addDoc("rounds", { q, at: nowIso(), by: myName(), day: key(today()) });
      notifyPartner(
        "🎲 今日抽題",
        `${myName()}抽了今天的題目：「${q.slice(0, 28)}」`,
        "#draw",
        "draw-q-" + key(today()),
      );
    }
  } catch (e) {
    toast("沒抽成功，請再試一次");
  }
  b.disabled = false;
}
$("drawBtn").onclick = drawQ;

// 送出表單：畫面馬上更新、清空輸入框，存檔在背景；存失敗就把剛剛打的字放回去
function bindForm(form, btn, build, after) {
  $(form).addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if ($(btn).disabled) return;
    const data = build();
    if (!data) return;
    const fields = [...$(form).querySelectorAll("input:not([type=hidden]),textarea,select")],
      before = fields.map((f) => f.value);
    $(btn).disabled = true;
    setTimeout(() => ($(btn).disabled = false), 400);
    const saving = addDoc(data.c, data.doc);
    lastCommitSynced = navigator.onLine;
    after();
    try {
      const synced = await saving;
      if (!synced && navigator.onLine) toast(QUEUED_HINT, 4500);
    } catch (e) {
      fields.forEach((f, i) => {
        if (!f.value) f.value = before[i];
      });
      toast(NOSAVE);
    }
  });
}
// 中文選字按 Enter 時不要送出
["wishForm", "cqForm", "hugForm", "replyForm", "photoCapForm", "lbCapForm", "gateForm"].forEach((f) =>
  $(f).addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && (ev.isComposing || ev.keyCode === 229)) ev.preventDefault();
  }),
);
const ANS_DRAFT_KEY = "love-base-ans-draft",
  REV_DRAFT_KEY = "love-base-rev-draft";
let ansEditing = false;
$("ansText").addEventListener("input", () => {
  if (ansEditing) return;
  const r = shownRound(),
    text = $("ansText").value;
  if (r && text.trim()) lsSet(ANS_DRAFT_KEY, JSON.stringify({ round: r.id, text }));
  else lsDel(ANS_DRAFT_KEY);
});
$("ansForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  if ($("ansSave").disabled) return;
  const r = shownRound(),
    text = $("ansText").value.trim();
  if (!r || !text) return;
  const mine = pairOf(r.id).find((a) => a.by === myName());
  if (mine && pairOf(r.id).length >= need()) return;
  $("ansSave").disabled = true;
  try {
    if (mine) {
      await updDoc("answers", mine.id, { text });
      ansEditing = false;
      lsDel(ANS_DRAFT_KEY);
      $("ansText").value = "";
      grow($("ansText"));
      renderAll();
      saveToast("答案改好了 ✏️");
    } else {
      const saving = addDoc("answers", { round: r.id, text, by: myName(), at: nowIso() });
      const ansWrite = lastCommitP;
      ansEditing = false;
      $("ansText").value = "";
      grow($("ansText"));
      try {
        await saving;
      } catch (e) {
        $("ansText").value = text;
        grow($("ansText"));
        throw e;
      }
      const ansSynced = lastCommitSynced;
      lsDel(ANS_DRAFT_KEY);
      if (pairOf(r.id).length >= need()) {
        await markRoundPassed(r);
        saveToast(`過關！+${DRAW_XP} XP 🎲`, ansSynced);
        notifyPartner(
          "🎲 抽題揭曉！",
          `${myName()}也答完了，快來看你們的答案（+${DRAW_XP} XP）`,
          "#draw",
          "draw-ans-" + r.id,
          ansWrite,
        );
      } else {
        saveToast(`答案送出了 🎲 等對方回答就 +${DRAW_XP} XP`, ansSynced);
        notifyPartner(
          "🎲 等你回答",
          `${myName()}答好抽題了，換你作答就會揭曉！`,
          "#draw",
          "draw-ans-" + r.id,
          ansWrite,
        );
      }
    }
  } catch (e) {
    toast(NOSAVE);
  }
  $("ansSave").disabled = false;
});

// 願望清單
/* ===== 願望清單 ===== */
// 願望分類：存在願望的 cat 欄位，舊願望沒有這個欄位就算「其他」
// 約會計畫（done/x~dates~id）：哪一天、行程一站一站（stops），結束後按「變成回憶」done=true
const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || ""));
const datesOn = (k) => store.dates.filter((d) => d.date === k);
const upcomingDates = () =>
  store.dates.filter((d) => !d.done && isDay(d.date)).sort((a, b) => a.date.localeCompare(b.date) || byAt(a, b));
const mdw = (k) => {
  const d = fromKey(k);
  return `${d.getMonth() + 1}/${d.getDate()}（${"日一二三四五六"[d.getDay()]}）`;
};
let wishDoneOpen = false;
// 想做的事的分類（cat 欄位，舊資料沒有就算「其他」）：線條圖示＋顏色
const WCAT = {
  eat: ["想吃", "food", "var(--cat-eat)"],
  go: ["想去", "pin", "var(--cat-go)"],
  do: ["想做", "sparkles", "var(--cat-do)"],
};
// 記下來時不用選分類：一開始是「未分類」，之後在清單上點左邊的圖示慢慢分（舊資料的空分類也算未分類）
const catOf = (w) => WCAT[w.cat] || null;
const PLUS = '<path d="M12 5l0 14"/><path d="M5 12l14 0"/>';
const catIco = (w) =>
  catOf(w)
    ? `<span class="idea-ic" style="--ic:${catOf(w)[2]}">${ico(catOf(w)[1])}</span>`
    : `<span class="idea-ic none"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${PLUS}</svg></span>`;
let wFilter = ""; // 清單上方的分類篩選（空的＝全部）
let catOpen = null; // 正在選分類的那一件
function renderWCatPick() {
  const box = $("wCatPick"),
    open = store.wishes.filter((w) => !w.done);
  box.hidden = !open.some((w) => catOf(w));
  if (box.hidden) {
    wFilter = "";
    return;
  }
  const n = (k) => open.filter((w) => (k ? w.cat === k : true)).length;
  box.innerHTML =
    `<button type="button" data-wf="" aria-pressed="${!wFilter}">全部 ${n("")}</button>` +
    Object.entries(WCAT)
      .map(
        ([k, [l, i, c]]) =>
          `<button type="button" data-wf="${k}" aria-pressed="${wFilter === k}" style="--ic:${c}">${ico(i)}${l} ${n(k)}</button>`,
      )
      .join("");
  box.querySelectorAll("button").forEach(
    (b) =>
      (b.onclick = () => {
        wFilter = wFilter === b.dataset.wf ? "" : b.dataset.wf;
        renderWishes();
      }),
  );
}
// 想一起做的事（以前叫願望，資料還是 x~wishes~）：很簡單的一張清單，排約會時從這裡挑；
// 約會「變成回憶」時排進去的那幾件會自動標成去過了
function renderWishes() {
  const box = $("wishList"),
    q = $("wSearch").value.trim().toLowerCase();
  $("wSearch").parentNode.hidden = store.wishes.length < 10 && !q;
  if (!store.wishes.length) {
    $("wSearchN").textContent = "";
    box.innerHTML = '<div class="empty">想到想去的地方、想吃的店、想一起做的事，就記在這裡。</div>';
    return;
  }
  renderWCatPick();
  const wishes = store.wishes.filter(
    (w) =>
      (!wFilter || w.cat === wFilter) &&
      (!q ||
        [w.text, w.by, w.doneDate, catOf(w)?.[0] || "未分類"].some((v) =>
          String(v || "")
            .toLowerCase()
            .includes(q),
        )),
  );
  $("wSearchN").textContent = q && wishes.length ? `找到 ${wishes.length} 件` : "";
  if (!wishes.length) {
    box.innerHTML = `<div class="empty">找不到「${esc(q)}」。</div>`;
    return;
  }
  const inDate = (w) => wishDates(w.id)[0]?.date || "";
  const open = wishes
    .filter((w) => !w.done)
    .sort((a, b) =>
      inDate(a) && inDate(b) ? inDate(a).localeCompare(inDate(b)) : inDate(a) ? -1 : inDate(b) ? 1 : byAt(b, a),
    );
  const closed = wishes.filter((w) => w.done).sort((a, b) => String(b.doneDate).localeCompare(String(a.doneDate)));
  const shortDone = (d) => {
    const v = String(d || "");
    return v.slice(0, 4) === String(new Date().getFullYear()) && v.length >= 10
      ? `${+v.slice(5, 7)}/${+v.slice(8, 10)}`
      : v;
  };
  // 排進去的約會用膠囊顯示，點一下跳到那個約會
  const planPill = (w) =>
    wishDates(w.id)
      .map(
        (d) =>
          `<a class="plan-pill on" href="#wishes" data-gotodate="${esc(d.id)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/></svg>${esc(mdw(d.date))}${d.date === key(today()) ? " 就是今天" : ""}</a>`,
      )
      .join("") + `<button type="button" class="plan-pill" data-todate="${esc(w.id)}">＋ 排進約會</button>`;
  const item = (w) =>
    `<div class="swipe"><button class="swipe-del del" type="button" data-id="${esc(w.id)}" tabindex="-1">${ico("trash")}刪除</button>` +
    `<div class="wish${w.done ? " done" : wishDates(w.id).length ? " planned" : ""}"><div class="t">` +
    `<button type="button" class="idea-cat" data-cat="${esc(w.id)}" aria-expanded="${catOpen === w.id}" aria-label="分類：${catOf(w)?.[0] || "未分類"}，點一下選分類">${catIco(w)}</button>` +
    `<b>${escLink(w.text)}</b></div>` +
    (catOpen === w.id
      ? `<div class="idea-cats cat-pick">${Object.entries(WCAT)
          .map(
            ([k, [l, i, c]]) =>
              `<button type="button" data-setcat="${k}" data-wid="${esc(w.id)}" aria-pressed="${w.cat === k}" style="--ic:${c}">${ico(i)}${l}</button>`,
          )
          .join("")}<button type="button" data-wedit="${esc(w.id)}">${ico("pencil")}改字</button></div>`
      : "") +
    `<div class="wish-extra"><span class="wish-by">${esc(w.by || "")}${
      w.done ? ` · <span class="nw">${esc(shortDone(w.doneDate))} ${w.doneBy ? "約會去過了" : "完成"}</span>` : ""
    }</span>${
      w.done
        ? isDay(w.doneDate)
          ? `<button type="button" class="btn ghost small" data-wday="${esc(w.doneDate)}">看那天${ico("chevR")}</button>`
          : ""
        : planPill(w)
    }<button class="btn ghost del wish-del" type="button" data-id="${esc(w.id)}" aria-label="刪除">${ico("trash")}</button></div></div></div>`;
  box.innerHTML =
    open.map(item).join("") +
    (closed.length
      ? `<details class="month" id="wishDoneBox" ${wishDoneOpen || q || !open.length ? "open" : ""}>` +
        `<summary>一起做過了<span>${closed.length} 件</span></summary>` +
        `<div class="month-body">${closed.map(item).join("")}</div></details>`
      : "");
  const doneBox = $("wishDoneBox");
  if (doneBox)
    doneBox.addEventListener("toggle", () => {
      if (!q && open.length) wishDoneOpen = doneBox.open;
    });
  box.querySelectorAll("[data-wday]").forEach(
    (b) =>
      (b.onclick = () => {
        openDay(b.dataset.wday);
      }),
  );
  box.querySelectorAll("[data-todate]").forEach((b) => (b.onclick = () => openDatePicker(b)));
  box.querySelectorAll("[data-gotodate]").forEach(
    (a) =>
      (a.onclick = (ev) => {
        ev.preventDefault();
        scrollToDate(a.dataset.gotodate);
      }),
  );
  box.querySelectorAll("[data-cat]").forEach(
    (b) =>
      (b.onclick = () => {
        catOpen = catOpen === b.dataset.cat ? null : b.dataset.cat;
        renderWishes();
      }),
  );
  box.querySelectorAll("[data-setcat]").forEach(
    (b) =>
      (b.onclick = () => {
        const w = store.wishes.find((x) => x.id === b.dataset.wid);
        catOpen = null;
        if (w && w.cat !== b.dataset.setcat) updDoc("wishes", w.id, { cat: b.dataset.setcat });
        else renderWishes();
      }),
  );
  box.querySelectorAll("[data-wedit]").forEach(
    (b) =>
      (b.onclick = () => {
        const w = store.wishes.find((x) => x.id === b.dataset.wedit);
        if (!w) return;
        const card = b.closest(".wish"),
          pick = card.querySelector(".cat-pick");
        if (pick) pick.remove();
        if (card.querySelector(".inline-edit")) return;
        const f = document.createElement("form");
        f.className = "inline-edit";
        f.innerHTML = `<input maxlength="120" required aria-label="修改想一起做的事"><button class="btn small" type="submit">存檔</button><button class="btn ghost small" type="button" data-cancel>取消</button>`;
        const inp = f.querySelector("input");
        inp.value = String(w.text || "");
        card.querySelector(".t").after(f);
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
        f.querySelector("[data-cancel]").onclick = () => {
          catOpen = null;
          renderWishes();
        };
        f.onsubmit = (ev) => {
          ev.preventDefault();
          const text = inp.value.trim();
          if (!text) return;
          catOpen = null;
          if (text !== w.text) updDoc("wishes", w.id, { text });
          else renderWishes();
        };
      }),
  );
  if (q) markHits(box, q, ".wish .t b");
  armDelete(box, "wishes");
  // 往左滑露出紅色的「刪除」，點下去就刪（刪掉的可以從設定的垃圾桶復原），跟 iPhone 一樣
  box.querySelectorAll(".swipe-del").forEach((b) => (b.onclick = () => delDoc("wishes", b.dataset.id)));
  bindSwipeRows(box);
}
// 清單往左滑出刪除鈕：一次只開一列，點別的地方就收起來
const SWIPE_W = 88;
let swipeOpen = null;
function closeSwipe(except) {
  if (swipeOpen && swipeOpen !== except) {
    swipeOpen.classList.remove("open");
    swipeOpen.querySelector(".wish,.swipe-card,.reply").style.transform = "";
  }
  if (swipeOpen !== except) swipeOpen = null;
}
document.addEventListener(
  "touchstart",
  (ev) => {
    if (swipeOpen && !ev.target.closest(".swipe.open")) closeSwipe();
  },
  { passive: true },
);
function bindSwipeRows(box) {
  box.querySelectorAll(".swipe").forEach(bindSwipeRow);
}
// 回應這種到處都會畫出來的列：第一次被摸到時才綁手勢
document.addEventListener(
  "touchstart",
  (ev) => {
    const row = ev.target.closest && ev.target.closest(".swipe");
    if (row && !row._sw) bindSwipeRow(row);
  },
  { passive: true, capture: true },
);
function bindSwipeRow(row) {
  if (row._sw) return;
  row._sw = 1;
  const card = row.querySelector(".wish,.swipe-card,.reply");
  let x0 = null,
    y0 = 0,
    mode = "",
    dx = 0;
  row.addEventListener(
    "touchstart",
    (ev) => {
      if (ev.touches.length > 1 || ev.target.closest(".swipe-del")) return;
      x0 = ev.touches[0].clientX;
      y0 = ev.touches[0].clientY;
      mode = "";
      dx = 0;
    },
    { passive: true },
  );
  row.addEventListener(
    "touchmove",
    (ev) => {
      if (x0 === null || mode === "v") return;
      const mx = ev.touches[0].clientX - x0,
        my = ev.touches[0].clientY - y0;
      if (!mode) {
        if (Math.abs(mx) < 8 && Math.abs(my) < 8) return;
        mode = Math.abs(mx) > Math.abs(my) * 1.2 ? "h" : "v";
        if (mode === "v") return;
        closeSwipe(row);
        card.style.transition = "none";
      }
      ev.preventDefault();
      const base = row.classList.contains("open") ? -SWIPE_W : 0;
      dx = Math.min(0, base + mx);
      // 拉超過刪除鈕的寬度時像橡皮筋一樣變慢
      const x = dx < -SWIPE_W ? -SWIPE_W + (dx + SWIPE_W) * 0.3 : dx;
      card.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    },
    { passive: false },
  );
  const end = () => {
    if (x0 === null) return;
    x0 = null;
    if (mode !== "h") return;
    card.style.transition = "";
    const open = dx < -SWIPE_W * 0.45;
    row.classList.toggle("open", open);
    card.style.transform = open ? `translate3d(${-SWIPE_W}px,0,0)` : "";
    if (open) {
      swipeOpen = row;
      haptic(12);
    } else if (swipeOpen === row) swipeOpen = null;
  };
  row.addEventListener("touchend", end, { passive: true });
  row.addEventListener("touchcancel", end, { passive: true });
}
bindForm(
  "wishForm",
  "wSave",
  () => {
    const text = $("wText").value.trim();
    return text && { c: "wishes", doc: { text, done: false, doneDate: null, by: myName(), at: nowIso() } };
  },
  () => {
    const text = $("wText").value.trim();
    $("wText").value = "";
    saveToast("記下來了 💡");
    notifyPartner(
      "💡 想一起做的事",
      `${myName()}記了一件想一起做的事：「${text.slice(0, 28)}」`,
      "#wishes",
      "wish-new",
    );
  },
);

/* ===== 約會計畫 ===== */
// 一次約會 = 一個日期 + 一站一站的行程（時間可不填）。行程可以自己打，也可以從願望清單挑；
// 約會結束按「變成回憶」，排進去的願望會自動完成（完成日就是約會那天），月曆那天也看得到行程。
const newStopId = () => Math.random().toString(36).slice(2, 8);
// Google 地圖：每一站可以直接開地圖搜尋；貼 Google 地圖的分享連結也認得（直接開那個地點）。
// 整個約會可以開「路線」：第一站到最後一站，中間的當經過點。不用金鑰，手機會直接開 Google 地圖 App。
const MAPS_RE = /https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|(?:www\.)?google\.[a-z.]+\/maps)\S*/i;
const placeOf = (st) =>
  String(st.text || "")
    .replace(/https?:\/\/\S+/g, "")
    .trim();
function mapOf(st) {
  const m = String(st.text || "").match(MAPS_RE);
  if (m) return m[0];
  const p = placeOf(st);
  return p ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p) : "";
}
function routeOf(stops) {
  const ps = (stops || []).map(placeOf).filter(Boolean).slice(0, 10);
  if (ps.length < 2) return "";
  const u = new URLSearchParams({ api: "1", origin: ps[0], destination: ps[ps.length - 1] });
  if (ps.length > 2) u.set("waypoints", ps.slice(1, -1).join("|"));
  return "https://www.google.com/maps/dir/?" + u.toString();
}
// 顯示的時候把地圖連結藏起來（用 📍 按鈕開），只留店名
const stopName = (st) => (MAPS_RE.test(String(st.text || "")) ? placeOf(st) || "地圖上的地點" : String(st.text || ""));
const mapBtn = (st) =>
  mapOf(st)
    ? `<a class="stop-map" href="${esc(mapOf(st))}" target="_blank" rel="noopener noreferrer" aria-label="在 Google 地圖打開「${esc(stopName(st))}」"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"/><path d="M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z"/></svg></a>`
    : "";
const routeBtn = (d) =>
  routeOf(d.stops)
    ? `<a class="btn ghost small" href="${esc(routeOf(d.stops))}" target="_blank" rel="noopener noreferrer"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19a2 2 0 1 0 4 0a2 2 0 0 0 -4 0"/><path d="M19 7a2 2 0 1 0 0 -4a2 2 0 0 0 0 4z"/><path d="M11 19h5.5a3.5 3.5 0 0 0 0 -7h-8a3.5 3.5 0 0 1 0 -7h4.5"/></svg>路線</a>`
    : "";
const wishDates = (wid) => upcomingDates().filter((d) => (d.stops || []).some((st) => st.wish === wid));
let pendingWish = null; // 按「排進約會」但還沒有約會時，先記著，開好約會就自動放進去
function dateWhen(k) {
  const n = Math.round((fromKey(k) - today()) / 864e5);
  return n === 0 ? "就是今天" : n === 1 ? "明天" : n > 1 ? `還有 ${n} 天` : "已經過了";
}
// 依時間插進去：有時間的放在第一個比它晚的那站前面，沒時間的放最後
function insertStop(stops, st) {
  const out = stops.slice();
  const i = st.t ? out.findIndex((x) => x.t && x.t > st.t) : -1;
  if (i < 0) out.push(st);
  else out.splice(i, 0, st);
  return out;
}
// 兩個人同時排同一場約會時，連線中用 transaction 讀最新 stops 再套用改動，避免互蓋對方剛加的那一站
function mutateStops(d, fn) {
  const localNext = fn(d.stops || []);
  const prev = d.stops;
  d.stops = localNext;
  renderAll();
  const fs = db && window.firebase && firebase.firestore ? firebase.firestore() : null;
  if (!db || !navigator.onLine || !fs || typeof fs.runTransaction !== "function") {
    d.stops = prev;
    updDoc("dates", d.id, { stops: localNext });
    return;
  }
  const ref = xRef("dates", d.id);
  fs.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return;
    const cur = (snap.data() && snap.data().stops) || [];
    tx.update(ref, { stops: fn(cur) });
  }).catch(() => {
    d.stops = prev;
    updDoc("dates", d.id, { stops: localNext });
  });
}
function addWishToDate(d, w) {
  if ((d.stops || []).some((st) => st.wish === w.id)) return toast("這個願望已經在行程裡了");
  const item = { id: newStopId(), t: "", text: String(w.text || ""), wish: w.id };
  mutateStops(d, (cur) => (cur.some((st) => st.wish === w.id) ? cur : insertStop(cur, item)));
  toast(`🗓️ 排進 ${mdw(d.date)} 的約會了`);
}
function scrollToDate(id) {
  const el = document.querySelector(`.date-card[data-did="${CSS.escape(id)}"]`);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}
// 願望旁的「＋ 排進約會」：列出還沒到的約會讓她選；沒有約會就請她先開一個
function openDatePicker(b) {
  const w = store.wishes.find((x) => x.id === b.dataset.todate);
  if (!w) return;
  const wrap = b.closest(".wish-extra"),
    old = wrap.querySelector(".date-choose");
  if (old) return old.remove();
  const ds = upcomingDates();
  const box = document.createElement("div");
  box.className = "date-choose";
  box.innerHTML =
    (ds.length ? "<span>排進哪一次？</span>" : "") +
    ds
      .map(
        (d) =>
          `<button type="button" class="btn ghost small" data-did="${esc(d.id)}">${esc(mdw(d.date))}` +
          `${d.title ? " " + esc(String(d.title).slice(0, 10)) : ""}</button>`,
      )
      .join("") +
    `<button type="button" class="btn ghost small" data-new>＋ 新約會</button>`;
  wrap.append(box);
  box.querySelectorAll("[data-did]").forEach(
    (x) =>
      (x.onclick = () => {
        const d = store.dates.find((y) => y.id === x.dataset.did);
        if (d) addWishToDate(d, w);
      }),
  );
  box.querySelector("[data-new]").onclick = () => {
    showDateNew(true);
    pendingWish = w.id;
    $("dnHint").hidden = false;
    $("dnHint").textContent = `選好日期按「＋ 新約會」，「${String(w.text).slice(0, 20)}」會自動排進去`;
    $("dates").scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => $("dnDate").showPicker?.(), 350);
  };
}
// 「＋ 新約會」：平常只有一個按鈕，按下去才展開選日期、取名字
function showDateNew(on) {
  $("dateNew").hidden = !on;
  $("dnOpen").hidden = on;
  $("dnOpen").setAttribute("aria-expanded", String(on));
  if (!on) {
    pendingWish = null;
    $("dnHint").hidden = true;
  }
}
$("dnOpen").onclick = () => {
  showDateNew(true);
  $("dnDate").min = key(today());
  try {
    $("dnDate").showPicker(); // 支援的手機直接跳出日曆，不支援的就點「選日期」
  } catch (e) {}
};
$("dnCancel").onclick = () => showDateNew(false);
function syncDnDay() {
  const v = $("dnDate").value;
  $("dnDay").textContent = isDay(v) ? mdw(v) : "選日期";
}
// 7：月曆點還沒到的日子 →「在這天排約會」：跳到約會、日期先填好，直接輸入名字
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-plandate]");
  if (!b) return;
  const d = b.dataset.plandate;
  document.querySelectorAll(".pop-wrap:not([hidden])").forEach((p) => closePop(p.id));
  setView("wishes");
  showDateNew(true);
  $("dnDate").value = d;
  syncDnDay();
  setTimeout(() => {
    $("dates").scrollIntoView({ behavior: "smooth", block: "start" });
    $("dnTitle").focus({ preventScroll: true });
  }, 60);
});
$("dnDate").addEventListener("change", syncDnDay);
$("dnDate").addEventListener("focus", () => ($("dnDate").min = key(today())));
bindForm(
  "dateNew",
  "dnSave",
  () => {
    const date = $("dnDate").value;
    if (!isDay(date)) {
      toast("先選約會日期");
      return null;
    }
    const w = pendingWish && store.wishes.find((x) => x.id === pendingWish);
    const stops = w ? [{ id: newStopId(), t: "", text: String(w.text || ""), wish: w.id }] : [];
    return {
      c: "dates",
      doc: { date, title: $("dnTitle").value.trim(), stops, done: false, by: myName(), at: nowIso() },
    };
  },
  () => {
    const date = $("dnDate").value,
      title = $("dnTitle").value.trim();
    $("dnDate").value = "";
    $("dnTitle").value = "";
    syncDnDay();
    showDateNew(false);
    saveToast(`🗓️ ${mdw(date)} 的約會開好了，一起排行程吧`);
    notifyPartner(
      "🗓️ 約會！",
      `${myName()}約了 ${mdw(date)}${title ? "「" + title.slice(0, 16) + "」" : ""}，一起來排行程`,
      "#wishes",
      "date-new",
    );
  },
);
["dateNew"].forEach((f) =>
  $(f).addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" && (ev.isComposing || ev.keyCode === 229)) ev.preventDefault();
  }),
);
// 4：約會回憶卡：那天的封面照、名稱和日期、行程時間軸、照片、兩個人那天的日記各一句
let memId = "";
function renderMemCard() {
  const d = store.dates.find((x) => x.id === memId),
    box = $("memBody");
  if (!d || !box) return;
  const ps = calAllPhotos()
      .filter((p) => p.date === d.date && !p.trashed)
      .sort(byAt),
    es = entries.filter((e) => e.date === d.date).sort(byAt),
    line = (e) => e.say || e.mood || e.funny || e.food || e.s1 || e.s2 || "",
    cover = ps.find((p) => p.cap) || ps[0],
    n = Math.round((fromKey(d.date) - LOVE_START) / 864e5) + 1;
  box.innerHTML =
    `<div class="mem-cover"${cover ? "" : ' data-empty=""'}>` +
    (cover ? `<img src="${esc(picCache.get(cover.id) || cover.th)}" alt="">` : `<i>${ico("heart")}</i>`) +
    `<div class="mem-title"><b>${esc(d.title || "約會")}</b><span>${esc(fullDate(d.date))}・在一起第 ${n} 天</span></div></div>` +
    (stopsHtml(d) ? `<h4 class="mem-h">${ico("pin")}行程</h4>${stopsHtml(d)}` : "") +
    (ps.length
      ? `<h4 class="mem-h">${ico("camera")}照片 ${ps.length} 張</h4><div class="wall-grid">${ps.map((p) => photoBtn(p, "")).join("")}</div>`
      : "") +
    (es.length
      ? `<h4 class="mem-h">${ico("notebook")}那天的日記</h4>` +
        es
          .filter((e) => line(e))
          .map(
            (e) =>
              `<div class="rv-b ${e.by === NAMES[0] ? "ice" : e.by === NAMES[1] ? "leaf" : ""}"><div class="rv-who">${avatar(e.by)}${esc(nameOf(e.by))}` + // esc-ok: avatar() 只依名字挑圖示
              `${e.happy ? `<span class="otd-h">${ico("star")}${esc(e.happy)}/10</span>` : ""}</div><p class="otd-p">${escLink(line(e))}</p></div>`,
          )
          .join("")
      : "") +
    (!ps.length && !es.length ? `<p class="sub mem-hint">那天傳的照片、寫的日記都會出現在這裡。</p>` : "") +
    `<div class="row mem-acts"><button type="button" class="btn ghost" data-memsave>${ico("download")}存成圖片</button></div>`;
  box.querySelector("[data-memsave]").onclick = (ev) => busyBtn(ev.currentTarget, () => saveMemImage(memId));
}
function openMemCard(id) {
  memId = id;
  renderMemCard();
  openPop("memPop");
  $("memPop").querySelector(".pop-card").scrollTop = 0;
}
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-memcard]");
  if (b) openMemCard(b.dataset.memcard);
});
function dateMemory(d) {
  const day = d.date;
  updDoc("dates", d.id, { done: true, doneAt: nowIso() });
  const ws = (d.stops || [])
    .map((st) => st.wish && store.wishes.find((w) => w.id === st.wish && !w.done))
    .filter(Boolean);
  ws.forEach((w) => updDoc("wishes", w.id, { done: true, doneDate: day, doneBy: d.id }));
  toast(`💞 變成回憶了，月曆 ${mdw(day)} 看得到`);
  setTimeout(() => openMemCard(d.id), 500);
  notifyPartner(
    "💞 約會變成回憶了",
    `${mdw(day)} 的約會${d.title ? "「" + String(d.title).slice(0, 16) + "」" : ""}`,
    "#calendar:" + day,
    "date-done-" + d.id,
  );
}
// 行程用時間軸顯示：左邊時間、中間圓點連成一條線、右邊地點，📍 開 Google 地圖
const stopRow = (st, inner = "") =>
  `<span class="tl-t">${esc(st.t || "")}</span><span class="stop-x">${escLink(stopName(st))}</span>${mapBtn(st)}${inner}`;
const stopsHtml = (d) =>
  (d.stops || []).length ? `<ol class="stops tl">${d.stops.map((st) => `<li>${stopRow(st)}</li>`).join("")}</ol>` : "";
// 約會卡左上角的日期：像 iPhone 日曆圖示，上面小小的星期（粉紅），中間大日期，下面月份
const dayBlock = (k, input = "") => {
  const d = fromKey(k);
  return `<label class="dc-day"><span class="dc-w">週${"日一二三四五六"[d.getDay()]}</span><b>${d.getDate()}</b><span class="dc-m">${d.getMonth() + 1} 月</span>${input}</label>`;
};
let openStop = null; // 點開編輯的那一站（重畫後維持打開）
let datesSig = "",
  datesDoneOpen = false;
function renderDates() {
  const box = $("dateList"),
    tk = key(today());
  const open = upcomingDates(),
    past = store.dates.filter((d) => d.done).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  // 內容沒變就不重畫，正在打字的行程才不會被清掉
  const sig =
    tk + JSON.stringify([open, past.map((d) => d.id + d.date), store.wishes.map((w) => w.id + !!w.done + w.text)]);
  if (sig === datesSig && box.children.length) return;
  datesSig = sig;
  const keep = {};
  box.querySelectorAll(".stop-add").forEach((f) => {
    const t = f.querySelector("[name=t]").value,
      x = f.querySelector("[name=x]").value;
    if (t || x) keep[f.dataset.did] = { t, x, focus: f.contains(document.activeElement) };
  });
  const card = (d) => {
    const stops = d.stops || [],
      late = d.date < tk,
      used = new Set(stops.map((st) => st.wish)),
      pick = store.wishes.filter((w) => !w.done && !used.has(w.id));
    return (
      `<article class="date-card${d.date === tk ? " is-today" : ""}" data-did="${esc(d.id)}">` +
      `<header class="dc-head">${dayBlock(d.date, `<input type="date" data-ddate value="${esc(d.date)}" aria-label="改約會日期">`)}` +
      `<div class="dc-title"><b>${esc(d.title || "約會")}</b><span class="date-when${late ? " late" : ""}">${dateWhen(d.date)}` +
      `${stops.length ? ` · ${stops.length} 站` : ""}</span></div>` +
      `<button type="button" class="dc-more" data-more aria-label="更多" aria-expanded="false"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M19 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/></svg></button></header>` +
      `<div class="dc-menu" hidden><span class="sub">${esc(d.by || "")} 開的</span><button class="btn ghost small" type="button" data-dtitle="${esc(d.id)}">改名稱</button><button class="btn ghost del" type="button" data-id="${esc(d.id)}">刪除這個約會</button></div>` +
      (stops.length
        ? `<ol class="stops tl edit">${stops
            .map(
              (st, i) =>
                `<li data-sid="${esc(st.id)}"${openStop === st.id ? ' class="open"' : ""}>` +
                `<button type="button" class="tl-hit" data-open aria-expanded="${openStop === st.id}" aria-label="編輯「${esc(stopName(st))}」"></button>` +
                stopRow(
                  st,
                  `<div class="tl-edit"><label class="stop-t pick${st.t ? "" : " empty-t"}">${st.t ? "改時間" : "＋時間"}` +
                    `<input type="time" value="${esc(st.t || "")}" aria-label="第 ${i + 1} 站的時間"></label>` +
                    `<button type="button" class="btn ghost small" data-sedit>改內容</button>` +
                    `<button type="button" class="btn ghost small" data-mv="-1" ${i ? "" : "disabled"}>上移</button>` +
                    `<button type="button" class="btn ghost small" data-mv="1" ${i < stops.length - 1 ? "" : "disabled"}>下移</button>` +
                    `<button type="button" class="btn ghost small" data-rm>刪除</button></div>`,
                ) +
                `</li>`,
            )
            .join("")}</ol>`
        : `<p class="dc-empty">還沒有行程，從下面加第一站。可以打地點、要做的事，或貼 Google 地圖的分享連結。</p>`) +
      `<form class="stop-add" data-did="${esc(d.id)}" autocomplete="off">` +
      `<label class="stop-t pick empty-t"><span>＋時間</span><input type="time" name="t" aria-label="時間（可不填）"></label>` +
      `<input name="x" maxlength="80" required placeholder="加一站" aria-label="下一站（地點、要做的事，或 Google 地圖連結）">` +
      `<button class="btn small" type="submit">加入</button></form>` +
      (pick.length
        ? `<div class="dc-ideas" aria-label="從想做的事挑">${pick
            .slice(0, 12)
            .map(
              (w) =>
                `<button type="button" data-pw="${esc(w.id)}">${catOf(w) ? catIco(w) : "＋ "}${esc(String(w.text).slice(0, 18))}</button>`,
            )
            .join("")}</div>`
        : "") +
      `<div class="date-foot">${routeBtn(d)}<button type="button" class="btn ghost small" data-addcal>${ico("calendar")}加到行事曆</button>` +
      `${d.date <= tk ? `<button type="button" class="btn small" data-memo>${ico("heart")}變成回憶</button>` : ""}</div>` +
      `</article>`
    );
  };
  box.innerHTML =
    (open.length ? "" : `<div class="empty">還沒有約會。選一天，開始排行程吧${ico("heart")}</div>`) +
    open.map(card).join("") +
    (past.length
      ? `<details class="month" id="dateDoneBox" ${datesDoneOpen ? "open" : ""}><summary>變成回憶的約會<span>${past.length} 次</span></summary>` +
        `<div class="month-body">${past
          .map(
            (d) =>
              `<article class="date-card done" data-did="${esc(d.id)}"><header class="dc-head">${dayBlock(d.date)}` +
              `<div class="dc-title"><b>${esc(d.title || "約會")}</b><span class="date-when late">${(d.stops || []).length} 站</span></div></header>${stopsHtml(d)}` +
              `<div class="date-foot"><button type="button" class="btn small" data-memcard="${esc(d.id)}">${ico("photo")}回憶卡</button>${routeBtn(d)}` +
              `<button type="button" class="btn ghost small" data-undo>還沒結束</button></div></article>`,
          )
          .join("")}</div></details>`
      : "");
  $("dateDoneBox")?.addEventListener("toggle", (ev) => (datesDoneOpen = ev.target.open));
  const dOf = (el) => store.dates.find((d) => d.id === el.closest(".date-card").dataset.did);
  box.querySelectorAll("input[data-ddate]").forEach((inp) =>
    inp.addEventListener("change", () => {
      const d = dOf(inp);
      if (d && isDay(inp.value) && inp.value !== d.date) {
        updDoc("dates", d.id, { date: inp.value });
        toast(`📅 改到 ${mdw(inp.value)} 了`);
        notifyPartner("🗓️ 約會改日期", `${myName()}把約會改到 ${mdw(inp.value)}`, "#wishes", "date-move-" + d.id);
      }
    }),
  );
  box.querySelectorAll(".stops input[type=time]").forEach((inp) =>
    inp.addEventListener("change", () => {
      const d = dOf(inp),
        sid = inp.closest("li").dataset.sid,
        val = inp.value;
      if (!d) return;
      const st = d.stops.find((x) => x.id === sid);
      if (!st || st.t === val) return;
      // 改了時間就照時間重新排（沒填時間的那幾站留在原本的位置後面）
      mutateStops(d, (cur) => {
        const hit = cur.find((x) => x.id === sid);
        return hit
          ? insertStop(
              cur.filter((x) => x.id !== sid),
              { ...hit, t: val },
            )
          : cur;
      });
    }),
  );
  box.querySelectorAll("[data-dtitle]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (!d) return;
        const card = b.closest(".date-card"),
          menu = card.querySelector(".dc-menu");
        if (menu) menu.hidden = true;
        if (card.querySelector(".dc-title-edit")) return;
        const f = document.createElement("form");
        f.className = "inline-edit dc-title-edit";
        f.innerHTML = `<input maxlength="40" placeholder="約會名稱" aria-label="修改約會名稱"><button class="btn small" type="submit">存檔</button><button class="btn ghost small" type="button" data-cancel>取消</button>`;
        const inp = f.querySelector("input");
        inp.value = String(d.title || "");
        card.querySelector(".dc-head").after(f);
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
        f.querySelector("[data-cancel]").onclick = () => f.remove();
        f.onsubmit = (ev) => {
          ev.preventDefault();
          const title = inp.value.trim();
          f.remove();
          if (title !== String(d.title || "")) updDoc("dates", d.id, { title });
        };
      }),
  );
  box.querySelectorAll("[data-sedit]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          li = b.closest("li"),
          sid = li.dataset.sid;
        if (!d) return;
        const st = (d.stops || []).find((x) => x.id === sid);
        if (!st || li.querySelector(".inline-edit")) return;
        const f = document.createElement("form");
        f.className = "inline-edit";
        f.innerHTML = `<input maxlength="80" required placeholder="地點、要做的事，或地圖連結" aria-label="修改這一站內容"><button class="btn small" type="submit">存檔</button><button class="btn ghost small" type="button" data-cancel>取消</button>`;
        const inp = f.querySelector("input");
        inp.value = String(st.text || "");
        li.querySelector(".tl-edit").after(f);
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
        f.querySelector("[data-cancel]").onclick = () => f.remove();
        f.onsubmit = (ev) => {
          ev.preventDefault();
          const text = inp.value.trim();
          if (!text) return;
          f.remove();
          if (text !== st.text) mutateStops(d, (cur) => cur.map((x) => (x.id === sid ? { ...x, text } : x)));
        };
      }),
  );
  box.querySelectorAll("[data-open]").forEach(
    (b) =>
      (b.onclick = () => {
        const li = b.closest("li"),
          on = !li.classList.contains("open");
        li.parentNode.querySelectorAll("li.open").forEach((x) => {
          x.classList.remove("open");
          x.querySelector("[data-open]").setAttribute("aria-expanded", "false");
        });
        li.classList.toggle("open", on);
        b.setAttribute("aria-expanded", String(on));
        openStop = on ? li.dataset.sid : null;
      }),
  );
  box.querySelectorAll("[data-more]").forEach(
    (b) =>
      (b.onclick = () => {
        const m = b.closest(".date-card").querySelector(".dc-menu");
        m.hidden = !m.hidden;
        b.setAttribute("aria-expanded", String(!m.hidden));
      }),
  );
  box.querySelectorAll("[data-mv]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          sid = b.closest("li").dataset.sid,
          step = +b.dataset.mv;
        if (!d) return;
        mutateStops(d, (cur) => {
          const a = cur.slice(),
            i = a.findIndex((x) => x.id === sid),
            j = i + step;
          if (i < 0 || j < 0 || j >= a.length) return cur;
          [a[i], a[j]] = [a[j], a[i]];
          return a;
        });
      }),
  );
  box.querySelectorAll("[data-rm]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          sid = b.closest("li").dataset.sid;
        if (d && confirmTap(b, "確定刪除？", "刪除")) mutateStops(d, (cur) => cur.filter((x) => x.id !== sid));
      }),
  );
  box.querySelectorAll(".stop-add").forEach((f) => {
    const k = keep[f.dataset.did];
    const tIn = f.querySelector("[name=t]"),
      tLab = tIn.previousElementSibling,
      showT = () => {
        tLab.textContent = tIn.value || "＋時間";
        tIn.parentNode.classList.toggle("empty-t", !tIn.value);
      };
    tIn.addEventListener("change", showT);
    if (k) {
      f.querySelector("[name=t]").value = k.t;
      showT();
      f.querySelector("[name=x]").value = k.x;
      if (k.focus) f.querySelector("[name=x]").focus({ preventScroll: true });
    }
    f.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" && (ev.isComposing || ev.keyCode === 229)) ev.preventDefault();
    });
    f.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const d = dOf(f),
        t = f.querySelector("[name=t]").value,
        x = f.querySelector("[name=x]").value.trim();
      if (!d || !x) return;
      f.querySelector("[name=t]").value = "";
      f.querySelector("[name=x]").value = "";
      showT();
      const item = { id: newStopId(), t, text: x, wish: null };
      mutateStops(d, (cur) => insertStop(cur, item));
    });
  });
  box.querySelectorAll("[data-pw]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b),
          w = store.wishes.find((x) => x.id === b.dataset.pw);
        if (d && w) addWishToDate(d, w);
      }),
  );
  box.querySelectorAll("[data-addcal]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (d) addToCalendar(d);
      }),
  );
  box.querySelectorAll("[data-memo]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (d && confirmTap(b, "再按一次確認", "變成回憶")) dateMemory(d);
      }),
  );
  box.querySelectorAll("[data-undo]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = dOf(b);
        if (!d) return;
        updDoc("dates", d.id, { done: false, doneAt: null });
        // 這次約會實現的願望也改回還沒實現
        store.wishes
          .filter((w) => w.done && w.doneBy === d.id)
          .forEach((w) => updDoc("wishes", w.id, { done: false, doneDate: null, doneBy: null }));
      }),
  );
  box.querySelectorAll("[data-cal]").forEach(
    (b) =>
      (b.onclick = () => {
        openDay(b.dataset.cal);
      }),
  );
  armDelete(box, "dates");
}
// 加到手機行事曆：手機下載 .ics（iPhone Safari 直接問要不要加入；Android 點開用三星日曆加入），電腦開 Google 日曆網頁
// 有填時間就從第一站到最後一站（最後一站多算 1 小時），都沒填就是整天
function calTimes(d) {
  const ts = (d.stops || [])
      .map((st) => st.t)
      .filter((t) => /^\d\d:\d\d$/.test(t || ""))
      .sort(),
    ymd = d.date.replace(/-/g, "");
  if (!ts.length) {
    const next = key(addDays(fromKey(d.date), 1)).replace(/-/g, "");
    return { allDay: true, start: ymd, end: next };
  }
  const [eh, em] = ts[ts.length - 1].split(":").map(Number),
    end = `${pad(Math.min(23, eh + 1))}${pad(eh + 1 > 23 ? 59 : em)}00`;
  return { allDay: false, start: `${ymd}T${ts[0].replace(":", "")}00`, end: `${ymd}T${end}` };
}
function calDetails(d) {
  return (d.stops || []).map((st) => (st.t ? st.t + " " : "") + stopName(st)).join("\n");
}
function addToCalendar(d) {
  const t = calTimes(d),
    title = "約會" + (d.title ? "：" + d.title : ""),
    details = calDetails(d);
  const u = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${t.start}/${t.end}`,
    details,
    ctz: "Asia/Taipei",
  });
  const gUrl = "https://calendar.google.com/calendar/render?" + u.toString();
  // iPhone、Android 都下載行事曆檔（.ics）：iPhone 直接問要不要加入；Android 點開就用三星日曆加入
  // （試過用 Android 的「新增行程」指令直接開日曆 App，但 Chrome 不准網頁開那個畫面，只會退回網頁）
  if (isIOS || /Android/i.test(navigator.userAgent)) {
    const icsEsc = (v) =>
      String(v)
        .replace(/[\\;,]/g, (c) => "\\" + c)
        .replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//love-base//date//ZH",
      "BEGIN:VEVENT",
      `UID:${d.id}@love-base`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
      t.allDay ? `DTSTART;VALUE=DATE:${t.start}` : `DTSTART:${t.start}`,
      t.allDay ? `DTEND;VALUE=DATE:${t.end}` : `DTEND:${t.end}`,
      `SUMMARY:${icsEsc(title)}`,
      details ? `DESCRIPTION:${icsEsc(details)}` : "",
      "BEGIN:VALARM",
      "TRIGGER:-PT2H",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsEsc(title)}`,
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
    ]
      .filter(Boolean)
      .join("\r\n");
    downloadBlob(`約會-${d.date}.ics`, new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    // 網頁不能自己打開下載的檔案（瀏覽器規定），只能請人點一下：跳出步驟說明（三星、iPhone 各自的步驟）
    const file = `約會-${d.date}.ics`;
    $("calPopTitle").textContent = isIOS ? "加到 iPhone 行事曆" : "加到三星日曆";
    $("calSteps").innerHTML = isIOS
      ? `<li>${ico("download")}<span>跳出來的視窗按「下載」或「檢視」</span></li>` +
        `<li>${ico("calendar")}<span>看到約會後按「加入全部」</span></li>` +
        `<li>${ico("check")}<span>打開行事曆就看得到，前 2 小時會提醒</span></li>`
      : `<li>${ico("download")}<span>下載好了：<b>${esc(file)}</b></span></li>` +
        `<li>${ico("bell")}<span>從上面滑下通知列，點這個檔案</span></li>` +
        `<li>${ico("calendar")}<span>選「三星日曆」，按儲存</span></li>`;
    $("calGoogle").onclick = () => {
      closePop("calPop");
      window.open(gUrl, "_blank", "noopener");
    };
    openPop("calPop");
    return;
  }
  window.open(gUrl, "_blank", "noopener");
}
// 今天頁：今天有約會就把行程放在最上面（附兩個小角色的約會日互動）
function renderDateToday() {
  const box = $("dateToday"),
    ds = datesOn(key(today())).filter((d) => !d.done);
  box.hidden = !ds.length;
  if (!ds.length) return (box.innerHTML = "");
  const pals =
    `<button type="button" class="date-pals" aria-label="今天一起約會！點一下互動">` +
    `${face(NAMES[0], { mood: "excited", deco: avDeco(NAMES[0]) })}` +
    `<span class="dp-mid">${ico("heart")}<small>今天一起出門</small></span>` +
    `${face(NAMES[1], { mood: "excited", deco: avDeco(NAMES[1]) })}</button>`;
  box.innerHTML =
    pals +
    ds
      .map(
        (d) =>
          `<div class="date-today-h"><b>今天要約會${d.title ? "：" + esc(d.title) : ""}</b>` +
          `<span class="row">${routeBtn(d)}<a class="btn ghost small" href="#wishes" data-gotodate="${esc(d.id)}">看行程${ico("chevR")}</a></span></div>` +
          (stopsHtml(d) || `<div class="sub">行程還沒排，一起排一下吧</div>`),
      )
      .join("");
  const dp = box.querySelector(".date-pals");
  if (dp)
    dp.onclick = () => {
      dp.classList.remove("hop");
      void dp.offsetWidth;
      dp.classList.add("hop");
      popFloat(dp, "💞");
      haptic(20);
    };
  box.querySelectorAll("[data-gotodate]").forEach(
    (a) =>
      (a.onclick = (ev) => {
        ev.preventDefault();
        openFor("wishes");
        history.pushState(null, "", "#wishes");
        setTimeout(() => scrollToDate(a.dataset.gotodate), 400);
      }),
  );
}
// 舊的「願望約定日期」搬進約會計畫：同一天的願望放進同一個約會（id 固定是 w日期，兩支手機同時搬也不會重複）
let migratedPlans = false;
function migrateWishPlans() {
  if (migratedPlans || !dataReady) return;
  const old = store.wishes.filter((w) => !w.done && isDay(w.plan));
  migratedPlans = true;
  if (!old.length) return;
  const byDay = {};
  old.forEach((w) => (byDay[w.plan] = byDay[w.plan] || []).push(w));
  Object.entries(byDay).forEach(([date, ws]) => {
    const id = "w" + date,
      cur = store.dates.find((d) => d.id === id),
      stops = (cur?.stops || []).slice();
    ws.forEach((w) => {
      if (!stops.some((st) => st.wish === w.id))
        stops.push({ id: "w" + w.id.slice(0, 6), t: "", text: String(w.text || ""), wish: w.id });
    });
    const doc = cur
      ? { stops }
      : { date, title: "", stops, done: false, by: ws[0].by || myName(), at: ws[0].at || nowIso() };
    if (cur) Object.assign(cur, doc);
    else store.dates.push({ id, ...doc });
    ws.forEach((w) => (w.plan = null));
    if (db) {
      commit(xRef("dates", id).set(doc, { merge: true })).catch(() => {});
      ws.forEach((w) => commit(xRef("wishes", w.id).update({ plan: null })).catch(() => {}));
    }
  });
  if (!db) saveLocal();
  renderAll();
}

// 自訂題庫和任務
function renderCustom() {
  const box = $("customList"),
    items = store.custom
      .filter((c) => c.kind === "q")
      .sort(byAt)
      .reverse();
  box.innerHTML = items
    .map(
      (c) =>
        `<div class="citem"><span>${ico("message")}${esc(c.text)}</span>` +
        `<button class="btn ghost del" type="button" data-id="${esc(c.id)}">刪除</button></div>`,
    )
    .join("");
  armDelete(box, "custom");
}
bindForm(
  "cqForm",
  "cqSave",
  () => {
    const text = $("cqText").value.trim();
    return text && { c: "custom", doc: { kind: "q", text, by: myName(), at: nowIso() } };
  },
  () => {
    $("cqText").value = "";
    toast("加進題庫了");
  },
);

// 時光膠囊
// 拆過的膠囊（存在這台手機）；第一次用這個功能時，以前看過的都算拆過了
const CAP_UNWRAP_KEY = "love-base-cap-unwrap",
  capJustOpen = new Set();
function capUnwrapped() {
  if (lsGet(CAP_UNWRAP_KEY) == null) lsSet(CAP_UNWRAP_KEY, JSON.stringify(seenCaps()));
  return new Set(lsJson(CAP_UNWRAP_KEY, []));
}
function renderCapsules() {
  const box = $("capList"),
    tk = key(today());
  if ($("capN")) $("capN").textContent = store.capsules.length ? `${store.capsules.length} 顆` : "";
  syncCapChips();
  if (!store.capsules.length) {
    box.innerHTML = '<div class="empty">還沒有膠囊。封存第一封寫給未來的信。</div>';
    return;
  }
  const ymd = (k) => {
    const d = fromKey(k);
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
  };
  const del = (c) => `<button class="btn ghost del" type="button" data-id="${esc(c.id)}">刪除</button>`;
  // 5：到期但還沒拆過的膠囊放最上面，是一個信封，點了才拆開（拆開的動畫）；這次打開才拆的信也留在最上面
  const unwrapped = capUnwrapped(),
    fresh = store.capsules
      .filter((c) => c.openDate <= tk && (!unwrapped.has(c.id) || capJustOpen.has(c.id)))
      .sort((a, b) => b.openDate.localeCompare(a.openDate)),
    freshIds = new Set(fresh.map((c) => c.id));
  const letter = (c) => {
    if (c.hasPh && !capPhLoaded.has(c.id)) loadCapPhotos(c.id);
    const cps = capPhotos.filter((p) => p.entry === "cap_" + c.id).sort(byAt),
      phHtml = cps.length
        ? `<div class="cap-photos">${cps
            .map(
              (p) =>
                `<button type="button" class="cap-ph" data-open="${esc(p.id)}" data-caplist="${esc(c.id)}" aria-label="${esc(p.by)} 的照片"><img src="${p.th}" alt="" loading="lazy" decoding="async"></button>`,
            )
            .join("")}</div>`
        : "";
    return (
      `<article class="cap-letter${capJustOpen.has(c.id) ? " just-open" : ""}" data-cap="${esc(c.id)}"><header><span>${ymd(c.openDate)} 打開</span>${del(c)}</header>` +
      `<p class="letter">${esc(c.text)}</p>${phHtml}<footer>— ${esc(nameOf(c.by))}，寫於 ${esc(ymd(dayOf(c.at)))}</footer></article>`
    );
  };
  $("capNew").innerHTML = fresh
    .map((c) =>
      unwrapped.has(c.id)
        ? letter(c)
        : `<button type="button" class="cap-env" data-unwrap="${esc(c.id)}" aria-label="拆開${esc(nameOf(c.by))}的膠囊">` +
          `<span class="env-back"></span><span class="env-flap"></span><span class="env-seal">${ico("heart")}</span>` +
          `<span class="env-txt"><b>${esc(nameOf(c.by))}寫給你們的信到了</b><small>${ymd(c.openDate)}${c.hasPh ? ` · 附了 ${c.hasPh} 張照片` : ""} · 點一下拆開</small></span></button>`,
    )
    .join("");
  $("capNew")
    .querySelectorAll("[data-unwrap]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          if (b.classList.contains("opening")) return;
          const id = b.dataset.unwrap;
          b.classList.add("opening");
          haptic(30);
          setTimeout(() => {
            capJustOpen.add(id);
            lsSet(CAP_UNWRAP_KEY, JSON.stringify([...capUnwrapped(), id].slice(-200)));
            markCapsSeen([id]);
            renderCapNudge();
            renderCapsules();
            const el = $("capNew").querySelector(`[data-cap="${CSS.escape(id)}"]`);
            if (el) confettiBurst(el, 18);
          }, 720);
        }),
    );
  armDelete($("capNew"), "capsules");
  const opened = store.capsules
    .filter((c) => c.openDate <= tk && !freshIds.has(c.id))
    .sort((a, b) => b.openDate.localeCompare(a.openDate));
  const sealed = store.capsules.filter((c) => c.openDate > tk).sort((a, b) => a.openDate.localeCompare(b.openDate));
  // 已經打開的像一封信；封存中的只看得到鎖頭、倒數和打開的日子
  box.innerHTML =
    (sealed.length ? `<h4 class="rv-month">封存中 · ${sealed.length} 顆</h4>` : "") +
    sealed
      .map((c) => {
        const left = Math.round((fromKey(c.openDate) - today()) / 864e5);
        return (
          `<article class="cap-sealed"><i class="set-ic" style="--ic:#30b0c7">${ico("lock")}</i>` +
          `<div class="cap-info"><b>還有 <span class="num">${left}</span> 天</b><small>${ymd(c.openDate)} 打開${c.hasPh ? ` · 附 ${c.hasPh} 張照片` : ""}</small><small>${esc(nameOf(c.by))}寫於 ${esc(ymd(dayOf(c.at)))}</small></div>${del(c)}</article>`
        );
      })
      .join("") +
    (opened.length ? `<h4 class="rv-month">已經打開 · ${opened.length} 顆</h4>` : "") +
    opened.map(letter).join("");
  armDelete(box, "capsules");
  [$("capNew"), box].forEach((wrap) =>
    wrap.querySelectorAll("[data-caplist]").forEach(
      (b) =>
        (b.onclick = () => {
          const cid = b.dataset.caplist,
            ids = capPhotos
              .filter((p) => p.entry === "cap_" + cid)
              .sort(byAt)
              .map((p) => p.id);
          openPhoto(b.dataset.open, ids);
        }),
    ),
  );
}
// 打開日期的快速選項：一個月後、半年後、一年後、下次週年；跟選到的日期一樣的那顆會亮起來
function capPreset(v) {
  const t = today(),
    d =
      v === "1m"
        ? new Date(t.getFullYear(), t.getMonth() + 1, t.getDate())
        : v === "6m"
          ? new Date(t.getFullYear(), t.getMonth() + 6, t.getDate())
          : v === "1y"
            ? new Date(t.getFullYear() + 1, t.getMonth(), t.getDate())
            : nextAnniv();
  return key(d);
}
function syncCapChips() {
  const v = $("capDate").value;
  $("capChips")
    .querySelectorAll("[data-capin]")
    .forEach((c) => c.setAttribute("aria-pressed", String(capPreset(c.dataset.capin) === v)));
}
$("capChips").addEventListener("click", (ev) => {
  const c = ev.target.closest("[data-capin]");
  if (!c) return;
  $("capDate").value = capPreset(c.dataset.capin);
  sliderTick();
  syncCapChips();
  saveCapDraft();
});
const CAP_DRAFT_KEY = "love-base-cap-draft";
function saveCapDraft() {
  const text = $("capText").value,
    openDate = $("capDate").value;
  if (text.trim()) lsSet(CAP_DRAFT_KEY, JSON.stringify({ text, openDate }));
  else lsDel(CAP_DRAFT_KEY);
}
function restoreCapDraft() {
  const d = lsJson(CAP_DRAFT_KEY);
  if (!d || !d.text) return;
  $("capText").value = d.text;
  if (d.openDate && d.openDate > key(today())) $("capDate").value = d.openDate;
  grow($("capText"));
}
$("capText").addEventListener("input", saveCapDraft);
$("capDate").addEventListener("change", () => {
  saveCapDraft();
  syncCapChips();
});
// 時光膠囊附照片（最多 3 張）
let capPendingFiles = [];
function renderCapPending() {
  const pre = $("capPhPre"),
    btn = $("capPhBtn");
  pre.querySelectorAll("img").forEach((im) => {
    if (im.dataset.u) URL.revokeObjectURL(im.dataset.u);
  });
  if (!capPendingFiles.length) {
    pre.hidden = true;
    pre.innerHTML = "";
    btn.hidden = false;
    return;
  }
  pre.hidden = false;
  btn.hidden = capPendingFiles.length >= 3;
  pre.innerHTML = capPendingFiles
    .map((f, i) => {
      const u = URL.createObjectURL(f);
      return `<span class="cap-pre-i"><img src="${u}" data-u="1" alt=""><button type="button" class="cap-pre-x" data-caprm="${i}" aria-label="移除這張照片">${ico("x")}</button></span>`;
    })
    .join("");
  pre.querySelectorAll("[data-caprm]").forEach(
    (b) =>
      (b.onclick = () => {
        capPendingFiles.splice(+b.dataset.caprm, 1);
        renderCapPending();
      }),
  );
}
$("capPhBtn").onclick = () => {
  if (!db) return toast("連上伺服器才能附照片");
  $("capPhFile").value = "";
  $("capPhFile").click();
};
$("capPhFile").onchange = (ev) => {
  const fs = [...(ev.target.files || [])].filter((f) => f.type.startsWith("image/"));
  if (!fs.length) return;
  const room = 3 - capPendingFiles.length;
  if (fs.length > room) toast("一顆膠囊最多附 3 張照片");
  capPendingFiles = capPendingFiles.concat(fs.slice(0, room));
  renderCapPending();
};
$("capForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const text = $("capText").value.trim(),
    openDate = $("capDate").value,
    btn = $("capSave");
  if (!text || !openDate) return;
  if (openDate <= key(today())) {
    $("capMsg").textContent = "打開的日期要選明天以後";
    return;
  }
  $("capMsg").textContent = "";
  const files = db ? capPendingFiles.slice(0, 3) : [];
  const doc = { text, openDate, by: myName(), at: nowIso() };
  if (files.length) doc.hasPh = files.length;
  const capId = db ? db.collection("done").doc().id : "l" + Date.now() + Math.random().toString(36).slice(2, 6);
  btn.disabled = true;
  if (!store.capsules.find((x) => x.id === capId)) store.capsules.push({ id: capId, ...doc });
  if (!db) saveLocal();
  renderAll();
  try {
    let synced = true;
    if (db) synced = await commit(xRef("capsules", capId).set(doc));
    if (files.length && db) {
      $("capMsg").textContent = "正在封存照片…";
      const tk = key(today()),
        items = [];
      for (const f of files) {
        items.push(await savePhoto(f, tk, { entry: "cap_" + capId }));
      }
      settlePhotos(items, "膠囊裡有照片沒傳上去");
      $("capMsg").textContent = "";
    }
    lsDel(CAP_DRAFT_KEY);
    $("capText").value = "";
    grow($("capText"));
    capPendingFiles = [];
    renderCapPending();
    saveToast(files.length ? `封存好了（含 ${files.length} 張照片） ⏳` : "封存好了 ⏳", synced);
    notifyPartner(
      "⏳ 時光膠囊",
      `${myName()}封存了一顆寫給未來的時光膠囊${files.length ? `（附了 ${files.length} 張照片）` : ""}`,
      "#capsule",
      "cap-new",
    );
  } catch (e) {
    const i = store.capsules.findIndex((x) => x.id === capId);
    if (i >= 0) store.capsules.splice(i, 1);
    renderAll();
    $("capMsg").textContent = "";
    toast(NOSAVE);
  } finally {
    btn.disabled = false;
  }
});

// 回憶：一週前、一個月前、歷年的今天（主頁顯示小按鈕，點了跳到「回憶 → 回顧」）
function onThisDayHits() {
  const t = today(),
    m = new Date(t.getFullYear(), t.getMonth() - 1, t.getDate());
  const slots = [];
  for (let yr = t.getFullYear() - 1; yr >= LOVE_START.getFullYear(); yr--) {
    const y = new Date(yr, t.getMonth(), t.getDate()),
      diff = t.getFullYear() - yr;
    if (y.getDate() === t.getDate() && y >= LOVE_START)
      slots.push([diff === 1 ? "一年前的今天" : `${diff} 年前的今天`, y]);
  }
  slots.push(["一個月前的今天", m.getDate() === t.getDate() && m], ["一週前的今天", addDays(t, -7)]);
  const allPh = calAllPhotos();
  return slots
    .filter((x) => x[1])
    .map(([label, d]) => {
      const k = key(d);
      loadCalPhotos(k.slice(0, 7));
      const es = entries.filter((e) => e.date === k).sort(byAt),
        ps = allPh.filter((p) => p.date === k);
      return [label, k, es, ps];
    })
    .filter(([, , es, ps]) => es.length || ps.length);
}
function renderOnThisDay() {
  const hits = onThisDayHits(),
    title = hits.length === 1 ? hits[0][0] : "那年的今天",
    n = hits.reduce((s, [, , es, ps]) => s + es.length + ps.length, 0),
    sub = !hits.length
      ? "尚無紀錄"
      : hits.length === 1
        ? `${hits[0][1]} · ${n} 則`
        : `${hits.map((h) => h[0].replace("的今天", "")).join("、")} · ${n} 則`;
  $("otdTitle").innerHTML = `${title}<span class="pop-n">${sub}</span>`;
  // 每一段：「一個月前的今天 · 10/30（五）」、照片、每篇日記只放最有代表性的一句（雙色泡泡＋幸福指數）、「看這一天」
  const wd = (k) => {
    const d = fromKey(k);
    return `${d.getMonth() + 1}/${d.getDate()}（${"日一二三四五六"[d.getDay()]}）`;
  };
  const line = (e) => e.say || e.mood || e.funny || e.food || e.s1 || e.s2 || "";
  $("otdBody").innerHTML = hits.length
    ? hits
        .map(
          ([label, k, es, ps]) =>
            `<article class="otd-sec"><header><b>${label}</b><span>${wd(k)}</span></header>` +
            `${
              ps.length
                ? `<div class="wall-grid">${ps
                    .slice(0, 6)
                    .map((p) => photoBtn(p, ""))
                    .join("")}</div>`
                : ""
            }` +
            es
              .map(
                (e) =>
                  `<div class="rv-b ${e.by === NAMES[0] ? "ice" : e.by === NAMES[1] ? "leaf" : ""}">` +
                  `<div class="rv-who">${avatar(e.by)}${esc(nameOf(e.by))}${e.happy ? `<span class="otd-h">${ico("star")}${esc(e.happy)}/10</span>` : ""}</div>` + // esc-ok: avatar() 只依名字挑圖示
                  `${line(e) ? `<p class="otd-p">${escLink(line(e))}</p>` : ""}</div>`,
              )
              .join("") +
            `<button type="button" class="btn ghost small otd-go" data-otdday="${esc(k)}">${ico("calendar")}看這一天${ico("chevR")}</button></article>`,
        )
        .join("")
    : '<div class="empty">一週前、一個月前、一年前的今天寫過日記或傳過照片，就會出現在這裡。</div>';
  $("otdBody")
    .querySelectorAll("[data-otdday]")
    .forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.otdday;
          closePop("otdPop");
          setTimeout(() => openDay(k), 60);
        }),
    );
}
function renderTodayFlashback() {
  const btn = $("otdBtn");
  if (!btn) return;
  const hits = onThisDayHits();
  btn.querySelector("span").textContent = hits.length ? hits[0][0] : "一週前的今天";
}
$("otdBtn").onclick = () => {
  renderOnThisDay();
  openPop("otdPop");
};
// 幸福指數曲線：可切換 7 天／30 天／90 天／全部；超過 60 天改成每週平均，線條用平滑曲線
let hRange = lsGet("love-base-hrange") || "30";
function smoothPath(P) {
  if (P.length < 3) return "M" + P.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L");
  // 單調三次曲線：不會衝過最高、最低點
  const n = P.length,
    d = [],
    m = [];
  for (let k = 0; k < n - 1; k++) d.push((P[k + 1][1] - P[k][1]) / (P[k + 1][0] - P[k][0] || 1));
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let k = 1; k < n - 1; k++) m[k] = d[k - 1] * d[k] <= 0 ? 0 : (d[k - 1] + d[k]) / 2;
  let s = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
  for (let k = 0; k < n - 1; k++) {
    const h = (P[k + 1][0] - P[k][0]) / 3;
    s += `C${(P[k][0] + h).toFixed(1)},${(P[k][1] + m[k] * h).toFixed(1)} ${(P[k + 1][0] - h).toFixed(1)},${(P[k + 1][1] - m[k + 1] * h).toFixed(1)} ${P[k + 1][0].toFixed(1)},${P[k + 1][1].toFixed(1)}`;
  }
  return s;
}
function renderChart() {
  const box = $("hChart"),
    t = today(),
    fmt = (d) => d.getMonth() + 1 + "/" + d.getDate();
  const happyByDay = new Map();
  entries.forEach((e) => {
    if (!e.happy) return;
    if (!happyByDay.has(e.date)) happyByDay.set(e.date, []);
    happyByDay.get(e.date).push(+e.happy);
  });
  const allKeys = [...happyByDay.keys()].sort(),
    first = allKeys.length ? new Date(allKeys[0] + "T00:00:00") : t,
    span = Math.max(1, Math.round((t - first) / 864e5) + 1),
    want = hRange === "all" ? span : +hRange || 30,
    nDays = Math.min(want, span),
    weekly = nDays > 60,
    start = addDays(t, 1 - nDays),
    avg = (v) => v.reduce((a, b) => a + b, 0) / v.length;
  let pts = [];
  if (weekly) {
    const wk = new Map();
    for (let k = 0; k < nDays; k++) {
      const d = addDays(start, k),
        v = happyByDay.get(key(d));
      if (!v) continue;
      const w = Math.floor(k / 7);
      if (!wk.has(w)) wk.set(w, { d, vs: [] });
      wk.get(w).vs.push(...v);
    }
    pts = [...wk.entries()].map(([w, o]) => ({ i: w * 7 + 3, d: o.d, v: avg(o.vs), week: true }));
  } else
    for (let k = 0; k < nDays; k++) {
      const d = addDays(start, k),
        v = happyByDay.get(key(d));
      if (v) pts.push({ i: k, d, v: avg(v) });
    }
  $("hTitle").textContent = weekly ? "幸福指數 · 每週平均" : "幸福指數";
  $("hMean").textContent = "";
  if (pts.length < 2) {
    box.innerHTML = '<div class="empty">至少兩天的日記有打幸福指數，就會畫出曲線。</div>';
    return;
  }
  const W = Math.max(280, box.clientWidth || 640),
    H = 190,
    L = 24,
    R = 12,
    T = 14,
    B = 24,
    last = Math.max(1, nDays - 1);
  const x = (i) => L + 6 + (Math.min(i, last) / last) * (W - L - R - 12),
    y = (v) => T + ((10 - v) / 9) * (H - T - B),
    P = pts.map((p) => [x(p.i), y(p.v)]),
    line = smoothPath(P),
    area = `${line}L${P[P.length - 1][0].toFixed(1)},${H - B}L${P[0][0].toFixed(1)},${H - B}Z`,
    mean = avg(pts.map((p) => p.v)),
    showDots = pts.length <= 16,
    mid = addDays(start, Math.round(last / 2));
  $("hMean").textContent = "平均 " + Math.round(mean * 10) / 10;
  box.innerHTML =
    `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="幸福指數曲線"><defs>` +
    `<linearGradient id="hGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" style="stop-color:var(--pink);stop-opacity:.38"/><stop offset="55%" style="stop-color:color-mix(in srgb,var(--pink) 50%,var(--gold));stop-opacity:.14"/><stop offset="100%" style="stop-color:var(--gold);stop-opacity:0"/></linearGradient>` +
    `<linearGradient id="hStroke" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" style="stop-color:var(--pink)"/><stop offset="100%" style="stop-color:color-mix(in srgb,var(--pink) 45%,var(--gold))"/></linearGradient></defs>` +
    [1, 5, 10]
      .map(
        (v) =>
          `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`,
      )
      .join("") +
    `<line class="mean" x1="${L}" x2="${W - R}" y1="${y(mean).toFixed(1)}" y2="${y(mean).toFixed(1)}"/>` +
    `<text class="axis" x="${L + 6}" y="${H - 5}">${fmt(start)}</text>` +
    (nDays >= 7
      ? `<text class="axis" x="${x(Math.round(last / 2))}" y="${H - 5}" text-anchor="middle">${fmt(mid)}</text>`
      : "") +
    `<text class="axis" x="${W - R}" y="${H - 5}" text-anchor="end">今天</text>` +
    `<path class="area" d="${area}" fill="url(#hGrad)"/>` +
    `<path class="line" pathLength="1" d="${line}"/>` +
    // 10 分的日子：高點上放一顆小愛心
    pts
      .map((p, n) =>
        p.v >= 10
          ? `<path class="peak" style="--i:${n}" transform="translate(${(P[n][0] - 6).toFixed(1)} ${(P[n][1] - 17).toFixed(1)}) scale(.5)" d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"/>`
          : "",
      )
      .join("") +
    pts
      .map(
        (p, n) =>
          `<circle class="dot${showDots ? "" : " quiet"}${n === pts.length - 1 ? " end" : ""}" data-n="${n}" cx="${P[n][0].toFixed(1)}" cy="${P[n][1].toFixed(1)}" r="${showDots ? 4 : 3.5}"/>`,
      )
      .join("") +
    `</svg><button type="button" class="tip hint">${ico("pointer")}在曲線上左右滑，看每一天</button>`;
  const svg = box.querySelector("svg"),
    tip = box.querySelector(".tip");
  // 手指在曲線上左右滑（或滑鼠移過去），經過哪一天就顯示那天的分數；點提示就跳到月曆的那一天
  let picked = null;
  const pick = (ev) => {
    const r = svg.getBoundingClientRect(),
      px = ((ev.clientX - r.left) / r.width) * W;
    const p = pts.reduce((a, b) => (Math.abs(x(b.i) - px) < Math.abs(x(a.i) - px) ? b : a));
    if (p === picked) return;
    if (picked) sliderTick();
    picked = p;
    const n = pts.indexOf(p),
      v = Math.round(p.v * 10) / 10;
    tip.innerHTML = `${fmt(p.d)}${p.week ? " 那週" : ""} · 幸福指數 ${v}${ico("chevR")}`;
    tip.classList.remove("hint");
    svg.querySelectorAll(".dot").forEach((c) => c.classList.toggle("sel", +c.dataset.n === n));
    // 提示框跟著點走，但不超出卡片
    const bw = box.clientWidth,
      tw = tip.offsetWidth,
      cx = (P[n][0] / W) * bw;
    tip.style.left = Math.min(bw - tw / 2, Math.max(tw / 2, cx)) + "px";
  };
  svg.onpointerdown = (ev) => {
    pick(ev);
    try {
      svg.setPointerCapture(ev.pointerId);
    } catch (e) {}
  };
  svg.onpointermove = pick;
  tip.onclick = () => {
    if (!picked) return;
    openDay(key(picked.d));
  };
}
// 月度回顧的數字：卡片捲到畫面上時從 0 數上去（換月份也重數一次）
let statIO = null;
function statCount(box) {
  if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const run = () => {
    box.querySelectorAll("b[data-n]").forEach((b) => {
      const to = parseFloat(b.dataset.n),
        dec = /\./.test(b.dataset.n) ? 1 : 0,
        txt = b.firstChild;
      if (!(to > 0) || !txt || txt.nodeType !== 3) return;
      const t0 = performance.now();
      const step = (now) => {
        const k = Math.min(1, (now - t0) / 750);
        txt.nodeValue = (to * (1 - Math.pow(1 - k, 3))).toFixed(dec);
        if (k < 1) requestAnimationFrame(step);
        else b.classList.add("pop");
      };
      txt.nodeValue = (0).toFixed(dec);
      requestAnimationFrame(step);
    });
  };
  statIO?.disconnect();
  statIO = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) {
      statIO.disconnect();
      run();
    }
  });
  statIO.observe(box);
}
// 統計小卡：數字大、單位小，排在同一行
// 這個月還是 0 的格子：換成一句鼓勵的小字（只有這個月；以前的月份照樣顯示 0）
const STAT_HINT = {
  日記: "寫一篇吧",
  照片: "傳一張吧",
  一起完成: "今天一起",
  抽題過關: "抽一題吧",
  達成願望: "挑一個吧",
  想你: "想一下吧",
  抱抱: "抱一下吧",
  回應貼圖: "回應一下",
  平均幸福: "打個分數",
};
function statTile([label, v], hint) {
  const m = String(v).match(/^([\d.]+|—|-)\s*(.*)$/),
    num = m ? m[1] : String(v),
    unit = m ? m[2] : "";
  // 0 的格子調淡，有數字的才跳出來
  const zero = num === "0" || num === "—" || num === "-";
  if (zero && hint && STAT_HINT[label])
    return `<div class="stat zero hint"><span>${label}</span><em>${STAT_HINT[label]}</em></div>`;
  return `<div class="stat${zero ? " zero" : ""}"><span>${label}</span><b data-n="${esc(num)}">${esc(num)}${unit ? `<small>${esc(unit)}</small>` : ""}</b></div>`;
}
function renderMonth() {
  const pick = $("mPick"),
    keep = pick.value,
    cur = key(today()).slice(0, 7),
    months = bookMonths();
  pick.innerHTML = months.map((m) => `<option value="${m}">${m.replace("-", " 年 ")} 月</option>`).join("");
  pick.value = months.includes(keep) ? keep : cur;
  const m = pick.value,
    inR = (k) => String(k).startsWith(m),
    es = entries.filter((e) => inR(e.date)),
    ps = calAllPhotos().filter((p) => inR(p.date));
  loadCalPhotos(m);
  const { tiles, best } = bookSummaryData(es, ps, inR);
  const sh = tiles.map((t) => statTile(t, m === cur)).join("");
  if ($("mStats")._html !== sh) {
    $("mStats")._html = sh;
    $("mStats").innerHTML = sh;
    statCount($("mStats"));
  }
  // 年度回顧「我們的 2026」：今年（1 月時也放去年）有日記或照片就放按鈕
  const ty = today().getFullYear(),
    yrs = [ty, ty - 1].filter(
      (y) => y >= LOVE_START.getFullYear() && entries.some((e) => String(e.date).startsWith(y + "-")),
    );
  const yh = yrs
    .map(
      (y) =>
        `<button class="btn rc-open yr-open" type="button" data-recapy="${y}">${ico("play")}我們的 ${y}・年度回顧</button>`,
    )
    .join("");
  if ($("yrRecap")._html !== yh) $("yrRecap").innerHTML = $("yrRecap")._html = yh;
  const funny = es.filter((e) => e.funny).slice(-3);
  $("mBest").innerHTML =
    (best
      ? `<p>${ico("star")}最幸福的一天：${esc(shortDate(best.date))}（${esc(best.happy)}/10）${esc(bookSay(best))}</p>`
      : "") +
      funny
        .map((e) => `<p>${ico("smile")}${esc(e.by || "")} ${esc(shortDate(e.date))}：${esc(e.funny)}</p>`)
        .join("") || '<p class="sub">這個月還沒有日記。</p>';
}
$("mPick").onchange = renderMonth;
window.addEventListener(
  "resize",
  debounce(() => {
    if ($("memories").classList.contains("open")) renderChart();
  }, 180),
);
function renderReviewsPast() {
  // 星期日當天的回顧已經顯示在卡片最上面，下面的「以前的回顧」就不再重複
  const tk = key(today()),
    days = [...new Set(store.reviews.map((r) => r.date))]
      .filter((d) => !(dow(today()) === 6 && d === tk))
      .sort()
      .reverse();
  $("reviewN").textContent = days.length ? `${days.length} 週` : "";
  if (!days.length) {
    $("reviewPast").innerHTML = '<div class="empty">星期日寫下這週回顧，就會收在這裡。</div>';
    return;
  }
  // 好讀的版面：依月份分組；每週標題是日期範圍＋「上週／N 週前」；兩個人的回顧是各自顏色的對話泡泡；下面一行小字是那週的日記和最幸福的一天
  const md = (x) => `${x.getMonth() + 1}/${x.getDate()}`,
    ago = (d) => {
      // 跟「這週的星期日」差幾週（回顧都寫在星期日）
      const sun = addDays(today(), 6 - dow(today())),
        n = Math.round((sun - fromKey(d)) / (7 * 864e5));
      return n <= 0 ? "這週" : n === 1 ? "上週" : `${n} 週前`;
    };
  let lastMonth = "";
  $("reviewPast").innerHTML = days
    .map((d) => {
      const end = fromKey(d),
        start = addDays(end, -6),
        from = key(start),
        mon = `${end.getFullYear()} 年 ${end.getMonth() + 1} 月`,
        es = entries.filter((e) => e.date >= from && e.date <= d),
        best = es.filter((e) => e.happy).sort((x, y) => y.happy - x.happy)[0],
        revs = store.reviews.filter((r) => r.date === d).sort(byAt),
        head = mon !== lastMonth ? `<h4 class="rv-month">${mon}</h4>` : "";
      lastMonth = mon;
      return (
        head +
        `<article class="rv-week"><header><b>${md(start)} – ${md(end)}</b><span>${ago(d)}</span></header>` +
        revs
          .map(
            (r) =>
              `<div class="rv-b ${r.by === NAMES[0] ? "ice" : r.by === NAMES[1] ? "leaf" : ""}">` +
              `<div class="rv-who">${avatar(r.by)}${esc(nameOf(r.by))}</div><p>${escLink(r.text)}</p></div>`, // esc-ok: avatar() 只依名字挑冰塊或葉子圖示，不會輸出名字本身
          )
          .join("") +
        (es.length
          ? `<div class="rv-meta">${ico("notebook")}${es.length} 篇日記${best ? `<span>${ico("star")}最幸福 ${md(fromKey(best.date))}（${esc(best.happy)}/10）</span>` : ""}</div>`
          : "") +
        `</article>`
      );
    })
    .join("");
}
// 回顧頁只剩幸福指數和月度回顧（一週前的今天、時光膠囊在功能表，每週回顧在月曆頁，各自打開時才畫）
function renderMemories() {
  renderChart();
  renderMonth();
}
let lastGachaKey = "";
// 回憶扭蛋機：今天頁「抽一個回憶」按下去，畫面正中間跳出一張卡，可以再抽或跳到那一天
// 浮在畫面正中間的卡片（回憶扭蛋機、時光膠囊）：點外面、右上角 ✕ 或按 Esc 關掉
// 打開卡片時在瀏覽紀錄記一筆（跟照片大圖一樣），手機的返回鍵就只會關掉卡片、不會離開這一頁
let popBacking = false;
const openPops = () => [...document.querySelectorAll(".pop-wrap:not([hidden]):not(.closing)")];
function openPop(id) {
  const pop = $(id);
  pop.classList.remove("closing");
  pop.hidden = false;
  requestAnimationFrame(() => pop.classList.add("show"));
  document.documentElement.classList.add("pop-lock");
  if (!(history.state && history.state.pop)) history.pushState({ pop: 1 }, "", location.hash);
}
// fromHistory：已經是按返回鍵或換頁造成的，不要再退一步瀏覽紀錄
function closePop(id, fromHistory = false) {
  const pops = id ? [$(id)] : openPops();
  pops.forEach((pop) => {
    if (!pop || pop.hidden || pop.classList.contains("closing")) return;
    pop.classList.add("closing");
    pop.classList.remove("show");
    const card = pop.querySelector(".pop-card");
    if (card) card.style.transition = card.style.transform = "";
    setTimeout(() => {
      if (!pop.classList.contains("closing")) return;
      pop.hidden = true;
      pop.classList.remove("closing");
      if (pop.id === "bookPop") {
        frameGo($("bookFrame"), "about:blank");
        if (bookNow.url) URL.revokeObjectURL(bookNow.url);
        bookNow = { m: "", html: "", url: "" };
      }
    }, 260);
  });
  if (!openPops().length) document.documentElement.classList.remove("pop-lock");
  if (fromHistory) return;
  // 等一下再看：如果是從功能表換到另一張卡片，就不退瀏覽紀錄
  setTimeout(() => {
    if (!openPops().length && history.state && history.state.pop) {
      popBacking = true;
      history.back();
    }
  }, 0);
}
// 今天頁的「功能表」：想你、一週前的今天、抽一個回憶、時光膠囊集中在一張卡片裡，點一格就關掉功能表、打開那個功能
$("menuBtn").onclick = () => {
  renderTodayFlashback();
  openPop("menuPop");
};
$("menuPop").addEventListener(
  "click",
  (ev) => {
    if (ev.target.closest(".tile")) closePop("menuPop");
  },
  true,
);
const closeGacha = () => closePop("gachaPop");
// 手機上卡片從底部滑上來：卡片捲到最上面時往下拉，拉夠遠（或拉得快）就關掉，不然彈回去
document.querySelectorAll(".pop-wrap .pop-card").forEach((card) => {
  const pop = card.closest(".pop-wrap");
  let y0 = null,
    t0 = 0,
    dy = 0,
    dragging = false;
  card.addEventListener(
    "touchstart",
    (ev) => {
      if (ev.touches.length > 1 || card.scrollTop > 0 || ev.target.closest("input,textarea,select,.wall-grid")) {
        y0 = null;
        return;
      }
      y0 = ev.touches[0].clientY;
      t0 = Date.now();
      dy = 0;
      dragging = false;
    },
    { passive: true },
  );
  card.addEventListener(
    "touchmove",
    (ev) => {
      if (y0 === null) return;
      dy = ev.touches[0].clientY - y0;
      if (!dragging) {
        if (dy < 6) {
          if (dy < -4) y0 = null; // 往上滑就是捲動卡片內容
          return;
        }
        dragging = true;
        card.style.transition = "none";
      }
      ev.preventDefault();
      card.style.transform = `translate3d(0,${Math.max(0, dy).toFixed(1)}px,0)`;
    },
    { passive: false },
  );
  const end = () => {
    if (y0 === null) return;
    y0 = null;
    if (!dragging) return;
    dragging = false;
    const fast = dy > 40 && dy / Math.max(1, Date.now() - t0) > 0.6;
    card.style.transition = "";
    if (dy > Math.min(140, card.offsetHeight * 0.3) || fast) closePop(pop.id);
    else card.style.transform = "";
  };
  card.addEventListener("touchend", end, { passive: true });
  card.addEventListener("touchcancel", end, { passive: true });
});
document.querySelectorAll(".pop-wrap").forEach((pop) => {
  pop.addEventListener("click", (ev) => {
    if (ev.target === pop || ev.target.closest("[data-popclose]")) closePop(pop.id);
  });
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") closePop();
});
$("gachaBtn").onclick = () => {
  openPop("gachaPop");
  drawGacha();
};
$("gachaAgain").onclick = drawGacha;
// 時光膠囊：打開時，已經到期的膠囊就算看過了（今天頁的提醒跟著消失）
function openCapsule() {
  capJustOpen.clear();
  renderCapsules();
  openPop("capPop");
  const tk = key(today()),
    ids = store.capsules.filter((c) => c.openDate <= tk).map((c) => c.id);
  if (ids.length) {
    markCapsSeen(ids);
    renderCapNudge();
  }
}
$("capBtn").onclick = openCapsule;

function drawGacha() {
  sliderTick();
  const pool = [],
    tk = key(today()),
    jumpBtn = (d) =>
      d
        ? `<button type="button" class="btn ghost small otd-go" data-gachaday="${esc(d)}">${ico("calendar")}看這一天${ico("chevR")}</button>`
        : "",
    // 多久以前＋那天是星期幾
    when = (d) => {
      if (!isDay(d)) return "";
      const x = fromKey(d),
        n = Math.round((today() - x) / 864e5),
        ago =
          n <= 0
            ? "今天"
            : n === 1
              ? "昨天"
              : n < 14
                ? `${n} 天前`
                : n < 60
                  ? `${Math.round(n / 7)} 週前`
                  : n < 365
                    ? `${Math.round(n / 30)} 個月前`
                    : `${Math.floor(n / 365)} 年前`;
      return `${ago}・${x.getMonth() + 1}/${x.getDate()}（${"日一二三四五六"[x.getDay()]}）`;
    },
    // 統一的卡片：彩色種類標籤＋多久以前、內容、看這一天
    card = (icon, color, label, d, body) =>
      `<article class="g-card"><header><span class="g-type" style="--ic:${color}">${ico(icon)}${label}</span><span class="g-when">${when(d)}</span></header>` +
      `${body}${jumpBtn(d)}</article>`,
    bubble = (by, text, extra = "") =>
      `<div class="rv-b ${by === NAMES[0] ? "ice" : by === NAMES[1] ? "leaf" : ""}"><div class="rv-who">${avatar(by)}${esc(nameOf(by))}${extra}</div>` + // esc-ok: avatar() 只依名字挑圖示
      `${text ? `<p class="otd-p">${escLink(text)}</p>` : ""}</div>`;
  entries.forEach((e) => {
    const text = e.say || e.mood || e.funny || e.food || e.s1 || e.s2 || "",
      phs = entryPhotos(e.id);
    if (text || phs.length)
      pool.push({
        k: "e:" + e.id,
        html: card(
          "notebook",
          "var(--pink)",
          "日記",
          e.date,
          `${phs.length ? `<div class="wall-grid">${phs.map((p) => photoBtn(p, "")).join("")}</div>` : ""}` +
            bubble(e.by, text, e.happy ? `<span class="otd-h">${ico("star")}${esc(e.happy)}/10</span>` : ""),
        ),
      });
  });
  calAllPhotos().forEach((p) => {
    pool.push({
      k: "p:" + p.id,
      html: card(
        "photo",
        "#30b0c7",
        "照片",
        p.date,
        `<div class="g-photo">${photoBtn(p, "")}</div>${p.cap ? `<p class="g-cap">「${esc(p.cap)}」</p>` : ""}`,
      ),
    });
  });
  store.rounds
    .filter((r) => pairOf(r.id).length >= need())
    .forEach((r) => {
      const d = roundDay(r);
      pool.push({
        k: "r:" + r.id,
        html: card(
          "dice",
          "#ff9f0a",
          "抽題問答",
          d,
          `<p class="g-q">${esc(r.q)}</p>` +
            pairOf(r.id)
              .map((x) => bubble(x.by, x.text))
              .join(""), // esc-ok: bubble() 裡面已經處理
        ),
      });
    });
  store.wishes
    .filter((w) => w.done)
    .forEach((w) => {
      const d = w.doneDate || dayOf(w.at);
      pool.push({
        k: "w:" + w.id,
        html: card("check", "#34c759", "一起做到的事", d, `<p class="g-big">${escLink(w.text)}</p>`),
      });
    });
  [...new Set(store.reviews.map((r) => r.date))].forEach((d) => {
    const revs = store.reviews.filter((r) => r.date === d).sort(byAt);
    pool.push({
      k: "v:" + d,
      html: card("calendar", "#5e5ce6", "每週回顧", d, revs.map((r) => bubble(r.by, r.text)).join("")),
    });
  });
  store.capsules
    .filter((c) => c.openDate <= tk)
    .forEach((c) => {
      pool.push({
        k: "c:" + c.id,
        html: card(
          "hourglass",
          "#30b0c7",
          "時光膠囊",
          c.openDate,
          `<p class="letter">${esc(c.text)}</p><p class="g-cap">${esc(nameOf(c.by))}寫於 ${esc(shortDate(dayOf(c.at)))}</p>`,
        ),
      });
    });
  if (!pool.length) {
    $("gachaBox").innerHTML = '<div class="empty">還沒有足夠的回憶可以抽，先去傳張照片或答一題抽題吧！</div>';
    return;
  }
  const cand = pool.length > 1 ? pool.filter((x) => x.k !== lastGachaKey) : pool;
  const pick = cand[Math.floor(Math.random() * cand.length)];
  lastGachaKey = pick.k;
  const gBox = $("gachaBox");
  gBox.innerHTML = pick.html;
  gBox.querySelectorAll("[data-gachaday]").forEach(
    (b) =>
      (b.onclick = () => {
        const d = b.dataset.gachaday;
        closeGacha();
        openDay(d);
      }),
  );
  gBox.classList.remove("gacha-pop");
  void gBox.offsetWidth;
  gBox.classList.add("gacha-pop");
}

// 月曆：照片牆只載入最近幾十張，所以看哪個月就另外抓那個月的照片
let calMonth = key(today()).slice(0, 7),
  calDay = key(today()),
  calPhotos = [],
  _allPh = null,
  _phRef = null,
  _calPhRef = null,
  _phLen = -1,
  _calPhLen = -1;
const calLoaded = new Set();
function calAllPhotos() {
  if (
    _allPh &&
    _phRef === photos &&
    _calPhRef === calPhotos &&
    _phLen === photos.length &&
    _calPhLen === calPhotos.length
  )
    return _allPh;
  const m = new Map();
  [...calPhotos, ...photos].forEach((p) => m.set(p.id, p));
  _phRef = photos;
  _calPhRef = calPhotos;
  _phLen = photos.length;
  _calPhLen = calPhotos.length;
  _allPh = [...m.values()];
  return _allPh;
}
const calFailed = new Set();
function loadCalPhotos(m) {
  if (!db || calLoaded.has(m)) return;
  calLoaded.add(m);
  calFailed.delete(m);
  db.collection("photos")
    .where("date", ">=", m + "-01")
    .where("date", "<=", m + "-31")
    .get()
    .then((s) => {
      const got = s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => !p.trashed),
        ids = new Set(s.docs.map((d) => d.id));
      putCapPhotos(got.filter(isCapPhoto));
      calPhotos = calPhotos.filter((p) => !ids.has(p.id)).concat(got.filter((p) => !isCapPhoto(p)));
      _entryMeta = null;
      renderVer++;
      renderOpen();
    })
    .catch(() => {
      calLoaded.delete(m);
      calFailed.add(m);
      if (navigator.onLine) toast("這個月的照片沒載到，連網後會自動重試");
    });
}
function retryFailedCalPhotos() {
  if (!calFailed.size || !navigator.onLine) return;
  const list = [...calFailed];
  calFailed.clear();
  list.forEach((m) => loadCalPhotos(m));
}
// 月曆上的特別日子（到了才顯示）：週年、在一起的里程碑、生日、七夕、每月紀念日
const MILE_DAYS = [30, 50, 100, 200, 300, 500, 520, 600, 700, 800, 900, 1000, 1314];
const LUNAR = (() => {
  try {
    return new Intl.DateTimeFormat("zh-TW-u-ca-chinese", { month: "numeric", day: "numeric" });
  } catch (e) {
    return null;
  }
})();
function isQixi(dt) {
  if (!LUNAR) return false;
  const p = LUNAR.formatToParts(dt);
  return p.find((x) => x.type === "month")?.value === "7" && p.find((x) => x.type === "day")?.value === "7";
}
function calSpecial(k) {
  return k > key(today()) ? null : specialOf(k);
}
function specialOf(k) {
  const dt = fromKey(k),
    n = Math.round((dt - LOVE_START) / 864e5) + 1;
  if (n < 1) return null;
  const sameDay = dt.getDate() === LOVE_START.getDate();
  if (n > 1 && sameDay && dt.getMonth() === LOVE_START.getMonth()) {
    return { emo: "🎉", text: `${dt.getFullYear() - LOVE_START.getFullYear()} 週年` };
  }
  if (MILE_DAYS.includes(n) || (n >= 100 && n % 100 === 0)) return { emo: "🎊", text: `在一起第 ${n} 天` };
  const bd = NAMES.filter((who) => {
    const b = bdayOf(who);
    return b && b.m === dt.getMonth() + 1 && b.d === dt.getDate();
  });
  if (bd.length) return { emo: "🎂", text: bd.join("、") + "的生日" };
  if (isQixi(dt)) return { emo: "🎋", text: "七夕情人節" };
  if (n > 1 && sameDay) {
    const months = (dt.getFullYear() - LOVE_START.getFullYear()) * 12 + dt.getMonth() - LOVE_START.getMonth();
    return { emo: "💝", text: `在一起滿 ${months} 個月` };
  }
  return null;
}
/* ===== 回憶月曆與回顧 ===== */
function renderCalendar() {
  loadCalPhotos(calMonth);
  $("diaryN").textContent = `${entries.length} 篇`;
  const [y, m] = calMonth.split("-").map(Number),
    t = today(),
    tk = key(t),
    cur = tk.slice(0, 7);
  const offset = dow(new Date(y, m - 1, 1)),
    count = new Date(y, m, 0).getDate(),
    ps = calAllPhotos(),
    diaryDays = new Set(entries.map((e) => e.date)),
    photoDays = new Set(ps.map((p) => p.date)),
    together = new Set(togetherDays());
  const earliest = [key(LOVE_START).slice(0, 7), ...entries.map((e) => String(e.date).slice(0, 7))].sort()[0];
  $("calTitle").textContent = `${y} 年 ${m} 月`;
  $("calToday").hidden = calMonth === cur && calDay === tk;
  $("calPrev").disabled = calMonth <= earliest;
  const lastPlanMonth = store.dates.reduce(
    (a, d) => (isDay(d.date) && d.date.slice(0, 7) > a ? d.date.slice(0, 7) : a),
    cur,
  );
  // 未來的月份也可以翻（最多到一年後），點還沒到的日子可以直接排約會
  const yearOut = key(addDays(today(), 365)).slice(0, 7);
  $("calNext").disabled = calMonth >= (lastPlanMonth > yearOut ? lastPlanMonth : yearOut);
  const missMap = missDays(),
    happyMode = calHappy(),
    hp = new Map();
  // 2：幸福指數模式：每天兩個人日記幸福指數的平均（1～10）
  if (happyMode)
    entries.forEach((e) => {
      if (!e.happy || !String(e.date).startsWith(calMonth)) return;
      const v = hp.get(e.date) || [0, 0];
      v[0] += +e.happy;
      v[1]++;
      hp.set(e.date, v);
    });
  $("calGrid").classList.toggle("happy", happyMode);
  $("calGrid").parentElement.classList.toggle("happy-mode", happyMode);
  let h = "<span></span>".repeat(offset);
  for (let d = 1; d <= count; d++) {
    const k = calMonth + "-" + pad(d),
      hv = hp.get(k),
      avg = hv ? hv[0] / hv[1] : 0;
    const marks = [
      [diaryDays.has(k), "diary", "日記"],
      [photoDays.has(k), "photo", "照片"],
      [together.has(k), "task", "一起完成"],
      [datesOn(k).length > 0, "plan", "約會"],
      [missMap.has(k), "miss", "想你"],
    ].filter((x) => x[0]);
    const sp = calSpecial(k),
      isToday = k === tk,
      both = isToday && together.has(k),
      doneBy = isToday && !both ? [...whoDid(dayRecords().get(k) || { diary: [], photo: [] })] : [],
      half = doneBy.length > 0,
      who = (n) => (n === myName() ? "我" : n),
      halfText = half
        ? `，${doneBy.map(who).join("、")}已完成、等${NAMES.filter((n) => !doneBy.includes(n))
            .map(who)
            .join("、")}`
        : "";
    h +=
      `<button type="button" data-d="${k}" class="${marks.length ? "has" : ""} ${isToday ? "today" : ""}` +
      `${both ? " both" : ""}${half ? " half" : ""}${!isToday && together.has(k) ? " tg" : ""}${sp ? " special" : ""}" aria-pressed="${k === calDay}"` +
      ` aria-label="${isToday ? "今天，" : ""}${m} 月 ${d} 日${halfText}${sp ? "，" + esc(sp.text) : ""}` +
      `${marks.length ? "，有" + marks.map((x) => x[2]).join("、") : ""}" ${sp ? `title="${esc(sp.text)}"` : ""}` +
      `${k > tk && !datesOn(k).length ? ' data-later=""' : ""}` +
      `${avg ? ` style="--hp:${((avg - 1) / 9).toFixed(2)}" data-hp="${avg.toFixed(1)}"` : ""}>` +
      `${sp ? `<span class="cal-sp" aria-hidden="true">${emoIco(sp.emo)}</span>` : ""}${d}` +
      // 兩個人都完成的日子整格填滿粉紅（不畫愛心），點點照常畫，跟下面的圖例對得上
      `<span class="dots">${marks.map((x) => `<i class="d-${x[1]}"></i>`).join("")}</span>` +
      `</button>`;
  }
  $("calGrid").innerHTML = h;
  $("calGrid")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          const same = calDay === b.dataset.d;
          calDay = same ? null : b.dataset.d;
          renderCalendar();
          if (same) $("diaryMore").open = true;
        }),
    );
  renderCalDetail();
}
function renderCalDetail() {
  const box = $("calDetail"),
    k = calDay;
  if (!k) {
    if (replyTo && replyTo.where === "cal") closeReply();
    box.innerHTML = "";
    return;
  }
  // 3：幸福指數模式：點一天，最上面先寫兩個人當天的分數
  const hs = calHappy() ? entries.filter((e) => e.date === k && e.happy).sort(byAt) : [],
    // 兩個小角色並排，頭上頂著當天的分數，下面一條小長條（滿分 10）
    hpLine = hs.length
      ? `<div class="cal-hp">${NAMES.map((n) => {
          const v = hs.filter((e) => e.by === n).map((e) => +e.happy),
            sc = v.length ? Math.max(...v) : 0;
          return (
            `<div class="hp-pal${sc ? "" : " none"}"><b class="num">${sc ? esc(sc) : "–"}</b>${face(n, { mood: sc >= 8 ? "happy" : sc && sc <= 3 ? "sad" : "normal" })}` +
            `<span>${esc(n)}</span><i class="hp-bar"><i style="width:${sc * 10}%"></i></i></div>`
          );
        }).join("")}</div>`
      : "";
  box.innerHTML = hpLine + dayDetailHtml(k, "cal");
  bindEntryActs(box, "cal");
}
// 某一天的全部紀錄（月曆下面、「看這一天」的浮動卡片共用）：約會、一起做到的事、膠囊、照片、抽題、回顧、日記
function dayDetailHtml(k, where) {
  const dt = fromKey(k),
    label = `${dt.getMonth() + 1}/${dt.getDate()}（${"日一二三四五六"[dt.getDay()]}）`,
    tk = key(today());
  const es = entries.filter((e) => e.date === k).sort(byAt),
    ps = calAllPhotos().filter((p) => p.date === k && !p.entry),
    ws = store.wishes.filter((w) => w.done && w.doneDate === k),
    rs = store.rounds.filter((r) => roundDay(r) === k && pairOf(r.id).length >= need()).sort(byAt),
    revs = store.reviews.filter((r) => r.date === k).sort(byAt),
    caps = store.capsules.filter((c) => c.openDate === k && c.openDate <= tk),
    pls = datesOn(k),
    mo = missDays().get(k) || {},
    miss = Object.entries(mo).filter(([, c]) => c > 0);
  if (
    !es.length &&
    !ps.length &&
    !ws.length &&
    !rs.length &&
    !revs.length &&
    !caps.length &&
    !pls.length &&
    !miss.length
  )
    return k > tk
      ? `<div class="empty cal-future">${label} 還沒到<button class="btn" type="button" data-plandate="${esc(k)}">${ico("calendar")}在這天排約會</button></div>`
      : `<div class="empty">${label} 還沒有紀錄。</div>`;
  const head = pls.length || ws.length || caps.length || ps.length || miss.length;
  return (
    (head || where === "cal"
      ? `<article class="entry">${where === "cal" ? `<header><b>${label}</b></header>` : ""}` +
        `${pls.map((d) => `<div class="cal-date"><b>${d.done ? "約會" : "約好要約會"}${d.title ? "：" + esc(d.title) : ""}</b>${stopsHtml(d)}</div>`).join("")}` +
        `${ws.map((w) => `<div class="cal-tag cal-ok">${ico("check")}<span>一起做到了：${esc(w.text)}</span></div>`).join("")}` +
        `${caps.map((c) => `<div class="cal-tag cal-cap">${ico("hourglass")}<span>打開時光膠囊（${esc(nameOf(c.by))}）：${esc(c.text)}</span></div>`).join("")}` +
        `${miss.length ? `<div class="cal-miss">${miss.map(([n, c]) => `<span>${face(n, { mood: "love" })}${esc(n)}想${esc(NAMES.find((x) => x !== n) || "對方")} <b>${c}</b> 次</span>`).join("")}</div>` : ""}` +
        `${ps.length ? `<div class="wall-grid">${ps.map((p) => photoBtn(p, "")).join("")}</div>` : ""}</article>`
      : "") +
    rs
      .map(
        (r) =>
          `<article class="entry"><header><b>${esc(r.q)}</b></header>` +
          `<dl>${pairOf(r.id)
            .map((a) => `<dt>${esc(nameOf(a.by))}</dt><dd>${esc(a.text)}</dd>`)
            .join("")}</dl></article>`,
      )
      .join("") +
    (revs.length
      ? `<article class="entry"><header><b>這週回顧</b></header>` +
        `<dl>${revs.map((r) => `<dt>${esc(nameOf(r.by))}</dt><dd>${esc(r.text)}</dd>`).join("")}</dl></article>`
      : "") +
    es.map((e) => diaryCard(e, where)).join("")
  );
}
// 「看這一天」：不跳到月曆，直接在畫面正中間跳出那一天的紀錄
let dayPopKey = "";
function renderDayPop() {
  if (!dayPopKey) return;
  const dt = fromKey(dayPopKey),
    box = $("dayPopBody");
  $("dayPopT").textContent =
    `${dt.getFullYear() === today().getFullYear() ? "" : dt.getFullYear() + "/"}${dt.getMonth() + 1}/${dt.getDate()}（${"日一二三四五六"[dt.getDay()]}）`;
  box.innerHTML = dayDetailHtml(dayPopKey, "pop");
  bindEntryActs(box, "pop");
}
function openDay(k) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(k || ""))) return;
  dayPopKey = k;
  renderDayPop();
  loadCalPhotos(k.slice(0, 7));
  openPop("dayPop");
  $("dayPop").querySelector(".pop-card").scrollTop = 0;
}
// 月曆顯示「紀錄」（點點）或「幸福指數」（每天依兩個人的平均上色）；記在這台手機
function calHappy() {
  return lsGet("love-base-cal-mode") === "happy";
}
function shiftCal(n) {
  const [y, m] = calMonth.split("-").map(Number);
  calMonth = key(new Date(y, m - 1 + n, 1)).slice(0, 7);
  calDay = calMonth === key(today()).slice(0, 7) ? key(today()) : null;
  renderCalendar();
}
bindSeg(
  "calMode",
  "love-base-cal-mode",
  () => (calHappy() ? "happy" : "rec"),
  () => setTimeout(renderCalendar),
);
$("calPrev").onclick = () => shiftCal(-1);
$("calNext").onclick = () => shiftCal(1);
// 在月曆格子上左右滑：換上／下個月（月曆跟著手指滑，放開滑出去、新的一個月從另一邊滑進來）
(() => {
  const g = $("calGrid");
  let x0 = null,
    y0 = 0,
    dx = 0,
    axis = "",
    t0 = 0;
  g.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return (x0 = null);
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      dx = 0;
      axis = "";
      t0 = Date.now();
      g.style.transition = "none";
    },
    { passive: true },
  );
  // 移動、放開聽在整個頁面上：滑到一半月曆格子剛好重畫（手指下的那格被換掉），手勢也不會斷掉
  addEventListener(
    "touchmove",
    (e) => {
      if (x0 === null) return;
      const mx = e.touches[0].clientX - x0,
        my = e.touches[0].clientY - y0;
      if (!axis) {
        if (Math.hypot(mx, my) < 10) return;
        axis = Math.abs(mx) > Math.abs(my) * 1.2 ? "x" : "y";
      }
      if (axis !== "x") return;
      e.preventDefault();
      const can = mx < 0 ? !$("calNext").disabled : !$("calPrev").disabled;
      dx = mx;
      g.style.transform = `translate3d(${(can ? mx : mx * 0.2).toFixed(1)}px,0,0)`;
      g.style.opacity = can ? String(Math.max(0.4, 1 - Math.abs(mx) / 500)) : "";
    },
    { passive: false },
  );
  const end = () => {
    if (x0 === null) return;
    x0 = null;
    if (axis !== "x") return;
    const dir = dx < 0 ? 1 : -1,
      can = dir > 0 ? !$("calNext").disabled : !$("calPrev").disabled,
      fast = Math.abs(dx) > 40 && Math.abs(dx) / Math.max(1, Date.now() - t0) > 0.4,
      go = can && (Math.abs(dx) > g.offsetWidth * 0.25 || fast);
    if (!go) {
      g.style.transition = "transform .25s cubic-bezier(.22,1.22,.36,1),opacity .2s";
      g.style.transform = g.style.opacity = "";
      return;
    }
    sliderTick();
    g.style.transition = "transform .14s ease-in,opacity .14s ease-in";
    g.style.transform = `translate3d(${-dir * g.offsetWidth * 0.5}px,0,0)`;
    g.style.opacity = "0";
    setTimeout(() => {
      shiftCal(dir);
      g.style.transition = "none";
      g.style.transform = `translate3d(${dir * g.offsetWidth * 0.4}px,0,0)`;
      void g.offsetWidth;
      g.style.transition = "transform .24s cubic-bezier(.22,1,.36,1),opacity .2s";
      g.style.transform = g.style.opacity = "";
    }, 140);
  };
  addEventListener("touchend", end, { passive: true });
  addEventListener("touchcancel", end, { passive: true });
})();
$("calToday").onclick = () => {
  const tk = key(today());
  calMonth = tk.slice(0, 7);
  calDay = tk;
  renderCalendar();
};

// 加到主畫面
let installEvt = null;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function renderInstall() {
  $("installBtn").hidden = !installEvt || isStandalone();
  $("installText").textContent = isStandalone()
    ? "已經在主畫面上了"
    : installEvt
      ? "按下面的按鈕，手機桌面就會多一個基地圖示。"
      : isIOS
        ? "用 Safari 打開這個網址，按分享按鈕，選「加入主畫面」。第一次從主畫面打開時，要再輸入一次暗號和名字。"
        : "打開瀏覽器的選單，選「加到主畫面」或「安裝應用程式」。";
}
window.addEventListener("beforeinstallprompt", (ev) => {
  ev.preventDefault();
  installEvt = ev;
  renderInstall();
});
window.addEventListener("appinstalled", () => {
  installEvt = null;
  renderInstall();
  toast("加好了 📱");
});
$("installBtn").onclick = async () => {
  const e = installEvt;
  if (!e) return;
  installEvt = null;
  e.prompt();
  try {
    await e.userChoice;
  } catch (err) {}
  renderInstall();
};

// 備份：匯出整個房間；補回時只新增目前沒有的資料，不改動現有內容
const BK_COLLS = ["done", "diary", "pics", "photos"],
  BK_KEY = "love-base-last-backup";
let bkPending = [];
const bkMsg = (t) => ($("bkMsg").textContent = t);
// 備份檔是一個 HTML：打開是排好版的日記，裡面同時藏著還原用的完整資料
const BK_TAG = '<script type="application/json" id="love-base-backup">';
function backupPayload(t) {
  const i = t.indexOf(BK_TAG);
  if (i < 0) return t;
  const a = i + BK_TAG.length;
  return t.slice(a, t.indexOf("<" + "/script>", a));
}
function backupHtml(b) {
  // 版面是 book.js 的 memoryBook（跟 Google 雲端每月自動備份同一套）；最後藏著還原用的完整資料
  const json = JSON.stringify(b).replace(/</g, "\\u003c");
  return memoryBook(b.data, {
    names: NAMES,
    start: key(LOVE_START),
    today: key(today()),
    full: true,
    tail: `${BK_TAG}${json}<${"/"}script>`,
  });
}
// 做某個月（YYYY-MM）或某一年（YYYY，年度回憶冊）的回憶冊：照片用縮圖，手機的雲端硬碟也打得開
async function buildBook(m) {
  const isYear = m.length === 4,
    start = isYear ? m + "-01-01" : m + "-01",
    end = isYear ? m + "-12-31" : m + "-31";
  const data = { done: {}, diary: {}, photos: {} };
  for (const [k, list] of Object.entries(store))
    list.forEach((x) => {
      if (x && x.id) data.done[`x~${k}~${x.id}`] = x;
    });
  entries.forEach((e) => {
    if (e && e.id) data.diary[e.id] = e;
  });
  photos.forEach((p) => {
    if (p && p.id && p.date >= start && p.date <= end) data.photos[p.id] = p;
  });
  if (db) {
    try {
      const s = await db.collection("photos").where("date", ">=", start).where("date", "<=", end).get();
      s.docs.forEach((d) => (data.photos[d.id] = d.data()));
    } catch {
      if (!Object.keys(data.photos).length && !navigator.onLine) toast("目前離線，只顯示手機裡已載入的照片");
    }
  }
  const o = { names: NAMES, start: key(LOVE_START), today: key(today()) };
  o[isYear ? "year" : "month"] = m;
  return memoryBook(data, o);
}
const bookName = (m) => (m.length === 4 ? `戀愛基地年度回憶冊_${m}.html` : `戀愛基地回憶冊_${m}.html`);
// 在網站裡直接翻回憶冊（從下面滑上來），裡面可以下載或存成 PDF
let bookNow = { m: "", html: "", url: "" };
async function openBook(m) {
  const html = await buildBook(m);
  if (!html) return;
  if (bookNow.url) URL.revokeObjectURL(bookNow.url);
  bookNow = { m, html, url: URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" })) };
  $("bookPopT").textContent = m.length === 4 ? `${m} 年度回憶冊` : `${+m.slice(0, 4)} 年 ${+m.slice(5)} 月回憶冊`;
  frameGo($("bookFrame"), bookNow.url);
  openPop("bookPop");
}
// 換 iframe 裡的頁面但「不留在上一頁紀錄裡」：直接改 src 會多一筆紀錄，
// 手機按返回／從邊緣滑回時會先把 iframe 退回空白頁（整片變白），要再按一次才關掉
function frameGo(f, url) {
  if (!f) return;
  try {
    f.contentWindow.location.replace(url);
  } catch (e) {
    f.src = url;
  }
}
// 存成 PDF：把回憶冊放進目前這一頁、列印時只印它（手機的列印畫面選「存成 PDF」）
// 回憶冊的樣式加上 #printBook 前綴，不會影響網站本身
function scopeCss(css, pre) {
  let out = "",
    i = 0;
  while (i < css.length) {
    const ob = css.indexOf("{", i);
    if (ob < 0) break;
    const sel = css.slice(i, ob).trim();
    if (sel[0] === "@") {
      let d = 1,
        j = ob + 1;
      for (; d && j < css.length; j++) d += css[j] === "{" ? 1 : css[j] === "}" ? -1 : 0;
      out += sel + "{" + scopeCss(css.slice(ob + 1, j - 1), pre) + "}";
      i = j;
    } else {
      const cb = css.indexOf("}", ob);
      out +=
        sel
          .split(",")
          .map((x) => ((x = x.trim()), /^(:root|html|body)$/.test(x) ? pre : `${pre} ${x}`))
          .join(",") + css.slice(ob, cb + 1);
      i = cb + 1;
    }
  }
  return out;
}
async function printBook(html) {
  if (typeof window.print !== "function") return toast("這個瀏覽器不能存 PDF，先下載回憶冊再用分享 → 列印");
  const css = html.slice(html.indexOf("<style>") + 7, html.indexOf("</style>")),
    body = html.slice(html.indexOf("<body>") + 6, html.lastIndexOf("</body>")).replace(/ loading="lazy"/g, "");
  let box = $("printBook");
  if (!box) {
    box = document.createElement("div");
    box.id = "printBook";
    document.body.append(box);
  }
  box.innerHTML =
    "<style>#printBook{display:none}@media print{html,body{overflow:visible!important;height:auto!important;background:#fff!important}" +
    "body>*:not(#printBook){display:none!important}#printBook{display:block!important}}" +
    scopeCss(css, "#printBook") +
    "</style>" +
    body;
  await Promise.all([...box.querySelectorAll("img")].map((im) => (im.decode ? im.decode().catch(() => {}) : 0)));
  const clearPrint = () => {
    if (box) box.innerHTML = "";
  };
  const fallback = setTimeout(clearPrint, 60000);
  window.addEventListener(
    "afterprint",
    () => {
      clearTimeout(fallback);
      clearPrint();
    },
    { once: true },
  );
  window.print();
}
// 讓瀏覽器下載一個檔案（備份、照片、照片壓縮檔都用這個）
function downloadBlob(name, blob) {
  const a = document.createElement("a"),
    url = URL.createObjectURL(blob);
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function saveFile(name, text) {
  downloadBlob(name, new Blob([text], { type: "text/html;charset=utf-8" }));
}
function showLastBackup() {
  let v = lsGet(BK_KEY);
  bkMsg(v ? `這台裝置上次備份：${v}` : "這台裝置還沒備份過。");
}
/* ===== 資料備份、還原與空間管理 ===== */
async function exportBackup(full) {
  if (!db || !navigator.onLine) {
    toast("要連上網路才能備份");
    return;
  }
  $("bkText").disabled = $("bkFull").disabled = true;
  bkMsg("整理資料中…");
  await withBusy(async () => {
    try {
      const data = {};
      for (const c of BK_COLLS) {
        if (c === "pics" && !full) continue;
        const s = await db.collection(c).get();
        data[c] = {};
        s.docs.forEach((d) => (data[c][d.id] = d.data()));
      }
      saveFile(
        `戀愛基地備份_${key(today())}${full ? "_完整" : ""}.html`,
        backupHtml({ app: "love-base", version: 2, exportedAt: nowIso(), full, data }),
      );
      lsSet(BK_KEY, key(today()));
      try {
        await addDoc("backups", { full, by: myName(), at: nowIso() });
      } catch (e) {}
      showLastBackup();
      toast("備份下載好了 💾");
    } catch (e) {
      bkMsg("備份失敗，請確認網路後再試一次。");
    }
  });
  $("bkText").disabled = $("bkFull").disabled = false;
}
async function prepRestore(text) {
  $("bkConfirm").hidden = true;
  bkPending = [];
  let b;
  try {
    b = JSON.parse(backupPayload(text));
  } catch (e) {
    bkMsg("這個檔案讀不出來，請選下載的備份檔。");
    return;
  }
  if (b?.app !== "love-base" || !b.data) {
    bkMsg("這不是基地的備份檔。");
    return;
  }
  if (!db || !navigator.onLine) {
    bkMsg("要連上網路才能補回資料。");
    return;
  }
  bkMsg("比對中…");
  try {
    let trashedPhotos = new Set();
    for (const c of BK_COLLS) {
      if (!b.data[c]) continue;
      const s = await db.collection(c).get();
      if (c === "photos") trashedPhotos = new Set(s.docs.filter((d) => d.data()?.trashed).map((d) => d.id));
      const have = new Set(
        s.docs.filter((d) => !d.data()?.trashed && !(c === "pics" && trashedPhotos.has(d.id))).map((d) => d.id),
      );
      for (const [id, v] of Object.entries(b.data[c])) {
        if (v?.trashed || (c === "pics" && b.data.photos?.[id]?.trashed)) continue;
        if (!have.has(id)) bkPending.push([c, id, v]);
      }
    }
  } catch (e) {
    bkMsg("比對失敗，請確認網路後再試一次。");
    return;
  }
  if (!bkPending.length) {
    bkMsg("備份裡的資料目前都還在，不用補回。");
    return;
  }
  $("bkConfirm").textContent = `補回 ${bkPending.length} 筆資料`;
  $("bkConfirm").hidden = false;
  bkMsg(`備份日期 ${dayOf(b.exportedAt)}。只會補回目前沒有的資料，現有內容不會被改動；已經刪掉的東西也會一起回來。`);
}
async function applyRestore() {
  const list = bkPending;
  let ok = 0;
  $("bkConfirm").disabled = true;
  await withBusy(async () => {
    try {
      for (const [c, id, v] of list) {
        await db.collection(c).doc(id).set(v);
        ok++;
        bkMsg(`補回中… ${ok} / ${list.length}`);
      }
      bkMsg(`補回完成，共 ${ok} 筆。`);
      toast("資料補回來了 💾");
    } catch (e) {
      bkMsg(`補到第 ${ok} 筆時失敗了，請確認網路後再選一次備份檔。`);
    }
  });
  bkPending = [];
  $("bkConfirm").hidden = true;
  $("bkConfirm").disabled = false;
}
$("bkText").onclick = () => exportBackup(false);
$("bkFull").onclick = () => exportBackup(true);

// 一個月的照片原圖打包成 zip（不壓縮，照片本來就是 JPG／WebP），檔名例如 2026-11-03_寒冰_1.jpg
const zipMsg = (t) => ($("zipMsg").textContent = t);
function fillZipMonths() {
  const sel = $("zipMonth"),
    now = today(),
    list = [];
  for (let d = new Date(LOVE_START.getFullYear(), LOVE_START.getMonth(), 1); d <= now; d.setMonth(d.getMonth() + 1)) {
    list.push(key(d).slice(0, 7));
  }
  const keep = sel.value,
    years = [...new Set(list.map((m) => m.slice(0, 4)))].reverse();
  sel.innerHTML =
    list
      .reverse()
      .map((m) => `<option value="${m}">${+m.slice(0, 4)} 年 ${+m.slice(5)} 月</option>`)
      .join("") +
    `<optgroup label="整年">${years.map((y) => `<option value="${y}">${y} 年度回憶冊</option>`).join("")}</optgroup>`;
  if (keep && years.includes(keep)) sel.value = keep;
  if (keep && list.includes(keep)) sel.value = keep;
}
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(b) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC_TABLE[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function makeZip(files) {
  const enc = new TextEncoder(),
    parts = [],
    central = [];
  let off = 0;
  for (const f of files) {
    const name = enc.encode(f.name),
      crc = crc32(f.data),
      [y, mo, d] = f.date.split("-").map(Number),
      dosDate = ((y - 1980) << 9) | (mo << 5) | d,
      dosTime = 12 << 11;
    const head = new DataView(new ArrayBuffer(30));
    head.setUint32(0, 0x04034b50, true);
    head.setUint16(4, 20, true);
    head.setUint16(6, 0x0800, true);
    head.setUint16(10, dosTime, true);
    head.setUint16(12, dosDate, true);
    head.setUint32(14, crc, true);
    head.setUint32(18, f.data.length, true);
    head.setUint32(22, f.data.length, true);
    head.setUint16(26, name.length, true);
    parts.push(head, name, f.data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(4, 20, true);
    cen.setUint16(6, 20, true);
    cen.setUint16(8, 0x0800, true);
    cen.setUint16(12, dosTime, true);
    cen.setUint16(14, dosDate, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, f.data.length, true);
    cen.setUint32(24, f.data.length, true);
    cen.setUint16(28, name.length, true);
    cen.setUint32(42, off, true);
    central.push(cen, name);
    off += 30 + name.length + f.data.length;
  }
  const size = central.reduce((a, p) => a + p.byteLength, 0),
    end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, off, true);
  return new Blob([...parts, ...central, end], { type: "application/zip" });
}
function dataUrlBytes(url) {
  const bin = atob(url.slice(url.indexOf(",") + 1)),
    out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
$("bkBox").addEventListener("toggle", () => {
  if ($("bkBox").open) fillZipMonths();
});
$("bookGo").onclick = () => busyBtn($("bookGo"), () => openBook($("zipMonth").value));
$("bookSave").onclick = () => {
  if (!bookNow.html) return;
  saveFile(bookName(bookNow.m), bookNow.html);
  toast("回憶冊下載好了");
};
$("bookPdf").onclick = () => bookNow.html && printBook(bookNow.html);
$("zipGo").onclick = async () => {
  const m = $("zipMonth").value;
  if (!m) return;
  if (m.length === 4) return zipMsg("照片原圖一次一個月打包，請選單一月份。");
  if (!db || !navigator.onLine) {
    zipMsg("要連上網路才能下載照片。");
    return;
  }
  $("zipGo").disabled = true;
  zipMsg("找照片中…");
  await withBusy(async () => {
    try {
      const s = await db
        .collection("photos")
        .where("date", ">=", m + "-01")
        .where("date", "<=", m + "-31")
        .get();
      const list = s.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((p) => !p.trashed)
        .sort((a, b) => (a.date + (a.at || "")).localeCompare(b.date + (b.at || "")));
      if (!list.length) {
        zipMsg("這個月還沒有照片。");
      } else {
        const files = [],
          seq = {};
        let miss = 0;
        let origN = 0;
        for (const p of list) {
          const o = await origFetch(p);
          if (o) {
            const k = p.date + "_" + (p.by || "照片");
            seq[k] = (seq[k] || 0) + 1;
            files.push({
              name: `${k}_${seq[k]}.${o.ext}`,
              date: p.date,
              data: o.bytes || new Uint8Array(await o.blob.arrayBuffer()),
            });
            origN++;
            zipMsg(`打包中… ${files.length} / ${list.length}（原圖 ${origN} 張）`);
            continue;
          }
          let img = picCache.get(p.id);
          if (!img) {
            const doc = await db.collection("pics").doc(p.id).get();
            img = doc.exists ? doc.data()?.img : "";
          }
          img = img || p.th;
          if (!img) {
            miss++;
            continue;
          }
          const k = p.date + "_" + (p.by || "照片");
          seq[k] = (seq[k] || 0) + 1;
          const ext = imgExt(img.slice(0, 30));
          files.push({ name: `${k}_${seq[k]}.${ext}`, date: p.date, data: dataUrlBytes(img) });
          zipMsg(`打包中… ${files.length} / ${list.length}`);
        }
        const blob = makeZip(files);
        downloadBlob(`戀愛基地照片_${m}.zip`, blob);
        zipMsg(
          `下載好了：${files.length} 張，約 ${(blob.size / 1048576).toFixed(1)} MB` +
            (!origUrl() || !origN
              ? "。"
              : origN === files.length
                ? "，全部都是原圖。"
                : `，其中 ${origN} 張是原圖（其他是還沒設定原圖前傳的，只有壓小的版本）。`) +
            (miss ? `有 ${miss} 張讀不到原圖。` : "") +
            "解壓縮後就是一張張的照片，可以直接傳到 Google 相簿或雲端。",
        );
        toast("照片打包好了 📦");
      }
    } catch (e) {
      zipMsg("下載失敗，請確認網路後再試一次。");
    }
  });
  $("zipGo").disabled = false;
};
$("bkPick").onclick = () => {
  $("bkFile").value = "";
  $("bkFile").click();
};
$("bkFile").addEventListener("change", async () => {
  const f = $("bkFile").files[0];
  if (f) prepRestore(await f.text());
});
$("bkConfirm").onclick = applyRestore;

// 垃圾桶
const trashExpired = (x) => Date.now() - new Date(x.trashed.at).getTime() >= TRASH_DAYS * 864e5;
const trashDaysLeft = (x) =>
  Math.max(1, Math.ceil((new Date(x.trashed.at).getTime() + TRASH_DAYS * 864e5 - Date.now()) / 864e5));
function trashLabel(c, x) {
  if (c === "diary")
    return `${ico("notebook")}${esc(x.date)} 的日記：${esc(String(x.mood || x.say || x.funny || x.food || x.s1 || x.s2 || "").slice(0, 40))}`;
  if (c === "photos")
    return `<img src="${esc(x.th)}" alt="" loading="lazy" decoding="async">${esc(x.date)} ${esc(x.by)} 的照片${x.replaced ? "（被換掉的）" : ""}`;
  if (c === "wishes") return `${ico("bulb")}${esc(x.text)}`;
  if (c === "dates") return `${ico("calendar")}${esc(x.date)} 的約會${x.title ? "：" + esc(x.title) : ""}`;
  if (c === "capsules")
    return x.openDate > key(today())
      ? `${ico("lock")}封存中的膠囊（${esc(x.openDate)} 打開）`
      : `${ico("hourglass")}${esc(x.text)}`;
  return x.kind === "q" ? `${ico("message")}${esc(x.text)}` : `${ico("pin")}${esc(x.name)}：${esc(x.text)}`;
}
function renderTrash() {
  const box = $("trashList"),
    items = Object.entries(trash)
      .flatMap(([c, l]) => l.map((x) => [c, x]))
      .sort((a, b) => String(b[1].trashed.at).localeCompare(String(a[1].trashed.at)));
  $("trashN").textContent = `${items.length} 項`;
  box.innerHTML = items.length
    ? items
        .map(
          ([c, x]) =>
            `<div class="citem"><span>${trashLabel(c, x)}<small>${esc(x.trashed.by || "有人")} 刪的 · 還剩 ${trashDaysLeft(x)}` +
            ` 天</small></span><div class="trash-acts"><button class="btn ghost" type="button" data-restore="${c}` +
            `" data-id="${esc(x.id)}">復原</button><button class="btn ghost" type="button" data-purge="${c}` +
            `" data-id="${esc(x.id)}">永久刪除</button></div></div>`,
        )
        .join("")
    : '<div class="empty">垃圾桶是空的。</div>';
  box
    .querySelectorAll("[data-restore]")
    .forEach((b) => (b.onclick = () => restoreItem(b.dataset.restore, b.dataset.id)));
  box.querySelectorAll("[data-purge]").forEach((b) => {
    b.onclick = () => {
      if (confirmTap(b, "無法復原，再按一次", "永久刪除")) purgeItem(b.dataset.purge, b.dataset.id);
    };
  });
}
// 把某張照片（含原圖）複製到垃圾桶裡的新位置，原本的位置就可以放新照片
async function archivePhoto(id) {
  if (!db) return;
  const ps = await db.collection("photos").doc(id).get();
  if (!ps.exists) return;
  const meta = ps.data() || {},
    pc = await db.collection("pics").doc(id).get();
  const nid = id + "~" + Date.now().toString(36);
  if (pc.exists) await db.collection("pics").doc(nid).set(pc.data());
  const { trashed, replaced, ...rest } = meta;
  const doc = { ...rest, trashed: trashed || trashMark(), replaced: id };
  await db.collection("photos").doc(nid).set(doc);
  trash.photos = trash.photos.filter((x) => x.id !== id).concat([{ id: nid, ...doc }]);
}
// 復原被換掉的照片：跟現在那張交換，現在那張進垃圾桶
async function restoreReplaced(item) {
  const orig = item.replaced,
    { id, trashed, replaced, ...data } = item;
  const pc = await db.collection("pics").doc(id).get();
  await archivePhoto(orig);
  if (pc.exists) {
    await db.collection("pics").doc(orig).set(pc.data());
    if (pc.data()?.img) {
      picCache.set(orig, pc.data().img);
      phSharp.set(orig, pc.data().img);
    } else dropPicCache(orig);
  } else dropPicCache(orig);
  dropPicCache(id);
  await db.collection("photos").doc(orig).set(data);
  await db.collection("photos").doc(id).delete();
  await db
    .collection("pics")
    .doc(id)
    .delete()
    .catch(() => {});
  trash.photos = trash.photos.filter((x) => x.id !== id);
  photos = photos.filter((p) => p.id !== orig).concat([{ id: orig, ...data }]);
  calPhotos = calPhotos.filter((p) => p.id !== orig).concat([{ id: orig, ...data }]);
}
function trashRef(c, id) {
  return c === "diary" || c === "photos" ? db.collection(c).doc(id) : xRef(c, id);
}
async function restoreItem(c, id) {
  const item = trash[c].find((x) => x.id === id);
  if (!item) return;
  if (c === "photos" && item.replaced && db) {
    try {
      await restoreReplaced(item);
      renderAll();
      toast("換回這張了 ♻️ 原本那張放進垃圾桶");
    } catch (e) {
      toast("復原失敗，請再試一次");
    }
    return;
  }
  const { id: _id, trashed, replaced: _r, ...data } = item;
  const list = c === "diary" ? entries : c === "photos" ? photos : store[c];
  trash[c] = trash[c].filter((x) => x.id !== id);
  list.push({ id, ...data });
  renderAll();
  try {
    db ? await commit(trashRef(c, id).set(data)) : saveLocal();
    if (c === "photos") calLoaded.delete(String(data.date).slice(0, 7));
    renderAll();
    toast("復原了 ♻️");
  } catch (e) {
    const i = list.findIndex((x) => x.id === id);
    if (i >= 0) list.splice(i, 1);
    trash[c].push(item);
    renderAll();
    toast("復原失敗，請再試一次");
  }
}
async function hardDelete(c, id) {
  if (!db) return;
  await trashRef(c, id).delete();
  if (c === "photos") await db.collection("pics").doc(id).delete();
  if (c === "diary") {
    store.replies
      .filter((r) => r.entry === id)
      .forEach((r) =>
        xRef("replies", r.id)
          .delete()
          .catch(() => {}),
      );
    db.collection("photos")
      .doc("d_" + id)
      .delete()
      .catch(() => {});
    db.collection("pics")
      .doc("d_" + id)
      .delete()
      .catch(() => {});
    db.collection("photos")
      .where("entry", "==", id)
      .get()
      .then((s) =>
        s.docs.forEach((d) => {
          d.ref.delete().catch(() => {});
          db.collection("pics")
            .doc(d.id)
            .delete()
            .catch(() => {});
        }),
      )
      .catch(() => {});
  }
}
async function purgeItem(c, id) {
  const old = trash[c];
  trash[c] = old.filter((x) => x.id !== id);
  renderTrash();
  try {
    await hardDelete(c, id);
    if (!db) saveLocal();
    toast("永久刪除了");
  } catch (e) {
    trash[c] = old;
    renderTrash();
    toast("刪除失敗");
  }
}
const purging = new Set();
function purgeExpired() {
  for (const c of Object.keys(trash))
    for (const x of trash[c]) {
      if (!trashExpired(x) || purging.has(c + x.id)) continue;
      purging.add(c + x.id);
      hardDelete(c, x.id).catch(() => purging.delete(c + x.id));
      if (!db) {
        trash[c] = trash[c].filter((y) => y.id !== x.id);
        saveLocal();
      }
    }
}
let photoTrashUnsub = null;
function subPhotoTrash() {
  if (!db) return;
  if (photoTrashUnsub) photoTrashUnsub();
  photoTrashUnsub = db
    .collection("photos")
    .where("trashed.at", ">", "")
    .onSnapshot(
      (s) => {
        trash.photos = s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((p) => p.trashed);
        if (trash.photos.length) {
          const trashedIds = new Set(trash.photos.map((p) => p.id));
          calPhotos = calPhotos.filter((p) => !trashedIds.has(p.id));
          trashedIds.forEach(dropPicCache);
        }
        renderAll();
        purgeExpired();
      },
      () => {},
    );
}

// 側邊選單（電腦版），手機用底部分頁
const SIDE_KEY = "love-base-side";
function setSide(v, save) {
  document.documentElement.dataset.side = v;
  const open = v === "open",
    b = $("sideToggle");
  b.textContent = open ? "«" : "»";
  b.setAttribute("aria-expanded", open);
  b.setAttribute("aria-label", open ? "縮小選單" : "展開選單");
  if (save) lsSet(SIDE_KEY, v);
}
setSide(document.documentElement.dataset.side === "mini" ? "mini" : "open");
$("sideToggle").onclick = () => setSide(document.documentElement.dataset.side === "open" ? "mini" : "open", true);

// 日記草稿：只存在這台裝置，寫進日記後清掉；編輯舊日記時不動草稿
const DRAFT_KEY = "love-base-draft",
  SAVING_KEY = "love-base-diary-saving";
function saveDraft() {
  if (editId) return;
  const d = { date: $("dDate").value, happy };
  for (const [el, f] of Object.entries(FIELDS)) d[f] = $(el).value;
  const has = d.happy || Object.values(FIELDS).some((f) => d[f].trim());
  if (has) lsSet(DRAFT_KEY, JSON.stringify(d));
  else lsDel(DRAFT_KEY);
}
function clearDraft() {
  lsDel(DRAFT_KEY);
  $("dDraftClear").hidden = true;
}
function restoreDraft() {
  const d = lsJson(DRAFT_KEY);
  if (!d) return;
  $("dDate").value = d.date || key(today());
  for (const [el, f] of Object.entries(FIELDS)) $(el).value = d[f] || "";
  syncMoodChips();
  $("dFunny").closest("label").hidden = !d.funny;
  $("dS1").closest(".summary").hidden = !(d.s1 || d.s2);
  happy = Number(d.happy) || 0;
  renderHearts();
  growAll();
  syncDiaryMore();
  const dt = fromKey($("dDate").value);
  $("dMsg").textContent = `已恢復 ${dt.getMonth() + 1}/${dt.getDate()} 沒寫完的草稿`;
  $("dDraftClear").hidden = false;
}
function recoverUnsavedDiary() {
  const raw = lsGet(SAVING_KEY);
  if (!raw) return;
  let d;
  try {
    d = JSON.parse(raw);
  } catch (e) {
    lsDel(SAVING_KEY);
    return;
  }
  const saved =
    entries.some((x) => x.at === d.at && x.by === d.by) || trash.diary.some((x) => x.at === d.at && x.by === d.by);
  lsDel(SAVING_KEY);
  if (saved) return;
  if (!lsGet(DRAFT_KEY)) lsSet(DRAFT_KEY, raw);
  diaryFormOpen = true;
  restoreDraft();
  renderAll();
  toast("上次有一篇日記沒存上，已放回表單 📝", 5000);
}
$("diaryForm").addEventListener("input", saveDraft);
$("dDraftClear").onclick = () => {
  if (!confirmTap($("dDraftClear"), "再按一次", "清除草稿")) return;
  clearDraft();
  resetDiaryFields();
  $("dMsg").textContent = "";
};

// 你不在時：比對這台裝置上次按「知道了」的時間
const SEEN_KEY = "love-base-seen";
let seenMs = 0;
function initSeen() {
  let v = lsGet(SEEN_KEY);
  if (!v) {
    v = nowIso();
    lsSet(SEEN_KEY, v);
  }
  seenMs = new Date(v).getTime();
}
// 主畫面 App 圖示的數字紅點（Android Chrome、加到主畫面的 iPhone 都支援）
function setBadge(n) {
  try {
    if (!("setAppBadge" in navigator)) return;
    (n > 0 ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {});
  } catch (e) {}
}
function renderAway() {
  const card = $("awayCard");
  if (!db || !seenMs) {
    card.hidden = true;
    setBadge(0);
    syncNotices();
    return;
  }
  const me = myName(),
    tk = key(today()),
    fresh = (x) => x.by && x.by !== me && x.at && new Date(x.at).getTime() > seenMs,
    freshEntries = entries.filter(fresh),
    entryDate = freshEntries
      .map((e) => e.date)
      .filter(Boolean)
      .sort()
      .pop(),
    entryTarget = !entryDate || entryDate === tk ? "diary" : "calendar",
    freshReplies = store.replies.filter(fresh).filter((r) => entries.find((e) => e.id === r.entry)?.by === me),
    replyDate = freshReplies
      .map((r) => entries.find((e) => e.id === r.entry)?.date)
      .filter(Boolean)
      .sort()
      .pop(),
    replyTarget = !replyDate || replyDate === tk ? "diary" : "calendar",
    myPh = new Set(
      calAllPhotos()
        .filter((p) => p.by === me)
        .map((p) => p.id),
    ),
    freshPhReplies = store.replies.filter(fresh).filter((r) => myPh.has(r.entry)),
    freshMiss = store.hugs.filter(fresh),
    missN = freshMiss.reduce((n, h) => n + (h.n || 1), 0),
    missSup = freshMiss.some((h) => h.sup);
  const groups = [
    [freshEntries, (n) => `💌 寫了 ${n} 篇日記`, entryTarget, entryTarget === "calendar" ? entryDate : ""],
    [photos.filter(fresh), (n) => `📷 傳了 ${n} 張照片`, "photos"],
    [store.answers.filter(fresh), (n) => `🎲 回答了 ${n} 題抽題`, "draw"],
    [store.wishes.filter(fresh), (n) => `🌠 記了 ${n} 件想一起做的事`, "wishes"],
    [store.capsules.filter(fresh), (n) => `⏳ 封存了 ${n} 顆膠囊`, "capsule"],
    [freshReplies, (n) => `💬 回應了你的日記（${n}）`, replyTarget, replyTarget === "calendar" ? replyDate : ""],
    [store.reviews.filter(fresh), () => "📝 寫了這週回顧", dow(today()) === 6 ? "todayBox" : "reviewBox"],
    [freshPhReplies, (n) => `💬 回應了你的照片（${n}）`, "photos"],
    [freshMiss, () => `💗 想了你 ${missN} 次${missSup ? "，還超級想你" : ""}`, "hugCard"],
    [
      store.hugs.filter((h) => h.by === me && h.backBy && new Date(h.backAt).getTime() > seenMs),
      () => "💞 抱了你",
      "hugCard",
    ],
  ].filter(
    (g) =>
      g[0].length &&
      !layout.hidden.includes(
        g[2] === "diary"
          ? "quests"
          : ["reviewBox", "todayBox"].includes(g[2])
            ? "calendar"
            : g[2] === "capsule"
              ? "memories"
              : g[2] === "diaryMore"
                ? "calendar"
                : g[2],
      ),
  );
  setBadge(groups.reduce((n, g) => n + g[0].length, 0));
  if (!groups.length) {
    card.hidden = true;
    syncNotices();
    return;
  }
  const name = groups[0][0][0].by === me ? groups[0][0][0].backBy : groups[0][0][0].by;
  card.innerHTML =
    `<div class="row between"><h3>你不在時，${esc(name)}…</h3>` +
    `<button class="btn ghost" type="button" id="awayOk">知道了</button></div>` +
    `<div class="away-list">${groups.map((g) => `<a href="#${g[2]}"${g[3] ? ` data-awayday="${esc(g[3])}"` : ""}>${leadIco(g[1](g[0].length))}</a>`).join("")}</div>`;
  card.hidden = false;
  syncNotices();
  card.querySelectorAll("[data-awayday]").forEach(
    (a) =>
      (a.onclick = () => {
        const d = a.dataset.awayday;
        calMonth = d.slice(0, 7);
        calDay = d;
      }),
  );
  $("awayOk").onclick = () => {
    const v = nowIso();
    seenMs = new Date(v).getTime();
    lsSet(SEEN_KEY, v);
    renderAway();
  };
}

// 想你／抱抱（資料還是叫 hugs）
function renderHug() {
  const me = myName(),
    t = (x) => {
      const d = new Date(x);
      return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
  $("hugCard").hidden = !db;
  const incoming = store.hugs.filter((h) => h.by && h.by !== me && !h.backAt).sort(byAt);
  const mine = store.hugs.find((h) => h.by === me && !h.backAt);
  const back = store.hugs.filter((h) => h.by === me && h.backAt && !h.ack).sort(byAt);
  // 26：對方抱回來了 → 每個抱抱只下一次愛心雨
  if (dataReady && back.length) {
    const seen = new Set((lsGet("love-base-hug-rain") || "").split(",").filter(Boolean)),
      fresh = back.filter((h) => !seen.has(h.id));
    if (fresh.length) {
      fresh.forEach((h) => seen.add(h.id));
      lsSet("love-base-hug-rain", [...seen].slice(-40).join(","));
      whenFree(() => heartRain());
    }
  }
  missFloat(incoming);
  // 右下角愛心上的小數字：已經說了幾次想你、對方還沒抱回來
  $("missN").hidden = !mine;
  $("missN").textContent = mine ? ((mine.n || 1) > 1 ? mine.n : "") : "";
  $("missBtn").classList.toggle("waiting", !!mine && !incoming.length);
  // 對方在想你：愛心變藍、輕輕跳，點了就是抱回去
  $("missBtn").classList.toggle("incoming", incoming.length > 0);
  $("missBtn").setAttribute(
    "aria-label",
    incoming.length ? `抱回去（${nameOf(incoming[0].by)}在想你）` : "想你（按住可以多寫一句）",
  );
  $("missBtn").hidden = !db;
  $("hugState").innerHTML = [
    ...incoming.map(
      (h) =>
        `<div class="hug-msg${h.sup ? " super" : ""}"><div><b>${ico("heart")}${esc(h.by)} ${h.sup ? "超級想你" : "在想你"}${(h.n || 1) > 1 ? ` ×${h.n}` : ""}</b>${h.text ? `<p>${esc(h.text)}</p>` : ""}<small>${t(h.at)}` +
        `</small></div><button class="btn" type="button" data-hugback="${esc(h.id)}">${ico("heart")}抱回去</button></div>`,
    ),
    ...back.map(
      (h) =>
        `<div class="hug-msg"><div><b>${ico("heart")}${esc(h.backBy)} 抱你了！</b><small>${t(h.backAt)}</small></div>` +
        `<button class="btn ghost" type="button" data-hugack="${esc(h.id)}">收到</button></div>`,
    ),
    ...(mine
      ? [
          `<div class="hug-msg"><div><b>${ico("heart")}你說了想${esc(nameOf(NAMES.find((x) => x !== me) || "對方"))}${(mine.n || 1) > 1 ? ` ×${mine.n}` : ""}，等抱回來…</b>${mine.text ? `<p>${esc(mine.text)}</p>` : ""}</div>` +
            `<button class="btn ghost" type="button" data-hugcancel="${esc(mine.id)}">收回</button></div>`,
        ]
      : []),
  ].join("");
  const busy = incoming.length || back.length || !!mine;
  $("hugState").hidden = !busy;
  $("hugCard").classList.toggle("mini", !busy);
  if (!$("hugPop").hidden) renderHugPop();
  // 這個月想了幾次、抱了幾次：放在「回顧」頁的月度回顧（想你、抱抱兩格），今天頁不放
  $("hugState")
    .querySelectorAll("[data-hugback]")
    .forEach((b) => (b.onclick = () => hugBack(b.dataset.hugback, b)));
  $("hugState")
    .querySelectorAll("[data-hugack]")
    .forEach((b) => (b.onclick = () => updDoc("hugs", b.dataset.hugack, { ack: true })));
  $("hugState")
    .querySelectorAll("[data-hugcancel]")
    .forEach(
      (b) =>
        (b.onclick = async () => {
          const id = b.dataset.hugcancel,
            item = store.hugs.find((h) => h.id === id);
          if (!item) return;
          store.hugs = store.hugs.filter((h) => h.id !== id);
          renderAll();
          try {
            await commit(xRef("hugs", id).delete());
          } catch (e) {
            if (!store.hugs.some((h) => h.id === id)) store.hugs.push(item);
            renderAll();
            toast(NOSAVE);
          }
        }),
    );
}
function hugBack(id, el) {
  const me = myName();
  popFloat(el, "💞");
  updDoc("hugs", id, { backBy: me, backAt: nowIso() });
  toast("抱回去了 💞");
  notifyPartner("💞 收到抱抱", `${me}抱了你一下！`, "#hugCard", "hug-back");
}
// 36：首頁「想你」按一下馬上送出（不用打字）；已經說過、對方還沒抱回來，再按就是「又想了一次」（×2、×3…）
// 按住 0.5 秒＝打開卡片多寫一句
let missAt = 0;
async function sendMiss(btn) {
  // 42：對方在想你、你還沒抱回去：按右下角的愛心就是直接抱回去（最早的那一筆）
  const inc = store.hugs.filter((h) => h.by && h.by !== myName() && !h.backAt).sort(byAt)[0];
  if (inc) {
    btn.classList.remove("beat");
    void btn.offsetWidth;
    btn.classList.add("beat");
    return hugBack(inc.id, btn);
  }
  const me = myName(),
    other = nameOf(NAMES.find((n) => n !== me) || "對方"),
    mine = store.hugs.find((h) => h.by === me && !h.backAt);
  if (Date.now() - missAt < 1500) return popFloat(btn, "💗");
  missAt = Date.now();
  popFloat(btn, "💗");
  btn.classList.remove("beat");
  void btn.offsetWidth;
  btn.classList.add("beat");
  missFly();
  try {
    if (mine) {
      const n = (mine.n || 1) + 1,
        tk = key(today()),
        days = { ...(mine.days || { [dayOf(mine.at)]: mine.n || 1 }) };
      days[tk] = (days[tk] || 0) + 1;
      await updDoc("hugs", mine.id, { n, at: nowIso(), days });
      toast(`又想了${other}一次 💗（${n} 次）`);
      notifyPartner("💗 想你", `${me}又在想你了（${n} 次）`, "#hugCard", "hug-ask");
    } else {
      await addDoc("hugs", { text: "", by: me, at: nowIso(), days: { [key(today())]: 1 } });
      toast(`${other}收到你的想念了 💗`);
      notifyPartner("💗 想你", `${me}在想你`, "#hugCard", "hug-ask");
    }
  } catch (e) {
    toast(NOSAVE);
  }
}
(() => {
  const b = $("missBtn");
  let t = 0,
    long = false;
  const clear = () => clearTimeout(t);
  b.addEventListener("pointerdown", () => {
    long = false;
    clear();
    t = setTimeout(() => {
      long = true;
      haptic(30);
      renderHugPop();
      openPop("hugPop");
    }, 520);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((e) => b.addEventListener(e, clear));
  b.addEventListener("contextmenu", (e) => e.preventDefault());
  // 6：0.9 秒內連按 3 下＝超級想你（第一下已經送了想你，第三下再升級）
  let taps = [];
  b.onclick = () => {
    if (long) return;
    const now = Date.now();
    taps = taps.filter((t) => now - t < 900).concat(now);
    if (taps.length >= 3) {
      taps = [];
      return sendSuper(b);
    }
    sendMiss(b);
  };
})();
async function sendSuper(btn) {
  const me = myName(),
    other = nameOf(NAMES.find((n) => n !== me) || "對方");
  if (store.hugs.some((h) => h.by && h.by !== me && !h.backAt)) return;
  let mine = store.hugs.find((h) => h.by === me && !h.backAt);
  // 第一下送出的想你可能還在路上：等一下下
  for (let i = 0; !mine && i < 10; i++) {
    await new Promise((r) => setTimeout(r, 150));
    mine = store.hugs.find((h) => h.by === me && !h.backAt);
  }
  if (!mine) return;
  heartRain(46, true);
  haptic(60);
  try {
    await updDoc("hugs", mine.id, { sup: (mine.sup || 0) + 1, at: nowIso() });
    toast(`送出超級想你給${other} 💖`);
    notifyPartner("💖 超級想你", `${me}超級超級想你！`, "#hugCard", "hug-ask");
  } catch (e) {
    toast(NOSAVE);
  }
}
// 43：每一天誰想了誰幾次（hugs 的 days：{日期: 次數}；以前的資料沒有 days，就算在最後那天）
function missDays() {
  const m = new Map();
  store.hugs.forEach((h) => {
    if (!h.by) return;
    const days = h.days || { [dayOf(h.at)]: h.n || 1 };
    Object.entries(days).forEach(([d, c]) => {
      if (!m.has(d)) m.set(d, {});
      const o = m.get(d);
      o[h.by] = (o[h.by] || 0) + (+c || 0);
    });
  });
  return m;
}
function missCount(from, to) {
  const out = {};
  for (const [d, o] of missDays())
    if (d >= from && d <= to) for (const [n, c] of Object.entries(o)) out[n] = (out[n] || 0) + c;
  return out;
}
// 收到對方的「想你」：打開網站時畫面飄一陣小愛心（每一次只飄一次）
function missFloat(incoming) {
  if (!dataReady || !incoming.length) return;
  const sig = incoming.map((h) => h.id + ":" + (h.n || 1) + ":" + (h.sup || 0)).join(","),
    seen = lsGet("love-base-miss-seen") || "";
  if (seen === sig) return;
  // 超級想你（sup 變多了）：滿版的大愛心雨；一般的想你：小小一陣
  const supOf = (str) =>
      Object.fromEntries(
        str
          .split(",")
          .filter(Boolean)
          .map((x) => [x.split(":")[0], +x.split(":")[2] || 0]),
      ),
    before = supOf(seen),
    isSuper = incoming.some((h) => (h.sup || 0) > (before[h.id] || 0));
  lsSet("love-base-miss-seen", sig);
  whenFree(() => (isSuper ? heartRain(60, true) : heartRain(12)));
}
bindForm(
  "hugForm",
  "hugSave",
  () => ({ c: "hugs", doc: { text: $("hugText").value.trim(), by: myName(), at: nowIso() } }),
  () => {
    const txt = $("hugText").value.trim();
    $("hugText").value = "";
    closePop("hugPop");
    popFloat($("missBtn"), "💗");
    renderHug();
    saveToast("送出去了 💗");
    notifyPartner("💗 想你", `${myName()}在想你${txt ? `：「${txt}」` : ""}`, "#hugCard", "hug-ask");
  },
);

// 今天還差什麼
// 現在是早上（5～11 點）、白天（11～18 點）還是晚上（18 點～隔天 5 點）
function todSlot() {
  const h = new Date().getHours();
  return h >= 5 && h < 11 ? "morning" : h >= 11 && h < 18 ? "day" : "eve";
}
function renderTodo() {
  const t = today(),
    tk = key(t),
    me = myName(),
    items = [];
  if (store.hugs.some((h) => h.by && h.by !== me && !h.backAt)) items.push([false, "🤗 抱抱對方", "hugCard"]);
  if (dow(t) === 6) items.push([store.reviews.some((r) => r.date === tk && r.by === me), "📝 寫這週回顧", "todayBox"]);
  if (db) items.push([!!myPhoto(tk), "📷 上傳我的照片", "diary"]);
  // 12/1～12/24：寫日記就幫聖誕樹掛一顆裝飾（樹在這張卡片最下面）
  if (t.getMonth() === 11 && t.getDate() <= 24)
    items.push([entries.some((e) => e.by === me && e.date === tk), "🎄 寫日記，幫聖誕樹掛裝飾", "diary"]);
  const r = shownRound(),
    ans = r ? pairOf(r.id) : [],
    answered = ans.some((a) => a.by === me),
    over = !!r && ans.length >= need();
  if (r && !over) items.push(answered ? [true, "🎲 已回答抽題，等對方揭曉", "draw"] : [false, "🎲 回答抽題", "draw"]);
  else if (over && roundDay(r) === tk) items.push([true, "🎲 今天的抽題過關了", "draw"]);
  else if (myTurn()) items.push([false, "🎲 今天輪到你抽題", "draw"]);
  for (let i = items.length - 1; i >= 0; i--)
    if (
      layout.hidden.includes(items[i][2] === "diary" ? "quests" : items[i][2] === "todayBox" ? "calendar" : items[i][2])
    )
      items.splice(i, 1);
  // 依現在的時間排：早上先抱抱、白天先傳照片、晚上先寫日記；還沒做的排前面、做完的沉到下面
  const slot = todSlot(),
    PRI = {
      morning: ["hugCard", "draw", "diary-photo", "diary", "todayBox"],
      day: ["diary-photo", "draw", "hugCard", "diary", "todayBox"],
      eve: ["diary", "todayBox", "diary-photo", "draw", "hugCard"],
    }[slot],
    kindOf = (it) => (it[1].includes("照片") ? "diary-photo" : it[2]),
    rank = (it) => (it[0] ? 100 : 0) + Math.max(0, PRI.indexOf(kindOf(it)));
  items.sort((a, b) => rank(a) - rank(b));
  const n = items.filter((x) => x[0]).length,
    all = n === items.length;
  // 晚上了今天的事還沒做完：整張「今天還差什麼」搬到今天頁最上面
  $("today").classList.toggle("todo-first", slot === "eve" && items.length > 0 && !all);
  $("todoCard").innerHTML =
    `<div class="row between"><h3>${all ? `今天都完成了${ico("sparkles")}` : "今天還差什麼"}</h3><span class="num">${n} / ${items.length}</span>` +
    `</div>${items.map(([ok, label, id]) => `<a class="todo-i ${ok ? "ok" : ""}" href="#${id}"><span class="tick" aria-hidden="true">${ico("check")}</span>${leadIco(label)}${ok ? '<span class="sr-only">（已完成）</span>' : ""}</a>`).join("")}`;
}
const NOTICE_IDS = [
  "newNudge",
  "remindNudge",
  "planNudge",
  "iosNudge",
  "pushNudge",
  "capNudge",
  "bkNudge",
  "picNudge",
  "awayCard",
];
let noticesExpanded = false;
function syncNotices() {
  const vis = [];
  for (const id of NOTICE_IDS) {
    const el = $(id);
    el.classList.remove("folded");
    if (!el.hidden) vis.push(el);
  }
  $("notices").hidden = !vis.length;
  const more = $("noticesMore");
  if (vis.length <= 2) {
    noticesExpanded = false;
    more.hidden = true;
    return;
  }
  if (!noticesExpanded) vis.slice(2).forEach((el) => el.classList.add("folded"));
  more.hidden = false;
  more.setAttribute("aria-expanded", String(noticesExpanded));
  more.innerHTML = noticesExpanded ? "收起提醒" + ico("chevU") : `還有 ${vis.length - 2} 則提醒${ico("chevD")}`; // esc-ok: 只有數字和圖示
}
$("noticesMore").onclick = () => {
  noticesExpanded = !noticesExpanded;
  syncNotices();
};
// 對方今天有新東西（日記、照片）而我還沒看過：今天頁最上面提醒，點了直接去看
const NEW_SEEN_KEY = "love-base-new-seen";
function partnerNew() {
  const k = key(today()),
    me = myName(),
    d = lsJson(NEW_SEEN_KEY),
    seenD = d && d.date === k && Array.isArray(d.ids) ? d.ids : [],
    seenP = phSeen(k),
    diary = entries.filter((x) => x.date === k && x.by && x.by !== me && !seenD.includes(x.id)),
    pics = photosOn(k).filter((p) => p.by !== me && !seenP.includes(p.id));
  return { k, diary, pics };
}
function markPartnerSeen(what = "all") {
  const { k, diary, pics } = partnerNew();
  if (what !== "pics" && diary.length) {
    const d = lsJson(NEW_SEEN_KEY),
      old = d && d.date === k && Array.isArray(d.ids) ? d.ids : [];
    lsSet(NEW_SEEN_KEY, JSON.stringify({ date: k, ids: [...old, ...diary.map((x) => x.id)] }));
  }
  if (what !== "diary" && pics.length)
    lsSet(PH_SEEN_KEY, JSON.stringify({ date: k, ids: [...phSeen(k), ...pics.map((p) => p.id)] }));
}
function renderNewNudge() {
  const { diary, pics } = partnerNew(),
    who = nameOf(NAMES.find((n) => n !== myName()) || "對方"),
    parts = [diary.length ? "寫了日記" : "", pics.length ? `傳了 ${pics.length} 張照片` : ""].filter(Boolean),
    show = !!(db && dataReady && parts.length);
  setNudge(
    "newNudge",
    show,
    `💕 ${esc(who)}今天${parts.join("、")}`,
    "quests",
    "去看看",
    "等等再看",
    () => {
      markPartnerSeen();
      renderNewNudge();
    },
    () => {
      // 去看照片時先切到對方那邊
      if (pics.length) phWho = "other";
    },
  );
}
function renderToday() {
  renderNewNudge();
  renderRemind();
  renderPlanNudge();
  renderIosNudge();
  renderCapNudge();
  renderBackupNudge();
  renderPushNudge();
  autoLinkPush();
  renderPicNudge();
  renderGiftNudge();
  renderOrigState();
  renderAway();
  renderHug();
  renderTodo();
  renderTodayFlashback();
  syncNotices();
}

/* ===== 外觀、選單、版面與手勢 ===== */
// 外觀與版面：都存在這台裝置，兩個人可以各自設定
const LAYOUT_KEY = "love-base-layout";
const CATS = [
  { id: "today", secs: ["today"] },
  { id: "diary", secs: ["quests"] },
  { id: "play", secs: ["draw", "wishes"] },
  { id: "memory", secs: ["calendar", "photos", "memories", "book"] },
  { id: "more", secs: ["ladder", "rules", "tools"] },
];
const SEC_IC = {
  draw: "dice",
  wishes: "calendar",
  calendar: "calendar",
  photos: "photo",
  memories: "history",
  book: "book",
  ladder: "trophy",
  rules: "list",
  tools: "more",
};
const SEC_META = {
  draw: ["抽題"],
  wishes: ["約會"],
  calendar: ["月曆"],
  photos: ["照片"],
  memories: ["回顧"],
  book: ["回憶書"],
  ladder: ["成就"],
  rules: ["規則"],
  tools: ["設定"],
};
const SEC_DEFAULT = Object.keys(SEC_META).filter((id) => id !== "tools");
let view = "today";
const lastSub = {};
function loadLayout() {
  const v = lsJson(LAYOUT_KEY);
  const order = (v?.order || []).filter((id) => SEC_DEFAULT.includes(id));
  return {
    order: [...order, ...SEC_DEFAULT.filter((id) => !order.includes(id))],
    hidden: (v?.hidden || []).filter((id) => SEC_DEFAULT.includes(id)),
  };
}
let layout = loadLayout();
function catSecs(c) {
  const rank = (id) => {
    const i = layout.order.indexOf(id);
    return i < 0 ? 99 : i;
  };
  return c.secs.filter((id) => !layout.hidden.includes(id)).sort((a, b) => rank(a) - rank(b));
}
function renderNav() {
  const cur = CATS.find((c) => c.secs.includes(view)),
    secs = catSecs(cur),
    sub = $("subNav"),
    keyStr = secs.length < 2 ? "" : secs.join(",");
  sub.hidden = secs.length < 2;
  if (sub.dataset.secs !== keyStr) {
    sub.dataset.secs = keyStr;
    sub.innerHTML =
      secs.length < 2 ? "" : secs.map((id) => `<a href="#${id}" data-sub="${id}">${SEC_META[id][0]}</a>`).join("");
  }
  sub.querySelectorAll("a[data-sub]").forEach((a) => {
    a.setAttribute("aria-current", a.dataset.sub === view);
  });
  sub.style.setProperty("--sub-n", secs.length || 1);
  if (!sub.classList.contains("dragging")) sub.style.setProperty("--sub-i", Math.max(0, secs.indexOf(view)));
  const visCats = CATS.filter((x) => catSecs(x).length),
    tb = $("tabBar"),
    draggingTb = tb.classList.contains("dragging");
  document.querySelectorAll("[data-c]").forEach((a) => {
    const c = CATS.find((x) => x.id === a.dataset.c);
    a.hidden = !catSecs(c).length;
    if (!draggingTb || !a.closest("#tabBar")) a.setAttribute("aria-current", c === cur);
  });
  tb.style.setProperty("--tab-n", visCats.length || 1);
  if (!draggingTb) tb.style.setProperty("--tab-i", Math.max(0, visCats.indexOf(cur)));
  if (typeof renderErrDot === "function") safeRun(renderErrDot);
}
function applyLayout() {
  layout.order.forEach((id) => {
    $(id).hidden = layout.hidden.includes(id);
  });
  if ($(view).hidden) setView("today");
  else renderNav();
}
// 區塊順序：按住左邊的把手上下拖到想要的位置（手指、滑鼠都可以）；把手聚焦時鍵盤上下鍵也能移
function renderLayoutList() {
  const box = $("layoutList");
  box.innerHTML = layout.order
    .map((id) => {
      const [label] = SEC_META[id],
        off = layout.hidden.includes(id);
      return (
        `<div class="citem lay-row${off ? " off" : ""}" data-lay="${id}">` +
        `<button type="button" class="lay-grip" aria-label="拖曳排序：${label}（也可以按上下鍵）">${ico("grip")}</button>` +
        `<span>${ico(SEC_IC[id] || "list")}${label}</span><div class="layout-acts">` +
        `<button class="btn ghost" type="button" data-toggle="${id}" aria-pressed="${off}" aria-label="${off ? "顯示" : "隱藏"}` +
        ` ${label}">${off ? "顯示" : "隱藏"}</button></div></div>`
      );
    })
    .join("");
  box.querySelectorAll("[data-toggle]").forEach(
    (b) =>
      (b.onclick = () => {
        const id = b.dataset.toggle;
        layout.hidden = layout.hidden.includes(id) ? layout.hidden.filter((x) => x !== id) : [...layout.hidden, id];
        commitLayout();
        box.querySelector(`[data-toggle="${id}"]`)?.focus();
      }),
  );
  box.querySelectorAll(".lay-grip").forEach((g) => {
    const id = g.parentElement.dataset.lay;
    g.onkeydown = (ev) => {
      const d = ev.key === "ArrowUp" ? -1 : ev.key === "ArrowDown" ? 1 : 0,
        i = layout.order.indexOf(id);
      if (!d || i + d < 0 || i + d >= layout.order.length) return;
      ev.preventDefault();
      layout.order.splice(i, 1);
      layout.order.splice(i + d, 0, id);
      commitLayout();
      box.querySelector(`[data-lay="${id}"] .lay-grip`)?.focus();
    };
    g.onpointerdown = (ev) => layDrag(ev, box, g.parentElement);
  });
}
// 拖曳中：拿起來的那一列跟著手指走，其他列滑開讓位；放開才存
function layDrag(ev, box, row) {
  if (ev.button > 0) return;
  ev.preventDefault();
  const rows = [...box.querySelectorAll(".lay-row")],
    from = rows.indexOf(row),
    rects = rows.map((r) => r.getBoundingClientRect()),
    h = rects[from].height + (rects[1] ? rects[1].top - rects[0].bottom : 0),
    y0 = ev.clientY;
  let to = from,
    raf = 0,
    dy = 0;
  row.classList.add("lifting");
  box.classList.add("dragging");
  haptic(12);
  try {
    row.querySelector(".lay-grip").setPointerCapture(ev.pointerId);
  } catch (e) {}
  const paint = () => {
    raf = 0;
    row.style.transform = `translate3d(0,${dy.toFixed(1)}px,0)`;
    const mid = rects[from].top + rects[from].height / 2 + dy;
    let n = from;
    rects.forEach((r, i) => {
      if (i < from && mid < r.top + r.height / 2) n = Math.min(n, i);
      if (i > from && mid > r.top + r.height / 2) n = Math.max(n, i);
    });
    if (n !== to) {
      to = n;
      sliderTick();
    }
    rows.forEach((r, i) => {
      if (r === row) return;
      const shift = from < to && i > from && i <= to ? -h : from > to && i < from && i >= to ? h : 0;
      r.style.transform = shift ? `translate3d(0,${shift}px,0)` : "";
    });
  };
  const move = (e) => {
    const first = rects[0].top - rects[from].top,
      lastR = rects[rects.length - 1].top - rects[from].top;
    dy = Math.max(first - 8, Math.min(lastR + 8, e.clientY - y0));
    if (!raf) raf = requestAnimationFrame(paint);
  };
  const up = () => {
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
    cancelAnimationFrame(raf);
    const id = row.dataset.lay;
    // 放到新位置：拿起來的那列滑進空位，其他列已經在位置上，滑完才重畫清單
    row.style.transition = "transform .18s cubic-bezier(.22,1,.36,1)";
    row.style.transform = `translate3d(0,${(to - from) * h}px,0)`;
    setTimeout(() => {
      rows.forEach((r) => (r.style.transform = r.style.transition = ""));
      row.classList.remove("lifting");
      box.classList.remove("dragging");
      if (to !== from) {
        layout.order.splice(from, 1);
        layout.order.splice(to, 0, id);
        commitLayout();
      }
    }, 190);
  };
  addEventListener("pointermove", move);
  addEventListener("pointerup", up);
  addEventListener("pointercancel", up);
}
function commitLayout() {
  lsSet(LAYOUT_KEY, JSON.stringify(layout));
  applyLayout();
  renderLayoutList();
  renderAll();
}
$("layoutReset").onclick = () => {
  lsDel(LAYOUT_KEY);
  layout = loadLayout();
  applyLayout();
  renderLayoutList();
  renderAll();
  toast("版面恢復預設了");
};
function bindSeg(id, store_, get, apply) {
  const seg = $(id),
    paint = () => seg.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === get()));
  seg.querySelectorAll("button").forEach(
    (b) =>
      (b.onclick = () => {
        apply(b.dataset.v);
        lsSet(store_, b.dataset.v);
        paint();
        renderChart();
      }),
  );
  paint();
}
const R = document.documentElement;
function syncThemeMeta() {
  const t = R.dataset.theme,
    dark = t === "dark" || (t !== "light" && matchMedia("(prefers-color-scheme: dark)").matches),
    c = dark ? "#0d0811" : "#fff5f8";
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.removeAttribute("media");
    m.content = c;
  });
}
bindSeg(
  "hRange",
  "love-base-hrange",
  () => hRange,
  (v) => (hRange = v),
);
bindSeg(
  "segTheme",
  "love-base-theme",
  () => R.dataset.theme || "system",
  (v) => {
    if (v === "system") delete R.dataset.theme;
    else R.dataset.theme = v;
    syncThemeMeta();
  },
);
syncThemeMeta();
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncThemeMeta);
bindSeg(
  "segFont",
  "love-base-font",
  () => R.dataset.font || "m",
  (v) => {
    R.dataset.font = v;
  },
);
// 開場動畫：預設一天播一次；選「每次打開」就每次打開網站都播（判斷寫在 index.html 開頭的小程式）
bindSeg(
  "segSplash",
  "love-base-splash-mode",
  () => (lsGet("love-base-splash-mode") === "always" ? "always" : "daily"),
  () => {},
);
bindSeg(
  "segOrigPre",
  "love-base-orig-pre",
  () => String(origPreDays() || "off"),
  () => {
    prefetchPartnerOrigs.at = 0;
  },
);
// 33：晚上提醒時間存在雲端（每天自動提醒的程式要讀），兩個人各自設定
function evePref() {
  return store.prefs.find((x) => x.id === myName())?.eve || "21";
}
function paintEve() {
  $("segEve")
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === evePref())));
}
$("segEve")
  .querySelectorAll("button")
  .forEach(
    (b) =>
      (b.onclick = async () => {
        const me = myName(),
          v = b.dataset.v,
          old = store.prefs.find((x) => x.id === me),
          before = old ? { ...old } : null;
        if (!db) return toast("要先連上雲端才能設定");
        if (old) old.eve = v;
        else store.prefs.push({ id: me, eve: v });
        paintEve();
        sliderTick();
        try {
          await commit(xRef("prefs", me).set({ eve: v, by: me, at: nowIso() }, { merge: true }));
          toast(v === "off" ? "晚上不提醒了" : `晚上 ${v}:00 還沒寫就提醒你`);
        } catch (e) {
          store.prefs = store.prefs.filter((x) => x.id !== me);
          if (before) store.prefs.push(before);
          paintEve();
          toast(NOSAVE);
        }
      }),
  );
// 測試震動：按下去直接震，並顯示是卡在瀏覽器還是手機設定
$("hapticTest").onclick = () => {
  let res = "這個瀏覽器不支援震動";
  try {
    if (navigator.vibrate) res = navigator.vibrate([200, 100, 200]) ? "已經叫手機震了" : "被瀏覽器擋下來";
    else iosHaptic();
  } catch (e) {
    res = "發生錯誤";
  }
  $("hapticInfo").textContent =
    `${res} · 震動開關：${hapticOn ? "開" : "關"} · 強度：${{ light: "輕", mid: "中", strong: "強" }[hapticLv]}`;
};
bindSeg(
  "segHapticLv",
  HAPTIC_LV_KEY,
  () => hapticLv,
  (v) => {
    hapticLv = HAPTIC_LV[v] ? v : "mid";
  },
);
bindSeg(
  "segHaptic",
  HAPTIC_KEY,
  () => (hapticOn ? "on" : "off"),
  (v) => {
    hapticOn = v !== "off";
  },
);
applyLayout();
renderLayoutList();

// 一次只顯示一個區塊：底部分頁或側邊欄選分類，分類裡用上方的小標籤切換
// 每一頁記住滑到哪裡，切回來時停在原本的位置
const scrollPos = {};
// 真的在畫面上（不是藏起來的分頁裡）：沒在看的分頁現在是「先排好版、藏起來」，量得到位置但看不到
function shownNow(el) {
  return !!el && el.offsetParent !== null && !el.closest(".wrap>section:not(.current)");
}
function setView(id) {
  const sec = $(id);
  if (!sec || sec.hidden || !CATS.some((c) => c.secs.includes(id))) id = "today";
  if (booted && id !== view) sliderTick();
  const changed = id !== view;
  if (booted && changed && view) scrollPos[view] = scrollY;
  // 換頁方向：往右邊的分頁走，內容從右邊滑進來；往左就從左邊
  if (booted && changed && view) {
    const order = CATS.flatMap((x) => x.secs);
    const root = document.documentElement;
    root.dataset.dir = order.indexOf(id) > order.indexOf(view) ? "f" : "b";
  }
  view = id;
  const c = CATS.find((x) => x.secs.includes(id));
  lastSub[c.id] = id;
  document.documentElement.dataset.view = c.id;
  document.querySelectorAll(".wrap>section").forEach((x) => {
    const on = x.id === id;
    if (on && !x.classList.contains("current")) x.classList.remove("settled");
    x.classList.toggle("current", on);
    x.classList.toggle("open", on);
  });
  // 換頁時卡片一張接一張滑進來；滑完（或剛打開網站，開場已經有自己的動畫）就標成 settled，之後重畫不會再播一次
  clearTimeout(setView.t);
  const cur = $(id);
  if (!booted) cur.classList.add("settled");
  else setView.t = setTimeout(() => cur.classList.add("settled"), 650);
  renderNav();
  renderOpen();
  // 進到日記頁就算看過對方今天的日記（照片要停在對方那邊才算），今天頁的提醒跟著消失
  if (id === "quests" && db && dataReady) {
    const had = partnerNew();
    markPartnerSeen(phWho === "other" ? "all" : "diary");
    if (had.pics.length && phWho === "other") renderTodayPhotos();
    renderNewNudge();
  }
  if (booted && changed) restoreScroll(id);
}
function restoreScroll(id) {
  const y = scrollPos[id] || 0;
  scrollTo(0, y);
  // 內容還在畫時頁面可能不夠長，等畫好再捲一次
  if (y) requestAnimationFrame(() => requestAnimationFrame(() => view === id && scrollTo(0, y)));
}
let pendingCalTarget = "";
function focusCalTarget(d) {
  if (view !== "calendar" || calDay !== d) return;
  document.documentElement.classList.remove("no-anchor");
  renderCalendar();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const box = $("calDetail");
      if (!box) return;
      box.scrollIntoView({ block: "start", behavior: "smooth" });
      box.classList.remove("flash");
      void box.offsetWidth;
      box.classList.add("flash");
    }),
  );
}
function openFor(id, noScroll) {
  closePop(undefined, true);
  // 時光膠囊現在是今天頁上的浮動卡片（通知、提醒連過來時也一樣）
  if (id === "capsule") {
    setView("today");
    openCapsule();
    return;
  }
  // 「一個月前的今天」早上的推播連過來
  if (id === "otd") {
    setView("today");
    renderOnThisDay();
    openPop("otdPop");
    return;
  }
  let calTarget = "";
  if (typeof id === "string" && id.startsWith("calendar:")) {
    const d = id.slice(9);
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
      calTarget = d;
      calMonth = d.slice(0, 7);
      calDay = d;
    }
    id = "calendar";
  }
  const el = $(id),
    sec = el && el.closest("section");
  if (!sec) {
    setView("today");
    if (!noScroll) scrollTo(0, 0);
    return;
  }
  setView(sec.id);
  if (calTarget && view === "calendar") renderCalendar();
  for (let d = el.closest("details"); d; d = d.parentElement?.closest("details")) d.open = true;
  if (noScroll) return;
  // 要捲到頁面中間某個位置（例如「看那天」）時，開站時擋住瀏覽器自己跳的 no-anchor 先拿掉
  const letScroll = () => document.documentElement.classList.remove("no-anchor");
  if (calTarget) {
    if (!dataReady) {
      pendingCalTarget = calTarget;
      return;
    }
    letScroll();
    // 指定某一天：捲到那天的日記和照片，並閃一下讓人知道在哪
    scrollTo(0, 0);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const box = $("calDetail");
        box.scrollIntoView({ block: "start", behavior: "smooth" });
        box.classList.remove("flash");
        void box.offsetWidth;
        box.classList.add("flash");
      }),
    );
    return;
  }
  if (el === sec) restoreScroll(sec.id);
  else {
    letScroll();
    el.scrollIntoView({ block: "start" });
  }
}
document.addEventListener("click", (ev) => {
  const a = ev.target.closest('a[href^="#"]');
  if (!a) return;
  ev.preventDefault();
  const c = a.dataset.c && CATS.find((x) => x.id === a.dataset.c),
    secs = c && catSecs(c),
    id = c ? (secs.includes(lastSub[c.id]) ? lastSub[c.id] : secs[0]) : a.getAttribute("href").slice(1);
  if (id === view && scrollY > 10) {
    haptic(14);
    scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    return;
  }
  openFor(id);
  history.pushState(null, "", "#" + id);
});
window.addEventListener("popstate", () => {
  if (!$("recap").hidden) {
    stopRecap();
    return;
  }
  if (!$("slideshow").hidden) {
    stopShow();
    return;
  }
  if (!$("lightbox").hidden) {
    closePhoto();
    return;
  }
  if (popBacking) {
    popBacking = false;
    return;
  }
  if (openPops().length) {
    closePop(undefined, true);
    return;
  }
  openFor(location.hash.slice(1) || "today");
});
// 手機打字跳出鍵盤時自動藏起底部導覽列，避免被鍵盤頂起擋住畫面或誤觸
(() => {
  const isTextField = (el) => {
    if (!el) return false;
    if (el.tagName === "TEXTAREA") return true;
    if (el.tagName !== "INPUT") return false;
    return !/^(checkbox|radio|file|hidden|button|submit|reset|date|time|color|range)$/i.test(el.type || "text");
  };
  const isActiveTextField = () => {
    const el = document.activeElement;
    return isTextField(el) && el.isConnected && shownNow(el);
  };
  let kbTimer = 0;
  const syncKb = () => {
    clearTimeout(kbTimer);
    kbTimer = setTimeout(() => {
      if (!isActiveTextField()) document.documentElement.classList.remove("kb-open");
    }, 80);
  };
  document.addEventListener("focusin", (ev) => {
    if (!isTextField(ev.target)) return;
    clearTimeout(kbTimer);
    document.documentElement.classList.add("kb-open");
  });
  document.addEventListener("focusout", syncKb);
  document.addEventListener("submit", syncKb, true);
  window.addEventListener("blur", syncKb);
  window.addEventListener("hashchange", syncKb);
  window.addEventListener("popstate", syncKb);
  document.addEventListener("visibilitychange", syncKb);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", syncKb);
  // 鍵盤高度：手機鍵盤是蓋在畫面上（網頁本身不變矮），用看得到的範圍算出被蓋住多少，讓浮動卡片停在鍵盤上面
  const vv = window.visualViewport;
  const lift = () => {
    const kb = vv ? Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) : 0;
    R.style.setProperty("--kb", (kb > 60 ? kb : 0) + "px");
    R.classList.toggle("kb-up", kb > 60); // 真的有鍵盤才移版面（電腦點輸入框不會動）
  };
  if (vv) {
    vv.addEventListener("resize", lift);
    vv.addEventListener("scroll", lift);
  }
  // 在浮動卡片裡點輸入框：等鍵盤出來後，把卡片捲到看得到這一格和它的送出按鈕
  document.addEventListener("focusin", (ev) => {
    const card = isTextField(ev.target) && ev.target.closest(".pop-card, .gate");
    if (!card) return;
    setTimeout(() => {
      if (document.activeElement !== ev.target) return;
      lift();
      const btn = ev.target.form && ev.target.form.querySelector('[type="submit"]'),
        f = ev.target.getBoundingClientRect(),
        c = card.getBoundingClientRect();
      // 輸入框和送出按鈕一起放得下才捲到按鈕，不然只確保輸入框看得到
      const visH = Math.min(c.bottom, vv ? vv.height + vv.offsetTop : innerHeight) - Math.max(c.top, 0),
        both = btn && !btn.hidden && btn.getBoundingClientRect().bottom - f.top < visH - 24;
      (both ? btn : ev.target).scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 350);
  });
  document.addEventListener("focusout", () => setTimeout(lift, 120));
})();
function activateCat(cid, noScroll) {
  const c = CATS.find((x) => x.id === cid);
  if (!c) return;
  const secs = catSecs(c);
  if (!secs.length) return;
  if (CATS.find((x) => x.secs.includes(view)) === c) return;
  const id = secs.includes(lastSub[c.id]) ? lastSub[c.id] : secs[0];
  openFor(id, noScroll);
  history.replaceState(null, "", "#" + id);
}
// 拖曳選單時頁面是在手指移動中切換的，iPhone 只在手指放開時才允許震動，所以放開時補震一下
let dragFrom = null;
function dragEndTick() {
  sliderDragEndTick(dragFrom !== null && dragFrom !== view);
  dragFrom = null;
}
function bindNavDrag(navId, padPx, itemSel, itemAttr, propI, getItems, onHover, onEndExtra) {
  const nav = $(navId);
  let timer = 0,
    pending = null,
    rect = null,
    items = null,
    lastIdx = -1,
    raf = 0,
    curX = 0;
  nav.addEventListener(
    "touchstart",
    () => {
      dragFrom = view;
      rect = nav.getBoundingClientRect();
      items = getItems();
      lastIdx = -1;
    },
    { passive: true },
  );
  nav.addEventListener(
    "touchmove",
    (ev) => {
      const t = ev.touches[0];
      if (!t) return;
      ev.preventDefault();
      curX = t.clientX;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = rect || (rect = nav.getBoundingClientRect()),
          list = items || (items = getItems()),
          n = list.length || 1,
          w = (r.width - padPx * 2) / n,
          pos = Math.max(0, Math.min(n - 1, (curX - r.left - padPx - w / 2) / w)),
          idx = Math.max(0, Math.min(n - 1, Math.floor((curX - r.left - padPx) / w)));
        nav.classList.add("dragging");
        nav.style.setProperty(propI, pos.toFixed(3));
        if (idx !== lastIdx) {
          lastIdx = idx;
          const id = list[idx];
          if (id) {
            nav.querySelectorAll(itemSel).forEach((a) => a.setAttribute("aria-current", a.dataset[itemAttr] === id));
            if (pending !== id) {
              pending = id;
              clearTimeout(timer);
              timer = setTimeout(() => {
                timer = 0;
                if (pending) onHover(pending);
              }, 45);
            }
          }
        }
      });
    },
    { passive: false },
  );
  ["touchend", "touchcancel"].forEach((evName) =>
    nav.addEventListener(
      evName,
      () => {
        const moved = dragFrom !== null;
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        rect = null;
        items = null;
        lastIdx = -1;
        if (timer) {
          clearTimeout(timer);
          timer = 0;
        }
        if (pending) onHover(pending);
        pending = null;
        const changed = moved && dragFrom !== view;
        dragEndTick();
        if (nav.classList.contains("dragging")) {
          nav.classList.remove("dragging");
          renderNav();
        }
        if (onEndExtra) onEndExtra(changed);
      },
      { passive: true },
    ),
  );
}
bindNavDrag(
  "tabBar",
  5,
  "a[data-c]",
  "c",
  "--tab-i",
  () => CATS.filter((x) => catSecs(x).length).map((x) => x.id),
  (cid) => activateCat(cid, true),
);
bindNavDrag(
  "subNav",
  4,
  "a[data-sub]",
  "sub",
  "--sub-i",
  () => {
    const cur = CATS.find((c) => c.secs.includes(view));
    return cur ? catSecs(cur) : [];
  },
  (sid) => {
    if (sid !== view) {
      setView(sid);
      history.replaceState(null, "", "#" + sid);
    }
  },
);

// 所有 .filter 分段切換槽都支援滑塊動畫、手指／滑鼠左右拖曳切換與統一震動回饋
function syncFilterBar(el) {
  if (!el || el.classList.contains("dragging")) return;
  const btns = [...el.querySelectorAll("button")];
  const n = btns.length || 1;
  const idx = Math.max(
    0,
    btns.findIndex((b) => b.getAttribute("aria-pressed") === "true"),
  );
  el.style.setProperty("--fil-n", n);
  el.style.setProperty("--fil-i", idx);
}
(() => {
  const obs = new MutationObserver((list) => {
    const seen = new Set();
    for (const m of list) {
      const el = m.target.nodeType === 1 ? m.target.closest(".filter") : null;
      if (el && !seen.has(el)) {
        seen.add(el);
        syncFilterBar(el);
      }
    }
  });
  document.querySelectorAll(".filter").forEach((el) => {
    syncFilterBar(el);
    obs.observe(el, { attributes: true, childList: true, subtree: true, attributeFilter: ["aria-pressed"] });
    const isHapticSeg = el.id === "segHaptic" || el.id === "segHapticLv";
    let active = false,
      startIdx = -1,
      lastIdx = -1,
      dragChanged = false,
      fromDrag = false,
      clickWasPressed = false,
      dragTimer = 0,
      pendingBtn = null,
      filRect = null,
      filBtns = null,
      filRaf = 0,
      filX = 0;
    const fireDragClick = (b) => {
      fromDrag = true;
      try {
        b.click();
      } finally {
        fromDrag = false;
      }
    };
    const beginDrag = () => {
      active = true;
      filRect = el.getBoundingClientRect();
      filBtns = [...el.querySelectorAll("button")];
      startIdx = filBtns.findIndex((b) => b.getAttribute("aria-pressed") === "true");
      lastIdx = startIdx;
      dragChanged = false;
    };
    el.addEventListener(
      "click",
      (ev) => {
        const b = ev.target.closest("button");
        clickWasPressed = !!b && b.getAttribute("aria-pressed") === "true";
      },
      true,
    );
    el.addEventListener("click", (ev) => {
      if (!ev.target.closest("button")) return;
      if (fromDrag) {
        if (isHapticSeg) sliderTick(true);
        return;
      }
      if (!clickWasPressed) sliderTick(isHapticSeg);
    });
    const onMove = (clientX) => {
      filX = clientX;
      if (filRaf) return;
      filRaf = requestAnimationFrame(() => {
        filRaf = 0;
        const btns = filBtns || (filBtns = [...el.querySelectorAll("button")]);
        const n = btns.length;
        if (n < 2) return;
        const r = filRect || (filRect = el.getBoundingClientRect());
        const w = (r.width - 8) / n;
        const pos = Math.max(0, Math.min(n - 1, (filX - r.left - 4 - w / 2) / w));
        const idx = Math.max(0, Math.min(n - 1, Math.floor((filX - r.left - 4) / w)));
        el.classList.add("dragging");
        el.style.setProperty("--fil-n", n);
        el.style.setProperty("--fil-i", pos.toFixed(3));
        if (idx !== lastIdx) {
          lastIdx = idx;
          dragChanged = idx !== startIdx;
          if (!isHapticSeg) sliderTick();
          btns.forEach((b, i) => b.setAttribute("aria-pressed", String(i === idx)));
          pendingBtn = btns[idx];
          clearTimeout(dragTimer);
          dragTimer = setTimeout(() => {
            dragTimer = 0;
            if (pendingBtn) {
              const b = pendingBtn;
              pendingBtn = null;
              fireDragClick(b);
            }
          }, 40);
        }
      });
    };
    const onEnd = () => {
      if (!active && !el.classList.contains("dragging")) return;
      const changed = dragChanged;
      active = false;
      startIdx = -1;
      lastIdx = -1;
      dragChanged = false;
      if (filRaf) {
        cancelAnimationFrame(filRaf);
        filRaf = 0;
      }
      filRect = null;
      filBtns = null;
      if (dragTimer) {
        clearTimeout(dragTimer);
        dragTimer = 0;
      }
      if (pendingBtn) {
        const b = pendingBtn;
        pendingBtn = null;
        fireDragClick(b);
      }
      sliderDragEndTick(changed);
      if (el.classList.contains("dragging")) {
        el.classList.remove("dragging");
        syncFilterBar(el);
      }
    };
    el.addEventListener("touchstart", beginDrag, { passive: true });
    el.addEventListener(
      "touchmove",
      (ev) => {
        const t = ev.touches[0];
        if (!t) return;
        ev.preventDefault();
        onMove(t.clientX);
      },
      { passive: false },
    );
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onEnd, { passive: true });
    // 滑鼠：真的拖動超過 4px 才抓住滑鼠開始拖曳；只是點一下就照一般按鈕處理
    // （一按下就抓住的話，放開時的 click 會算在整排切換列上，按鈕收不到，電腦上點了沒反應）
    let mouseX0 = null,
      captured = false;
    el.addEventListener("pointerdown", (ev) => {
      if (ev.pointerType === "mouse" && ev.button === 0) {
        mouseX0 = ev.clientX;
        captured = false;
      }
    });
    el.addEventListener("pointermove", (ev) => {
      if (ev.pointerType !== "mouse" || mouseX0 === null) return;
      if (!captured) {
        if (Math.abs(ev.clientX - mouseX0) < 4) return;
        captured = true;
        beginDrag();
        el.setPointerCapture?.(ev.pointerId);
      }
      onMove(ev.clientX);
    });
    el.addEventListener("pointerup", (ev) => {
      if (ev.pointerType !== "mouse") return;
      mouseX0 = null;
      if (captured) onEnd();
      captured = false;
    });
    el.addEventListener("pointercancel", (ev) => {
      if (ev.pointerType !== "mouse") return;
      mouseX0 = null;
      if (captured) onEnd();
      captured = false;
    });
  });
})();
// 在頁面中間左右滑動切換頁面：滑得夠遠，或是短而快的一撥都算
// 手指放在可以左右捲動的區塊（例如一排照片）上時，只捲那一排，不換頁
// 正在打字（鍵盤打開）時不換頁；沒在打字的輸入框上照常可以左右滑
function typing() {
  const a = document.activeElement;
  return (
    !!a &&
    (a.tagName === "TEXTAREA" ||
      (a.tagName === "INPUT" && !/^(button|checkbox|radio|range|file|submit)$/.test(a.type)) ||
      a.isContentEditable)
  );
}
function inHScroll(el) {
  for (; el && el !== document.body; el = el.parentElement) {
    if (el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
  }
  return false;
}
// 左右滑換分類頁：頁面跟著手指走，放開時滑得夠遠（或夠快）就換頁，不然彈回原位
(() => {
  let sx = null,
    sy = 0,
    st = 0,
    onPhoto = false,
    mode = "", // ""：還沒判斷方向；"h"：左右滑（跟手）；"v"：上下捲（不管）
    sec = null,
    target = null,
    dx = 0;
  const neighbor = (d) => {
    const vis = CATS.filter((c) => catSecs(c).length),
      cur = CATS.find((c) => c.secs.includes(view));
    return vis[vis.indexOf(cur) + (d < 0 ? 1 : -1)] || null;
  };
  const clear = (el) => {
    if (!el) return;
    el.style.transition = el.style.transform = el.style.opacity = el.style.animation = "";
    // 拿掉 animation:none 時不要讓進場動畫重播一次
    el.classList.add("settled");
  };
  const snapBack = (el) => {
    el.style.transition = "transform .26s cubic-bezier(.22,1.22,.36,1),opacity .2s ease";
    el.style.transform = "translate3d(0,0,0)";
    el.style.opacity = "1";
    setTimeout(() => clear(el), 280);
  };
  document.addEventListener(
    "touchstart",
    (ev) => {
      sx = null;
      mode = "";
      if (
        ev.touches.length > 1 ||
        !$("lightbox").hidden ||
        !$("gate").hidden ||
        ev.target.closest(
          "select,input[type=range],#hearts,#subNav,#tabBar,.filter,.chart,.ph-stage,.swipe,.pop-wrap,#calGrid",
        ) ||
        typing() ||
        inHScroll(ev.target)
      )
        return;
      const tx = ev.touches[0].clientX;
      // 螢幕左右最邊緣留給手機系統手勢（例如 iPhone 返回上一頁），不要搶著換頁
      if (tx < 24 || tx > innerWidth - 24) return;
      sx = tx;
      sy = ev.touches[0].clientY;
      st = Date.now();
      dx = 0;
      onPhoto = !!ev.target.closest("img,[data-open],.ph-slot,.ph-big,.wall-grid,#wall,#todayPhotos");
      sec = document.querySelector(".wrap>section.current");
    },
    { passive: true },
  );
  document.addEventListener(
    "touchmove",
    (ev) => {
      if (sx === null || mode === "v") return;
      const t = ev.touches[0],
        mx = t.clientX - sx,
        my = t.clientY - sy;
      if (!mode) {
        if (Math.abs(mx) < 10 && Math.abs(my) < 10) return;
        // 照片上要更水平才算左右滑，避免看照片時不小心換頁
        mode = Math.abs(mx) > Math.abs(my) * (onPhoto ? 2.5 : 1.2) ? "h" : "v";
        if (mode === "v") return;
        if (sec) {
          sec.style.animation = "none";
          sec.style.transition = "none";
        }
      }
      ev.preventDefault();
      dx = mx;
      target = neighbor(dx);
      if (!sec) return;
      // 這邊沒有下一頁：只讓它拉一點點，像橡皮筋
      const x = target ? dx : dx * 0.22;
      sec.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      sec.style.opacity = target ? String(Math.max(0.55, 1 - Math.abs(dx) / innerWidth / 1.5)) : "1";
    },
    { passive: false },
  );
  const end = () => {
    if (sx === null) return;
    sx = null;
    if (mode !== "h") return;
    mode = "";
    const el = sec,
      ax = Math.abs(dx),
      fast = ax >= 40 && ax / Math.max(1, Date.now() - st) > 0.45,
      go = target && (ax > innerWidth * (onPhoto ? 0.3 : 0.22) || fast);
    if (!el) return;
    if (!go) return snapBack(el);
    // 舊頁往手指的方向滑出去一小段，新頁從另一邊接著滑進來
    el.style.transition = "transform .12s ease-out,opacity .12s ease-out";
    el.style.transform = `translate3d(${(dx + (dx < 0 ? -1 : 1) * innerWidth * 0.12).toFixed(1)}px,0,0)`;
    // 不要淡到全透明：深色模式下會像整個畫面閃一下空白
    el.style.opacity = "0.4";
    const next = target;
    setTimeout(() => {
      clear(el);
      activateCat(next.id);
    }, 120);
  };
  document.addEventListener("touchend", end, { passive: true });
  document.addEventListener(
    "touchcancel",
    () => {
      if (mode === "h" && sec) snapBack(sec);
      sx = null;
      mode = "";
    },
    { passive: true },
  );
})();

// 今天的日記放在最前面；自己今天寫過就先收起表單，有草稿或正在編輯時一定打開
let diaryFormOpen = false;
function renderDiaryToday() {
  const tk = key(today()),
    me = myName(),
    list = entries.filter((e) => e.date === tk).sort(byAt),
    mine = list.some((e) => e.by === me);
  const draft = !!lsGet(DRAFT_KEY);
  $("diaryForm").hidden = !(!mine || diaryFormOpen || editId || draft);
  $("dNew").hidden = !mine || !!editId || draft;
  $("dNew").innerHTML = diaryFormOpen ? "收起" : ico("pencil") + "再寫一篇";
  $("diaryN").textContent = `${entries.length} 篇`;
  const box = $("diaryToday");
  box.innerHTML = list.map((e) => diaryCard(e, "today")).join("");
  const fresh = justIn && !justIn.popped && box.querySelector(".just-in");
  if (fresh) {
    justIn.popped = true;
    popFloat(fresh, "💌");
  }
  // 正在看日記頁時對方寫了新的：直接算看過，回到今天頁不會再提醒
  if (view === "quests" && !document.hidden && db && dataReady && partnerNew().diary.length) {
    markPartnerSeen("diary");
    renderNewNudge();
  }
  bindEntryActs(box, "today");
}
$("diaryMore").addEventListener("toggle", () => {
  if ($("diaryMore").open) renderEntries();
});
$("dNew").onclick = () => {
  diaryFormOpen = !diaryFormOpen;
  if (!diaryFormOpen) $("dDate").value = key(today());
  renderDiaryToday();
  if (diaryFormOpen) growAll();
};

// 照片壓縮尺寸：原圖最多約 300KB，放得下原本兩倍以上的張數
const PHOTO_MAX = 420000;
const shrinkFull = (im) => shrink(im, 1280, PHOTO_MAX, 0.76),
  shrinkThumb = (im) => shrink(im, 420, 60000, 0.72);

// 日記照片：一篇最多 9 張，每張存成 photos/pics 各一筆，用 entry 欄位指回日記
const DIARY_PH_MAX = 9;
let diaryUp = null,
  diaryUpProg = "",
  addTarget = null,
  _entryMeta = null;
function entryMetaMap() {
  if (_entryMeta) return _entryMeta;
  const repliesByEntry = new Map(),
    photosByEntry = new Map(),
    dailyPhotosByKey = new Map(),
    firstEntryIds = new Set(),
    seenFirst = new Set();
  [...store.replies].sort(byAt).forEach((r) => {
    if (!repliesByEntry.has(r.entry)) repliesByEntry.set(r.entry, []);
    repliesByEntry.get(r.entry).push(r);
  });
  calAllPhotos().forEach((p) => {
    if (p.trashed) return;
    if (p.entry) {
      if (!photosByEntry.has(p.entry)) photosByEntry.set(p.entry, []);
      photosByEntry.get(p.entry).push(p);
    } else if (p.date && p.by) {
      const k = p.date + "_" + p.by;
      if (!dailyPhotosByKey.has(k)) dailyPhotosByKey.set(k, []);
      dailyPhotosByKey.get(k).push(p);
    }
  });
  for (const list of photosByEntry.values()) list.sort(byAt);
  for (const [k, list] of dailyPhotosByKey) list.sort((a, b) => (b.id === k) - (a.id === k) || byAt(a, b));
  [...entries]
    .sort((a, b) => (String(a.date) + a.at).localeCompare(String(b.date) + b.at))
    .forEach((e) => {
      const k = e.date + "_" + e.by;
      if (!seenFirst.has(k)) {
        seenFirst.add(k);
        firstEntryIds.add(e.id);
      }
    });
  _entryMeta = { repliesByEntry, photosByEntry, dailyPhotosByKey, firstEntryIds };
  return _entryMeta;
}
const entryPhotos = (id) => entryMetaMap().photosByEntry.get(id) || [];
function pickFiles(files, max) {
  return [...files]
    .filter((f) => /^image\//.test(f.type) || /\.(heic|heif|jpe?g|png|webp|gif)$/i.test(f.name))
    .slice(0, Math.max(0, max));
}
$("dPhotoFile").addEventListener("change", async () => {
  const files = $("dPhotoFile").files,
    target = addTarget;
  addTarget = null;
  if (!files || !files.length || !target) return;
  const e = entries.find((x) => x.id === target);
  if (!e) return;
  const list = pickFiles(files, DIARY_PH_MAX - entryPhotos(e.id).length);
  if (list.length < files.length) toast(`一篇最多 ${DIARY_PH_MAX} 張，只放前 ${list.length} 張`);
  const n = await uploadQueue(
    e.id,
    e.date,
    list.map((f) => ({ file: f })),
  );
  if (n) {
    saveToast(`加了 ${n} 張照片 📷`, navigator.onLine);
    const targetHash = e.date === key(today()) ? "#quests" : "#calendar:" + e.date;
    notifyPartner("📷 日記新照片", `${myName()}在日記加了 ${n} 張照片`, targetHash, "dphoto-" + e.id, lastUploadWriteP);
  }
});
document.addEventListener("click", (ev) => {
  const a = ev.target.closest("[data-addph]");
  if (a && !a.disabled) {
    if (!navigator.onLine) {
      toast("沒有網路，連上後再加照片");
      return;
    }
    if (diaryUp) return;
    addTarget = a.dataset.addph;
    $("dPhotoFile").value = "";
    $("dPhotoFile").click();
  }
});
let lastUploadWriteP = Promise.resolve();
async function uploadQueue(entryId, date, list) {
  if (!db || !list.length) return 0;
  diaryUp = entryId;
  diaryUpProg = list.length > 1 ? `1 / ${list.length}` : "";
  renderAll();
  let ok = 0;
  const writePs = [],
    savedList = [];
  await withBusy(async () => {
    for (let i = 0; i < list.length; i++) {
      diaryUpProg = list.length > 1 ? `${i + 1} / ${list.length}` : "";
      document.querySelectorAll(`[data-addph="${entryId}"]`).forEach((b) => {
        b.classList.add("uploading");
        b.innerHTML = upHtml(diaryUpProg); // esc-ok: 自己畫的角色，進度在 upHtml 裡 esc
      });
      try {
        const saved = await savePhoto(list[i].file, date, { entry: entryId, deferOrig: true });
        writePs.push(saved._writeP);
        savedList.push(saved);
        ok++;
        if (i < list.length - 1) renderAll();
      } catch (e) {
        toast(e && e.message === "decode" ? "有一張照片讀不到，先跳過" : "有一張照片沒傳成功，可以之後再加");
      }
    }
  });
  if (ok) Promise.allSettled(savedList.map((x) => x._origP)).then(() => origFlush());
  (list || []).forEach((q) => q.url && URL.revokeObjectURL(q.url));
  lastUploadWriteP = Promise.all(writePs);
  // 沒存成功的照片可以在提示上按「再試一次」，用同一批照片重傳到同一篇日記
  settlePhotos(
    savedList,
    () => "有照片沒傳成功",
    (fs) =>
      entries.some((x) => x.id === entryId) && !diaryUp
        ? uploadQueue(
            entryId,
            date,
            fs.map((f) => ({ file: f })),
          ).then((n) => n && saveToast(`加了 ${n} 張照片 📷`, navigator.onLine))
        : null,
  );
  diaryUp = null;
  diaryUpProg = "";
  updateSyncStatus();
  renderAll();
  return ok;
}

// 回應日記：留言和表情貼圖都存成獨立資料，不佔日記本身的欄位
// 日記回應：資料照舊存表情符號，畫面上換成同一套線條圖示（按下去變成那個表情的顏色）
const REACTS = ["❤️", "😂", "😭"];
// 舊的表情併到相近的那一個（🥺 以前是第三個，現在算哭哭）
const REACT_ALIAS = { "🥺": "😭", "🥹": "😭", "🥰": "😍", "😘": "😍", "🫶": "🤗" };
const reN = (t) => REACT_ALIAS[t] || t;
const REACT_IC = {
  "❤️": ["heart", "var(--pink)", "愛心"],
  "😂": ["laughcry", "var(--gold)", "笑哭"],
  "😭": ["cry", "var(--ice)", "哭哭"],
  "😍": ["r-love", "var(--pink)", "好喜歡"],
  "🤗": ["r-hug", "var(--pink)", "抱抱"],
  "👏": ["r-clap", "var(--gold)", "拍手"],
  "🔥": ["r-fire", "#ff6b2c", "好棒"],
  "💯": ["r-star", "var(--gold)", "滿分"],
};
const reactLabel = (em) => (REACT_IC[em] || [, , em])[2];
const reactIco = (em) => (REACT_IC[em] ? ico(REACT_IC[em][0]) : esc(em));
const reactStyle = (em) => (REACT_IC[em] ? ` style="--rc:${REACT_IC[em][1]}"` : "");
// 按「＋」才跳出的更多表情（有人用過才會出現在那篇日記的表情列；🥰👏 是舊版常駐的，舊貼圖照樣顯示）
const MORE_REACTS = ["😍", "🤗", "👏", "🔥", "💯"];
let replyTo = null;
const replyFormEl = $("replyForm"),
  replyTextEl = $("replyText");
function entryExtras(e, where) {
  const me = myName(),
    meta = entryMetaMap(),
    rs = meta.repliesByEntry.get(e.id) || [],
    texts = rs.filter((r) => r.kind === "text"),
    emos = rs.filter((r) => r.kind === "emo"),
    first = meta.firstEntryIds.has(e.id);
  const own = meta.photosByEntry.get(e.id) || [],
    phs = [...(where === "list" && first ? meta.dailyPhotosByKey.get(e.date + "_" + e.by) || [] : []), ...own];
  const canAdd = db && !photoErr && e.by === me && own.length < DIARY_PH_MAX;
  const upLabel = upHtml(diaryUpProg);
  const addBtn = canAdd
    ? `<button type="button" class="btn ghost${diaryUp === e.id ? " uploading" : ""}" data-addph="${esc(e.id)}" ${diaryUp === e.id ? "disabled" : ""}` +
      `>${diaryUp === e.id ? upLabel : ico("camera") + "加照片"}</button>`
    : "";
  const reactBtns = [...new Set([...REACTS, ...emos.map((r) => reN(r.text)).filter((t) => MORE_REACTS.includes(t))])]
    .map((em) => {
      const who = [
          ...new Set(
            emos
              .filter((r) => reN(r.text) === em)
              .map((r) => r.by)
              .filter(Boolean),
          ),
        ],
        mine = who.includes(me);
      return (
        `<button type="button" class="react-btn${who.length ? " has" : ""}${mine ? " on" : ""}" data-react="${esc(e.id)}" data-em="${em}"${reactStyle(em)} ` +
        `aria-pressed="${mine}" aria-label="${reactLabel(em)}" title="${who.length ? esc(who.join("、")) : reactLabel(em)}">${reactIco(em)}` +
        `${who.length ? `<small>${who.map((n) => avatar(n)).join("")}</small>` : ""}</button>`
      );
    })
    .join("");
  return (
    `${phs.length ? `<div class="wall-grid">${phs.map((p) => photoBtn(p, "")).join("")}</div>` : ""}` +
    `${texts.length ? `<div class="replies">${texts.map((r) => replyHtml(r, me)).join("")}</div>` : ""}` +
    `<div class="reply-bar"><div class="react-bar">${reactBtns}<button type="button" class="react-btn react-more" ` +
    `data-reactmore="${esc(e.id)}" aria-label="更多表情" aria-haspopup="menu">${ico("plus")}</button></div><button type="button" class="btn ghost" data-reply="${esc(e.id)}" data-where="${where}` +
    `">${ico("message")}回應</button></div>${addBtn ? `<div class="entry-acts">${addBtn}</div>` : ""}<div data-replyslot="${where}:${esc(e.id)}"></div>`
  );
}
function closeReply() {
  replyTo = null;
  replyFormEl.hidden = true;
  document.body.append(replyFormEl);
}
$("replyClose").onclick = closeReply;
function attachReply(where) {
  if (!replyTo || replyTo.where !== where) return;
  const slot = document.querySelector(`[data-replyslot="${where}:${replyTo.entry}"]`);
  if (!slot) {
    closeReply();
    return;
  }
  replyFormEl.hidden = false;
  slot.append(replyFormEl);
  replyTextEl.focus({ preventScroll: true });
}
function bindEntryActs(box, where) {
  attachReply(where);
  box.querySelectorAll(".edit").forEach((b) => (b.onclick = () => startEdit(b.dataset.id)));
  armDelete(box, "diary", delEntry, "確定刪除？再按一次");
}
// 6：自己的回應往左滑出刪除鈕（跟其他清單一樣）；電腦用滑鼠時旁邊才有小 ✕
function replyHtml(r, me) {
  const body = `<b>${esc(r.by)}</b> ${escLink(r.text)}`;
  if (r.by !== me) return `<div class="reply">${body}</div>`;
  return (
    `<div class="swipe reply-sw"><button class="swipe-del" type="button" data-replyswipe="${esc(r.id)}" tabindex="-1">${ico("trash")}刪除</button>` +
    `<div class="reply me">${body} <button type="button" class="reply-del" data-replydel="${esc(r.id)}" aria-label="刪除這則回應">${ico("x")}</button></div></div>`
  );
}
async function dropReply(id) {
  const item = store.replies.find((r) => r.id === id);
  if (!item) return;
  store.replies = store.replies.filter((r) => r.id !== id);
  renderAll();
  try {
    db ? await commit(xRef("replies", id).delete()) : saveLocal();
  } catch (e) {
    if (!store.replies.some((r) => r.id === id)) store.replies.push(item);
    renderAll();
    toast("刪除失敗");
  }
}
document.addEventListener("click", (ev) => {
  const stp = ev.target.closest("[data-stpick]");
  if (stp) {
    openStatePop();
    return;
  }
  const fv = ev.target.closest("[data-fav]");
  if (fv) {
    toggleFav(fv.dataset.fav, fv.dataset.favid, fv);
    return;
  }
  const em = ev.target.closest("[data-emore]");
  if (em) {
    const m = em.closest(".entry")?.querySelector(".entry-menu");
    if (m) {
      m.hidden = !m.hidden;
      em.setAttribute("aria-expanded", String(!m.hidden));
    }
    return;
  }
  const rc = ev.target.closest("[data-react]");
  if (rc) {
    const entry = rc.dataset.react,
      text = rc.dataset.em,
      me = myName(),
      hit = store.replies.find((r) => r.entry === entry && r.kind === "emo" && reN(r.text) === text && r.by === me);
    if (hit) {
      dropReply(hit.id);
    } else {
      popFloat(rc, text);
      const eDate = entries.find((e) => e.id === entry)?.date,
        ans = !eDate && store.answers.find((x) => x.id === entry),
        ph = !eDate && !ans && calAllPhotos().find((x) => x.id === entry);
      const target = ans
        ? "#draw"
        : ph
          ? "#calendar:" + ph.date
          : !eDate || eDate === key(today())
            ? "#quests"
            : "#calendar:" + eDate;
      addDoc("replies", { entry, kind: "emo", text, by: me, at: nowIso() })
        .then(() =>
          notifyPartner(
            ans ? "💗 抽題回應" : ph ? "💗 照片回應" : "💗 日記回應",
            `${me}對${ans ? "你的回答" : ph ? "照片" : "日記"}按了「${reactLabel(text)}」`,
            target,
            "react-" + entry,
          ),
        )
        .catch(() => toast(NOSAVE));
    }
    return;
  }
  const r = ev.target.closest("[data-reply]");
  if (r) {
    if (replyTo && replyTo.entry === r.dataset.reply && replyTo.where === r.dataset.where) {
      closeReply();
      return;
    }
    replyTo = { entry: r.dataset.reply, where: r.dataset.where };
    attachReply(replyTo.where);
    return;
  }
  const sw = ev.target.closest("[data-replyswipe]");
  if (sw) {
    closeSwipe();
    dropReply(sw.dataset.replyswipe);
    return;
  }
  const d = ev.target.closest("[data-replydel]");
  if (d && confirmTap(d, "確定刪除？")) dropReply(d.dataset.replydel);
});
// 表情列最後的「＋」：跳出更多表情，點一下就送出
(() => {
  const pick = document.createElement("div");
  pick.className = "react-pick";
  pick.hidden = true;
  pick.setAttribute("role", "menu");
  pick.setAttribute("aria-label", "選一個表情");
  document.body.append(pick);
  let from = null;
  const close = () => {
    pick.hidden = true;
    from = null;
  };
  document.addEventListener("click", (ev) => {
    const more = ev.target.closest("[data-reactmore]");
    if (more) {
      if (from === more) {
        close();
        return;
      }
      const id = more.dataset.reactmore;
      pick.innerHTML = [...REACTS, ...MORE_REACTS]
        .map(
          (em) =>
            `<button type="button" class="react-btn" data-react="${esc(id)}" data-em="${em}"${reactStyle(em)} aria-label="${reactLabel(em)}">${reactIco(em)}</button>`,
        )
        .join("");
      pick.hidden = false;
      from = more;
      const r = more.getBoundingClientRect(),
        w = pick.offsetWidth,
        h = pick.offsetHeight;
      pick.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + "px";
      pick.style.top = (r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8) + "px";
      return;
    }
    if (!pick.hidden && (ev.target.closest(".react-pick [data-react]") || !ev.target.closest(".react-pick"))) {
      setTimeout(close, 0);
    }
  });
  window.addEventListener("scroll", () => !pick.hidden && close(), { passive: true });
})();
bindForm(
  "replyForm",
  "replySend",
  () => {
    const text = replyTextEl.value.trim();
    return (
      text && replyTo && { c: "replies", doc: { entry: replyTo.entry, kind: "text", text, by: myName(), at: nowIso() } }
    );
  },
  () => {
    const txt = replyTextEl.value.trim(),
      eid = replyTo ? replyTo.entry : "",
      eDate = entries.find((e) => e.id === eid)?.date,
      target = !eDate || eDate === key(today()) ? "#quests" : "#calendar:" + eDate;
    replyTextEl.value = "";
    closeReply();
    saveToast("回應送出了 💬");
    notifyPartner("💬 日記新回應", `${myName()}回應了日記：「${txt.slice(0, 30)}」`, target, "reply-" + eid);
  },
);

// 首頁提醒列共用產生器（時光膠囊到期、備份提醒、照片空間提醒）
// 「對方今天寫了日記」那則提醒：前面放對方的小頭像
const nudgePal = () => {
  try {
    return face(NAMES.find((n) => n !== myName()) || NAMES[1], { mood: "happy" });
  } catch (e) {
    return ico("heart");
  }
};
function setNudge(id, show, text, href, goLabel, laterLabel, onLater, onGo) {
  const box = $(id);
  if (!box) return;
  if (!show) {
    box.hidden = true;
    syncNotices();
    return;
  }
  // 每一種提醒有自己的線條圖示，文字前面的表情符號拿掉
  const NUDGE_IC = {
    newNudge: "heart",
    remindNudge: "gift",
    planNudge: "calendar",
    iosNudge: "mobile",
    pushNudge: "bell",
    capNudge: "hourglass",
    bkNudge: "cloud",
    picNudge: "photo",
    giftNudge: "gift",
  };
  const body = emoIco(String(text).replace(/^(?:\p{Extended_Pictographic}\uFE0F?\u200d?)+\s*/u, ""));
  // 一則提醒一整行：點整行就前往（右邊小箭頭）；「之後再說／知道了」往左滑出來（電腦上滑鼠移過去才出現 ✕）
  box.innerHTML =
    `<div class="swipe nudge-swipe"><button class="swipe-del nudge-later" type="button" tabindex="-1">${laterLabel}</button>` +
    `<a class="nudge-row swipe-card" href="#${href}" aria-label="${esc(String(text).replace(/^(?:\p{Extended_Pictographic}\uFE0F?\u200d?)+\s*/u, ""))}，${goLabel}">` +
    `<span class="nudge-t">${id === "newNudge" ? nudgePal() : NUDGE_IC[id] ? ico(NUDGE_IC[id]) : ""}${body}</span><span class="nudge-go">${goLabel}${ico("chevR")}</span></a>` +
    `<button class="nudge-x" type="button" aria-label="${laterLabel}">${ico("x")}</button></div>`;
  box.hidden = false;
  syncNotices();
  if (onGo) box.querySelector("a").onclick = onGo;
  box.querySelectorAll(".nudge-later,.nudge-x").forEach((b) => (b.onclick = onLater));
  bindSwipeRows(box);
}
const CAP_SEEN_KEY = "love-base-cap-seen";
function seenCaps() {
  return lsJson(CAP_SEEN_KEY, []);
}
function markCapsSeen(ids) {
  if (!ids.length) return;
  lsSet(CAP_SEEN_KEY, JSON.stringify([...new Set([...seenCaps(), ...ids])]));
}
function renderCapNudge() {
  const tk = key(today()),
    seen = new Set(seenCaps()),
    ready = store.capsules.filter((c) => c.openDate <= tk && !seen.has(c.id)),
    show = !!(db && dataReady && ready.length && !layout.hidden.includes("memories")),
    ack = () => {
      markCapsSeen(ready.map((c) => c.id));
      renderCapNudge();
    };
  setNudge(
    "capNudge",
    show,
    `💌 有 ${ready.length} 顆時光膠囊到時間打開了！`,
    "capsule",
    "去看膠囊",
    "知道了",
    ack,
    ack,
  );
  if (!db || !dataReady) return;
  renderCapNudge.sent = renderCapNudge.sent || new Set();
  const unsent = store.capsules.filter(
    (c) => c.openDate <= tk && !renderCapNudge.sent.has(c.id) && !store.remind.some((r) => r.id === "cap-" + c.id),
  );
  if (!unsent.length) return;
  unsent.forEach((c) => renderCapNudge.sent.add(c.id));
  Promise.all(
    unsent.map((c) => commit(xRef("remind", "cap-" + c.id).set({ date: c.openDate, by: myName(), at: nowIso() }))),
  )
    .then(() =>
      sendPush(
        {
          title: "💌 時光膠囊到時間打開了！",
          body: `有 ${unsent.length} 顆時光膠囊已經可以打開囉，快來看看當時寫了什麼`,
          url: "./#capsule",
          tag: "cap-" + tk,
        },
        "all",
      ),
    )
    .catch(() => {});
}

// 紀念日前一天提醒：首頁顯示「明天是…」；當天第一個打開基地的人會順便推播給兩個人（done 裡記一筆 remind，不重複發）
const REMIND_SEEN = "love-base-remind-seen";
function renderRemind() {
  const t = today(),
    tmr = key(new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)),
    sp = specialOf(tmr);
  let seen = lsGet(REMIND_SEEN);
  const [, m, d] = tmr.split("-").map(Number),
    text = sp ? `${sp.emo} 明天 ${m}/${d} 是${sp.text}` : "";
  setNudge("remindNudge", !!(sp && dataReady && seen !== tmr), text, "calendar", "看月曆", "知道了", () => {
    lsSet(REMIND_SEEN, tmr);
    renderRemind();
  });
  if (!sp || !db || !dataReady || renderRemind.sent === tmr || store.remind.some((r) => r.id === tmr)) return;
  renderRemind.sent = tmr;
  commit(xRef("remind", tmr).set({ date: tmr, by: myName(), at: nowIso() }))
    .then(() =>
      sendPush({ title: `${sp.emo} 明天是${sp.text}`, body: text, url: "./#calendar", tag: "remind-" + tmr }, "all"),
    )
    .catch(() => {});
}
// 約會提醒：明天有約會就提醒（也推播，跟每晚的自動提醒共用同一筆紀錄，不會重複）；過了日期還沒變成回憶也提醒
const PLAN_SEEN = "love-base-plan-seen";
function renderPlanNudge() {
  const t = today(),
    tk = key(t),
    tmr = key(addDays(t, 1)),
    tm = datesOn(tmr).filter((d) => !d.done),
    // 過了日期還沒按「變成回憶」的約會
    late = store.dates
      .filter((d) => !d.done && isDay(d.date) && d.date < tk)
      .sort((a, b) => b.date.localeCompare(a.date)),
    nm = (d) => (d.title ? `「${String(d.title).slice(0, 16)}」` : ""),
    n = (d) => ((d.stops || []).length ? `，${d.stops.length} 站` : "，行程還沒排"),
    // 今天有約會、已經傍晚 6 點後：提醒把今天的照片傳上去、變成回憶
    tonight = new Date().getHours() >= 18 ? datesOn(tk).filter((d) => !d.done) : [],
    text = tm.length
      ? `🗓️ 明天 ${mdw(tmr)} 要約會${tm.map((d) => nm(d) + n(d)).join("、")}`
      : tonight.length
        ? `💞 今天的約會${nm(tonight[0])}開心嗎？傳幾張照片，再按「變成回憶」收進月曆`
        : late.length
          ? `💞 ${mdw(late[0].date)} 的約會${nm(late[0])}結束了嗎？去按「變成回憶」，排進去的願望會一起完成`
          : "",
    tag =
      (tm.length ? tmr : tonight.length ? "tonight" : "late") +
      ":" +
      [...tm, ...(tm.length ? [] : tonight), ...late].map((d) => d.id).join(","),
    goDate = !tm.length && (tonight[0] || late[0]);
  setNudge(
    "planNudge",
    !!(text && dataReady && lsGet(PLAN_SEEN) !== tag),
    text,
    "wishes",
    tonight.length && !tm.length ? "去看看" : "看約會",
    "知道了",
    () => {
      lsSet(PLAN_SEEN, tag);
      renderPlanNudge();
    },
    // 點了直接捲到那張約會卡（會閃一下）
    goDate ? () => setTimeout(() => scrollToDate(goDate.id), 450) : undefined,
  );
  const rid = "plan-" + tmr;
  if (!tm.length || !db || !dataReady || renderPlanNudge.sent === rid || store.remind.some((r) => r.id === rid)) return;
  renderPlanNudge.sent = rid;
  commit(xRef("remind", rid).set({ date: tmr, by: myName(), at: nowIso() }))
    .then(() =>
      sendPush(
        {
          title: "🗓️ 明天要約會！",
          body: `明天 ${mdw(tmr)} 要約會${tm.map((d) => nm(d) + n(d)).join("、")}`,
          url: "./#wishes",
          tag: rid,
        },
        "all",
      ),
    )
    .catch(() => {});
}
// iPhone 用 Safari 直接開時收不到推播和紅點，教她加到主畫面（按「之後再說」隔 7 天）
const IOS_SNOOZE = "love-base-ios-snooze";
function renderIosNudge() {
  let snooze = +lsGet(IOS_SNOOZE) || 0;
  setNudge(
    "iosNudge",
    !!(isIOS && !isStandalone() && Date.now() >= snooze),
    "📱 用 Safari 開收不到通知和紅點：按下方「分享」→「加入主畫面」，之後從桌面的基地圖示打開（第一次要再輸入一次暗號）",
    "installText",
    "看說明",
    "之後再說",
    () => {
      lsSet(IOS_SNOOZE, Date.now() + 7 * 864e5);
      renderIosNudge();
    },
  );
}
// 備份提醒：任何一人備份過都算，超過 30 天才提醒，按「之後再說」隔 7 天
const BK_SNOOZE = "love-base-backup-snooze";
let dataReady = false;
function renderBackupNudge() {
  let snooze = +lsGet(BK_SNOOZE) || 0;
  const lastAuto = store.backups
    .filter((b) => b.by === "自動備份")
    .reduce((a, b) => (String(b.at) > a ? String(b.at) : a), "");
  if ($("bkAutoSt"))
    $("bkAutoSt").textContent = lastAuto
      ? `上次 ${new Date(lastAuto).getMonth() + 1}/${new Date(lastAuto).getDate()}`
      : "";
  const last = store.backups.reduce((a, b) => (String(b.at) > a ? String(b.at) : a), ""),
    days = last ? Math.floor((Date.now() - new Date(last).getTime()) / 864e5) : null,
    started = entries.reduce((a, e) => Math.min(a, new Date(e.at).getTime() || a), Date.now()),
    show = !!(
      db &&
      dataReady &&
      entries.length &&
      (days === null ? Date.now() - started >= 7 * 864e5 : days >= 30) &&
      Date.now() >= snooze
    );
  setNudge(
    "bkNudge",
    show,
    `💾 ${days === null ? "你們的日記還沒備份過" : `已經 ${days} 天沒備份了`}`,
    "bkBox",
    "去備份",
    "之後再說",
    () => {
      lsSet(BK_SNOOZE, Date.now() + 7 * 864e5);
      renderBackupNudge();
    },
  );
}

// 照片空間提醒：每半年（180 天）提醒一次，按「之後再說」隔 14 天
const PIC_SCAN_KEY = "love-base-last-pic-scan",
  PIC_SNOOZE = "love-base-pic-snooze";
// 5：禮物點子小本子：存在共用的資料裡，但網站只顯示自己寫的（不是加密，只是對方的畫面不會出現）
function myGifts() {
  return store.gifts
    .filter((g) => g.by === myName())
    .sort((a, b) => !!a.done - !!b.done || String(b.at).localeCompare(String(a.at)));
}
function renderGifts() {
  const box = $("giftList");
  if (!box) return;
  const list = myGifts(),
    open = list.filter((g) => !g.done).length;
  $("giftN").textContent = list.length ? `${open} 個` : "";
  const html = list.length
    ? list
        .map(
          (g) =>
            `<div class="swipe"><button class="swipe-del" type="button" data-giftdel="${esc(g.id)}" tabindex="-1">${ico("trash")}刪除</button>` +
            `<div class="swipe-card gift-item${g.done ? " done" : ""}"><button type="button" class="gift-chk" data-gifttick="${esc(g.id)}" aria-pressed="${!!g.done}" aria-label="${g.done ? "改回還沒送" : "標成送過了"}">${ico("check")}</button>` +
            `<span>${escLink(g.text)}</span><small>${esc(shortDate(dayOf(g.at)))}</small>` +
            `<button type="button" class="wish-del" data-giftdel="${esc(g.id)}" aria-label="刪除">${ico("trash")}</button></div></div>`,
        )
        .join("")
    : '<div class="empty">還沒有記下任何點子。</div>';
  if (box._html === html) return;
  box._html = html;
  box.innerHTML = html;
  box.querySelectorAll("[data-gifttick]").forEach((b) => {
    b.onclick = () => {
      const g = store.gifts.find((x) => x.id === b.dataset.gifttick);
      if (g) updDoc("gifts", g.id, { done: !g.done });
    };
  });
  box.querySelectorAll("[data-giftdel]").forEach((b) => (b.onclick = () => giftDel(b.dataset.giftdel)));
  bindSwipeRows(box);
}
$("giftForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const t = $("giftText").value.trim();
  if (!t) return;
  if (!db) return toast("要先連上雲端才能記");
  $("giftText").value = "";
  try {
    await addDoc("gifts", { text: t, by: myName(), at: nowIso() });
    toast("記下來了，只有你看得到 🎁");
  } catch (e) {
    $("giftText").value = t;
    toast(NOSAVE);
  }
});
// 禮物點子在今天頁的「功能表」裡（浮動卡片）
function openGifts() {
  renderGifts();
  openPop("giftPop");
}
$("giftBtn").onclick = openGifts;
// 禮物點子不放垃圾桶（垃圾桶兩個人都看得到）：直接刪，提示裡可以「復原」
async function giftDel(id) {
  const g = store.gifts.find((x) => x.id === id);
  if (!g) return;
  closeSwipe();
  store.gifts = store.gifts.filter((x) => x.id !== id);
  renderAll();
  try {
    await commit(xRef("gifts", id).delete());
    const { id: _, ...doc } = g;
    toast("刪掉了", 6000, {
      label: "復原",
      icon: "undo",
      fn: () => {
        store.gifts.push(g);
        renderAll();
        commit(xRef("gifts", id).set(doc)).catch(() => toast(NOSAVE));
      },
    });
  } catch (e) {
    store.gifts.push(g);
    renderAll();
    toast(NOSAVE);
  }
}
// 對方生日或週年前 7 天內：今天頁提醒翻禮物點子（有記才提醒；按「知道了」這一次就不再出現）
function renderGiftNudge() {
  const t = today(),
    other = NAMES.find((n) => n !== myName()),
    ideas = myGifts().filter((g) => !g.done),
    ev = [];
  const b = bdayOf(other);
  if (b && b.m && b.d) {
    let nx = new Date(t.getFullYear(), b.m - 1, b.d);
    if (nx < t) nx = new Date(t.getFullYear() + 1, b.m - 1, b.d);
    ev.push([nx, `${nameOf(other)}的生日`]);
  }
  ev.push([nextAnniv(), "週年紀念日"]);
  const near = ev
      .map(([d, l]) => [Math.round((d - t) / 864e5), l, key(d)])
      .filter(([n]) => n >= 0 && n <= 7)
      .sort((a, b) => a[0] - b[0])[0],
    tag = near ? near[2] + near[1] : "",
    show = !!(db && dataReady && near && ideas.length && lsGet("love-base-gift-seen") !== tag);
  setNudge(
    "giftNudge",
    show,
    near ? `${near[1]}${near[0] ? `還有 ${near[0]} 天` : "就是今天"}，翻翻你的 ${ideas.length} 個禮物點子` : "",
    "today",
    "去看看",
    "知道了",
    () => {
      lsSet("love-base-gift-seen", tag);
      renderGiftNudge();
    },
    (ev) => {
      // 不要讓「換頁」的連結處理接著跑（它會把浮動卡片全部關掉）
      ev.preventDefault();
      ev.stopPropagation();
      openGifts();
    },
  );
}
function renderPicNudge() {
  const last = +lsGet(PIC_SCAN_KEY) || 0,
    snooze = +lsGet(PIC_SNOOZE) || 0;
  const started = [...store.bonus, ...photos].reduce(
      (a, p) => Math.min(a, new Date(p.at || p.date).getTime() || a),
      Date.now(),
    ),
    show = !!(
      db &&
      dataReady &&
      (photos.length || store.bonus.length) &&
      Date.now() - (last || started) >= 180 * 864e5 &&
      Date.now() >= snooze
    );
  setNudge("picNudge", show, "🗜️ 已經半年沒檢查照片空間囉", "picBox", "去檢查", "之後再說", () => {
    lsSet(PIC_SNOOZE, Date.now() + 14 * 864e5);
    renderPicNudge();
  });
}

// Google 雲端每月自動備份程式碼（貼到個人 Google Apps Script 使用）
// 複製 Apps Script 程式的人＝負責自動備份的人：每月自動備份沒跑時，推播只發給他（記在 x~prefs~名字 的 bk）
function markBkOwner() {
  const me = myName();
  if (!db || !me) return;
  commit(xRef("prefs", me).set({ bk: true, by: me, at: nowIso() }, { merge: true })).catch(() => {});
}
// 貼到 Apps Script 的完整程式：下面的程式＋回憶冊版面（book.js 的 memoryBook，跟網站下載的備份同一套）
const gasCode = (code) =>
  GAS_BACKUP_CODE.replace("__ROOM_CODE__", code || "把這裡換成你們的基地暗號") +
  "\n// ===== 回憶冊版面（跟網站同一套，自動產生）=====\n" +
  String(memoryBook) +
  "\n";
const GAS_BACKUP_CODE = `// 我們的戀愛遊戲基地 — Google 雲端小幫手（每月自動備份＋存照片原圖）
// 1. 確認下方 ROOM_CODE 是你們的基地暗號（請勿分享此專案給別人）
// 2. 每月自動備份：在上方函式選單選擇「setupMonthlyTrigger」並按「執行」授權（每月 1 號：完整備份只留最新兩份，另外做上個月的回憶冊）
// 3. 存照片原圖：右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」，
//    執行身分選「我」、誰可以存取選「所有人」→ 部署，把網址貼回網站的「設定 → 照片原圖」
const ROOM_CODE = "__ROOM_CODE__";
const ORIG_FOLDER = "戀愛基地原圖";
const FOLDER_NAME = "戀愛基地備份";
const BOOK_FOLDER = "每月回憶冊";
const NAMES = ["寒冰", "夏夏"];
const LOVE_START = "2026-11-04";
const WARN_MB = 700;
const PROJECT_ID = "love-base-eec24";

function setupMonthlyTrigger() {
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (t.getHandlerFunction() === "runMonthlyBackup") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("runMonthlyBackup").timeBased().onMonthDay(1).atHour(3).create();
  runMonthlyBackup();
}

function fromFsVal(v) {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return Number(v.doubleValue);
  if ("booleanValue" in v) return Boolean(v.booleanValue);
  if ("nullValue" in v) return null;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromFsVal);
  if ("mapValue" in v) return fromFsFields(v.mapValue.fields || {});
  return null;
}

function fromFsFields(f) {
  const o = {};
  Object.keys(f || {}).forEach((k) => (o[k] = fromFsVal(f[k])));
  return o;
}

function fetchColl(base, coll) {
  const out = {};
  const size = coll === "pics" ? 40 : 200;
  let token = "";
  do {
    const url = base + "/" + coll + "?pageSize=" + size + (token ? "&pageToken=" + encodeURIComponent(token) : "");
    const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) throw new Error("讀取 " + coll + " 失敗：" + res.getContentText());
    const body = JSON.parse(res.getContentText());
    (body.documents || []).forEach((d) => {
      const id = d.name.split("/").pop();
      out[id] = fromFsFields(d.fields || {});
    });
    token = body.nextPageToken || "";
  } while (token);
  return out;
}

function escHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function runMonthlyBackup() {
  if (!ROOM_CODE || ROOM_CODE.indexOf("把這裡換成") >= 0 || ROOM_CODE.length < 8) {
    throw new Error("請先把 ROOM_CODE 改成你們的基地暗號（至少 8 個字）");
  }
  const base =
    "https://firestore.googleapis.com/v1/projects/" +
    PROJECT_ID +
    "/databases/(default)/documents/rooms/" +
    encodeURIComponent(ROOM_CODE);
  const data = {};
  ["done", "diary", "photos", "pics"].forEach((c) => (data[c] = fetchColl(base, c)));

  const nowIso = new Date().toISOString();
  const todayStr = Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy-MM-dd");
  const live = (o) => Object.values(o || {}).filter((x) => x && !x.trashed);
  const diaryN = live(data.diary).length;
  const photoN = live(data.photos).length;
  const totalBytes = Object.values(data.pics).reduce((s, d) => s + String(d.img || "").length, 0);
  const mb = Number((totalBytes / 1048576).toFixed(1));
  const payload = { app: "love-base", version: 2, exportedAt: nowIso, full: true, data };
  const json = JSON.stringify(payload).replace(/</g, "\\u003c");
  // 版面是最下面的 memoryBook（跟網站下載的備份同一套）
  const opt = { names: NAMES, start: LOVE_START, today: todayStr };
  const html = memoryBook(
    data,
    Object.assign({ full: true, tail: '<script type="application/json" id="love-base-backup">' + json + "</" + "script>" }, opt),
  );

  const folders = DriveApp.getFoldersByName(FOLDER_NAME);
  const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(FOLDER_NAME);
  const fileName = "戀愛基地備份_" + todayStr + "_完整.html";
  const file = folder.createFile(fileName, html, MimeType.HTML);
  // 完整備份只留最新的兩份，更舊的丟到雲端硬碟的垃圾桶（30 天內救得回來）
  const fulls = [];
  const it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next();
    if (/_完整\.html$/.test(f.getName())) fulls.push(f);
  }
  fulls
    .sort((x, y) => y.getDateCreated().getTime() - x.getDateCreated().getTime())
    .slice(2)
    .forEach((f) => f.setTrashed(true));
  // 上個月的回憶冊（只有那個月、照片用縮圖，手機的雲端硬碟就能打開；每個月都留著）
  const lastDay = new Date();
  lastDay.setDate(0);
  const mk = Utilities.formatDate(lastDay, "Asia/Taipei", "yyyy-MM");
  const sub = folder.getFoldersByName(BOOK_FOLDER);
  const bookFolder = sub.hasNext() ? sub.next() : folder.createFolder(BOOK_FOLDER);
  const bookName = "戀愛基地回憶冊_" + mk + ".html";
  const oldBook = bookFolder.getFilesByName(bookName);
  while (oldBook.hasNext()) oldBook.next().setTrashed(true);
  bookFolder.createFile(bookName, memoryBook(data, Object.assign({ month: mk }, opt)), MimeType.HTML);
  // 1 月 1 號：另外做去年一整年的年度回憶冊（每個月一張精華卡）
  let yearName = "";
  if (mk.slice(5) === "12") {
    yearName = "戀愛基地年度回憶冊_" + mk.slice(0, 4) + ".html";
    const oldYear = bookFolder.getFilesByName(yearName);
    while (oldYear.hasNext()) oldYear.next().setTrashed(true);
    bookFolder.createFile(yearName, memoryBook(data, Object.assign({ year: mk.slice(0, 4) }, opt)), MimeType.HTML);
  }

  try {
    UrlFetchApp.fetch(base + "/done/x~backups~auto_" + Date.now(), {
      method: "patch",
      contentType: "application/json",
      payload: JSON.stringify({
        fields: {
          full: { booleanValue: true },
          by: { stringValue: "自動備份" },
          at: { stringValue: nowIso },
        },
      }),
      muteHttpExceptions: true,
    });
  } catch (e) {}

  const me = Session.getActiveUser().getEmail();
  if (me) {
    const warn = mb >= WARN_MB;
    const subject = warn
      ? "⚠️ 戀愛基地照片空間已達 " + mb + " MB（已完成本月備份）"
      : "💾 戀愛基地每月自動備份完成（" + todayStr + "）";
    const body =
      "本月完整備份（含原圖）和上個月的回憶冊已存進你的 Google 雲端硬碟「" +
      FOLDER_NAME +
      "」資料夾！\\n\\n" +
      "• 檔案名稱：" +
      fileName +
      "\\n" +
      "• 雲端連結：" +
      file.getUrl() +
      "\\n" +
      "• 回憶冊：" +
      FOLDER_NAME +
      " / " +
      BOOK_FOLDER +
      " / 戀愛基地回憶冊_" +
      mk +
      ".html\\n" +
      (yearName ? "• 年度回憶冊：" + FOLDER_NAME + " / " + BOOK_FOLDER + " / " + yearName + "\\n" : "") +
      "• 日記篇數：" +
      diaryN +
      " 篇\\n" +
      "• 照片張數：" +
      photoN +
      " 張\\n" +
      "• 照片空間：" +
      mb +
      " MB / 1024 MB" +
      (warn ? "\\n\\n⚠️ 提醒：照片空間已超過 " + WARN_MB + " MB，可以準備考慮升級空間或搬移照片囉！" : "");
    MailApp.sendEmail(me, subject, body);
  }
}

// ===== 照片原圖：網站上傳原圖時存進「戀愛基地原圖」資料夾，下載時再拿出來 =====
// 網站送來的 k 是暗號的 SHA-256，對得上才處理，別人拿到網址也存取不了。
// 上面 ROOM_CODE 有填暗號就用它；沒填的話，網站第一次「測試並儲存」時記住那組 k，之後只認它。
function roomHash_(k) {
  if (ROOM_CODE && ROOM_CODE.indexOf("把這裡換成") < 0 && ROOM_CODE.indexOf("__ROOM") < 0) {
    return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, ROOM_CODE, Utilities.Charset.UTF_8)
      .map(function (b) {
        return ("0" + (b & 255).toString(16)).slice(-2);
      })
      .join("");
  }
  const props = PropertiesService.getScriptProperties();
  let h = props.getProperty("ROOM_HASH");
  if (!h && /^[0-9a-f]{64}$/.test(String(k || ""))) {
    props.setProperty("ROOM_HASH", k);
    h = k;
  }
  return h || "";
}
function origFolder_() {
  const it = DriveApp.getFoldersByName(ORIG_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(ORIG_FOLDER);
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function inFolder_(file, folder) {
  const ps = file.getParents();
  while (ps.hasNext()) if (ps.next().getId() === folder.getId()) return true;
  return false;
}
function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d || !d.k || d.k !== roomHash_(d.a === "ping" ? d.k : "")) return out_({ ok: false, error: "key" });
    const folder = origFolder_();
    if (d.a === "ping") return out_({ ok: true, folder: folder.getUrl() });
    if (d.a === "put") {
      const name = String(d.name || d.id || "photo").replace(/[^0-9A-Za-z._~一-鿿-]/g, "_");
      const old = folder.getFilesByName(name);
      while (old.hasNext()) old.next().setTrashed(true);
      const blob = Utilities.newBlob(Utilities.base64Decode(d.data), d.mime || "image/jpeg", name);
      const file = folder.createFile(blob);
      return out_({ ok: true, fid: file.getId(), size: file.getSize() });
    }
    if (d.a === "get") {
      const file = DriveApp.getFileById(String(d.fid));
      if (!inFolder_(file, folder)) return out_({ ok: false, error: "folder" });
      const b = file.getBlob();
      return out_({ ok: true, mime: b.getContentType(), name: file.getName(), data: Utilities.base64Encode(b.getBytes()) });
    }
    return out_({ ok: false, error: "action" });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  }
}
`;

if ($("appVer")) {
  const s = document.querySelector('script[src*="app"][src*="?v="]');
  const m = s && s.getAttribute("src").match(/\?v=(\d+)/);
  if (m) $("appVer").textContent = "目前版本 v" + m[1];
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:0;font-size:16px";
    document.body.append(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    document.execCommand("copy");
    ta.remove();
  }
}
if ($("bkAutoCopy")) {
  $("bkAutoCopy").onclick = async () => {
    let code = lsGet(ROOM_KEY);
    const text = gasCode(code);
    await copyText(text);
    markBkOwner();
    toast(code ? "已複製（已自動帶入暗號，請勿外傳）📋" : "已複製自動備份程式碼 📋");
  };
}

/* ===== 照片原圖：另外存到 Google 雲端（用 Google Apps Script 網頁應用程式轉存） =====
   網站上顯示的還是壓小的照片（快）；原圖在背景上傳，下載／長按存照片／打包一個月時拿原圖。
   還沒傳完的原圖先放在手機的 IndexedDB，關掉 App 也不會丟，下次打開或連上網路時繼續傳。 */
const ORIG_MAX = 35 * 1048576; // 超過 35 MB 的照片不傳原圖（轉成 Base64 約 46.7 MB，避免超過 Google 50 MB 上限）
const origUrl = () => store.orig.find((x) => x.id === "cfg")?.url || "";
let roomHashMemo = ["", ""];
async function roomHash() {
  const r = getRoom() || "";
  if (roomHashMemo[0] !== r) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(r));
    roomHashMemo = [r, [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("")];
  }
  return roomHashMemo[1];
}
// 送暗號的 SHA-256（不是暗號本身），Google 那邊對得上才處理
async function origPost(body, url = origUrl(), ms = 180000) {
  if (!url) throw new Error("沒有設定原圖網址");
  const ac = new AbortController(),
    t = setTimeout(() => ac.abort(), ms);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ k: await roomHash(), ...body }),
      signal: ac.signal,
    });
    const j = await res.json();
    if (!j || !j.ok) throw new Error((j && j.error) || "失敗");
    return j;
  } finally {
    clearTimeout(t);
  }
}
function blobToB64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(",")[1] || "");
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}
const extOf = (type, name) =>
  (/\.([a-z0-9]{2,5})$/i.exec(name || "") || [])[1]?.toLowerCase() ||
  { "image/png": "png", "image/heic": "heic", "image/heif": "heif", "image/webp": "webp" }[type] ||
  "jpg";
// 等著上傳的原圖（IndexedDB：love-base-orig / q）
function origIdb() {
  return new Promise((res, rej) => {
    if (!("indexedDB" in window)) return rej(new Error("no idb"));
    const r = indexedDB.open("love-base-orig", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("q", { keyPath: "id" });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function origQ(mode, fn) {
  const d = await origIdb();
  return new Promise((res, rej) => {
    const tx = d.transaction("q", mode),
      req = fn(tx.objectStore("q"));
    tx.oncomplete = () => {
      d.close();
      res(req ? req.result : undefined);
    };
    tx.onerror = tx.onabort = () => {
      d.close();
      rej(tx.error);
    };
  });
}
let origPending = 0;
// IndexedDB 不能用時（例如 iPhone 無痕模式）改放記憶體：App 開著時照樣上傳，只是關掉就沒了
const origMem = new Map();
async function origAll() {
  let all = [];
  try {
    all = (await origQ("readonly", (st) => st.getAll())) || [];
  } catch (e) {}
  return all.concat([...origMem.values()]).filter((x) => x.room === getRoom());
}
async function origCount() {
  origPending = (await origAll()).length;
  renderOrigState();
  return origPending;
}
// 上傳照片時呼叫：有設定才把原圖排進佇列（批次上傳時先排隊，整批壓完再統一 origFlush）
async function origEnqueue(id, file, flushNow = true) {
  if (!origUrl() || !file || !file.size || file.size > ORIG_MAX || !db) return;
  // 存成 ArrayBuffer（Safari 有些情況不能把 File 存進 IndexedDB，ArrayBuffer 都可以）
  const it = { id, room: getRoom(), name: file.name || "", type: file.type || "image/jpeg", at: Date.now() };
  try {
    it.buf = await file.arrayBuffer();
  } catch (e) {
    it.blob = file;
  }
  try {
    await origQ("readwrite", (st) => st.put(it));
  } catch (e) {
    origMem.set(id, it);
  }
  if (flushNow) origFlush();
}
let origBusy = false,
  origAgain = false,
  origRetry = 0;
const origFails = new Map();
async function origFlush() {
  if (origBusy) {
    origAgain = true; // 正在傳的時候又有新照片：傳完這批馬上接著傳
    return;
  }
  if (!origUrl() || !db || !navigator.onLine) return origCount();
  origBusy = true;
  clearTimeout(origRetry);
  let hadErr = false;
  try {
    const all = (await origAll()).sort((a, b) => a.at - b.at);
    origPending = all.length;
    renderOrigState();
    for (const it of all) {
      if ((origFails.get(it.id) || 0) >= 5) continue;
      try {
        const ext = extOf(it.type, it.name),
          blob = it.buf ? new Blob([it.buf], { type: it.type }) : it.blob;
        const j = await origPutBg({ id: it.id, name: `${it.id}.${ext}`, mime: it.type }, blob);
        // 自己傳的原圖也在手機裡留一份：之後下載、分享自己的照片不用再跟 Google 要，馬上就好
        origKeep(j.fid, { blob, mime: it.type, name: `${it.id}.${ext}` });
        // 照片紀錄加上 orig（雲端檔案 id）；包在 commit 裡避免斷網卡死佇列
        await commit(db.collection("photos").doc(it.id).update({ orig: j.fid }), 5000).catch(() => {});
        [photos, calPhotos].forEach((arr) => arr.forEach((p) => p.id === it.id && (p.orig = j.fid)));
        origFails.delete(it.id);
        origMem.delete(it.id);
        await origQ("readwrite", (st) => st.delete(it.id)).catch(() => {});
        origPending = Math.max(0, origPending - 1);
        renderOrigState();
      } catch (e) {
        hadErr = true;
        const n = (origFails.get(it.id) || 0) + 1;
        origFails.set(it.id, n);
        console.warn("原圖上傳失敗，稍後再試：", it.id, e && e.message);
      }
    }
    if (hadErr) {
      origAgain = false;
      origRetry = setTimeout(origFlush, 60000);
    }
  } finally {
    origBusy = false;
  }
  if (origAgain) {
    origAgain = false;
    return origFlush();
  }
  return origCount();
}
window.addEventListener("online", () => {
  origFails.clear();
  origFlush();
});
// 下載原圖：成功回傳 { blob, bytes, ext }，失敗回傳 null（呼叫的地方改用壓小的版本）
// 跟 Google 雲端存取原圖的整件事放到背景執行緒做，畫面完全不會卡：
// 抓原圖：等雲端回應、讀幾 MB 的回應、把文字編碼轉回圖片；存原圖：把幾 MB 的照片轉成文字編碼、送出去
// 不支援背景執行緒的瀏覽器才在畫面這邊做
const ORIG_WORKER = `const b64 = (blob) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(",")[1] || "");
  r.onerror = () => rej(r.error);
  r.readAsDataURL(blob);
});
onmessage = async (e) => {
  try {
    const d = e.data,
      body = d.put ? JSON.stringify({ ...d.put, data: await b64(d.blob) }) : d.body;
    const r = await fetch(d.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body });
    const j = await r.json();
    if (!j || !j.ok) throw new Error((j && j.error) || "失敗");
    if (d.put) return postMessage({ ok: true, fid: j.fid, size: j.size });
    const blob = await (await fetch("data:" + (j.mime || "image/jpeg") + ";base64," + j.data)).blob();
    postMessage({ ok: true, blob, mime: j.mime, name: j.name });
  } catch (err) {
    postMessage({ ok: false, error: String((err && err.message) || err) });
  }
};`;
async function origPutBg(fields, blob) {
  if (typeof Worker !== "function") return origPost({ a: "put", ...fields, data: await blobToB64(blob) });
  return origBg({ url: origUrl(), put: { k: await roomHash(), a: "put", ...fields }, blob });
}
async function origGetBg(fid) {
  if (typeof Worker !== "function") {
    const j = await origPost({ a: "get", fid });
    return {
      blob: await (await fetch(`data:${j.mime || "image/jpeg"};base64,${j.data}`)).blob(),
      mime: j.mime,
      name: j.name,
    };
  }
  return origBg({ url: origUrl(), body: JSON.stringify({ k: await roomHash(), a: "get", fid }) });
}
async function origBg(msg) {
  const src = URL.createObjectURL(new Blob([ORIG_WORKER], { type: "text/javascript" })),
    w = new Worker(src);
  try {
    return await new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error("逾時")), 90000);
      w.onmessage = (e) => {
        clearTimeout(t);
        e.data.ok ? res(e.data) : rej(new Error(e.data.error));
      };
      w.onerror = (e) => {
        clearTimeout(t);
        rej(new Error(e.message || "背景執行緒錯誤"));
      };
      w.postMessage(msg);
    });
  } finally {
    w.terminate();
    URL.revokeObjectURL(src);
  }
}
// 下載過的原圖和自己傳的原圖存在手機裡（最多 30 張，大約 75MB），同一張再下載或分享就算重開網站也是馬上好
const ORIG_KEEP = "love-base-orig-1",
  ORIG_KEEP_N = 30;
async function origKept(fid) {
  try {
    const c = await caches.open(ORIG_KEEP),
      r = await c.match("/orig/" + encodeURIComponent(fid));
    return r
      ? { blob: await r.blob(), mime: r.headers.get("Content-Type"), name: r.headers.get("X-Name") || "" }
      : null;
  } catch (e) {
    return null;
  }
}
async function origKeep(fid, j) {
  try {
    const c = await caches.open(ORIG_KEEP);
    await c.put(
      "/orig/" + encodeURIComponent(fid),
      new Response(j.blob, {
        headers: { "Content-Type": j.mime || "image/jpeg", "X-Name": encodeURIComponent(j.name || "") },
      }),
    );
    const ks = await c.keys();
    for (const k of ks.slice(0, Math.max(0, ks.length - ORIG_KEEP_N))) await c.delete(k);
  } catch (e) {}
}
// 正在跟雲端要的原圖：背景先抓和按下載同一張時共用同一個請求，不會重複抓、互相搶網路
const origInflight = new Map();
let origUserBusy = 0;
async function origFetch(p, user) {
  if (!p || !p.orig || !origUrl()) return null;
  const kept = await origKept(p.orig);
  if (kept) return { blob: kept.blob, ext: extOf(kept.mime, decodeURIComponent(kept.name)) };
  if (!navigator.onLine) return null;
  if (user) origUserBusy++;
  try {
    let job = origInflight.get(p.orig);
    if (!job) {
      job = origGetBg(p.orig).then((j) => (origKeep(p.orig, j), j));
      origInflight.set(p.orig, job);
      job.finally(() => origInflight.delete(p.orig)).catch(() => {});
    }
    // 自己按的下載最多等 45 秒，雲端還沒回就先給網站上的版本（不讓按鈕一直轉）；背景先抓的照樣等它抓完
    const j = user
      ? await Promise.race([job, new Promise((_, rej) => setTimeout(() => rej(new Error("逾時")), 45000))])
      : await job;
    return { blob: j.blob, ext: extOf(j.mime, j.name) };
  } catch (e) {
    return null;
  } finally {
    if (user) origUserBusy--;
  }
}
// 對方新傳的原圖先在背景抓到手機裡：打開對方的照片按下載／分享就不用等 Google（一張要好幾秒）
// 只抓最近 7 天、最多 6 張，一張一張抓；省數據、確定是行動網路、網站在背景時不抓；10 分鐘最多跑一次
// 設定裡可以選：不要／最近 7 天（最多 6 張）／最近 14 天（最多 12 張）
function origPreDays() {
  return { off: 0, 14: 14 }[lsGet("love-base-orig-pre")] ?? 7;
}
let origPreBusy = false;
async function prefetchPartnerOrigs() {
  const c = navigator.connection;
  if (origPreBusy || !origUrl() || !navigator.onLine || document.hidden) return;
  if (c && (c.saveData || c.type === "cellular")) return;
  if (!origPreDays() || Date.now() - (prefetchPartnerOrigs.at || 0) < 600000) return;
  prefetchPartnerOrigs.at = Date.now();
  origPreBusy = true;
  try {
    const me = myName(),
      since = key(addDays(today(), -origPreDays())),
      list = calAllPhotos()
        .filter((p) => p.orig && p.by && p.by !== me && String(p.date) >= since)
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .slice(0, origPreDays() > 7 ? 12 : 6);
    for (const p of list) {
      // 正在看大圖或自己按了下載：背景先停，把網路和 Google 讓給眼前這張
      if (document.hidden || !navigator.onLine || lbId || origUserBusy) {
        prefetchPartnerOrigs.at = 0; // 下次回到網站再接著抓
        break;
      }
      if (await origKept(p.orig)) continue;
      await origFetch(p);
    }
  } catch (e) {
  } finally {
    origPreBusy = false;
  }
}
function renderOrigState() {
  const el = $("origState");
  if (!el) return;
  const url = origUrl();
  el.textContent = !url
    ? "還沒設定，原圖只在上傳的人手機裡。"
    : origPending
      ? `還有 ${origPending} 張原圖等著上傳（有網路就會自動傳）。`
      : "";
  // 設定步驟收在「設定原圖小幫手」裡：還沒設定時自動打開
  if ($("origSetupSt")) $("origSetupSt").innerHTML = url ? ico("check") + "已設定" : "尚未設定";
  if ($("origSetup") && renderOrigState.had !== !!url) {
    renderOrigState.had = !!url;
    $("origSetup").open = !url;
  }
  if ($("origN")) $("origN").textContent = url ? (origPending ? `上傳中 ${origPending}` : "已設定") : "";
  if ($("origUrlIn") && url && !$("origUrlIn").value) $("origUrlIn").value = url;
}
if ($("origCopy"))
  $("origCopy").onclick = async () => {
    const code = lsGet(ROOM_KEY);
    await copyText(gasCode(code));
    markBkOwner();
    toast(code ? "已複製（已自動帶入暗號，請勿外傳）📋" : "已複製程式碼 📋");
  };
if ($("origSave"))
  $("origSave").onclick = async () => {
    const url = $("origUrlIn").value.trim(),
      msg = (t) => ($("origMsg").textContent = t);
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) {
      msg("網址要長得像 https://script.google.com/macros/s/……/exec（部署完「網頁應用程式」那一欄的網址）。");
      return;
    }
    if (!db || !navigator.onLine) {
      msg("要連上網路才能測試。");
      return;
    }
    $("origSave").disabled = true;
    msg("測試連線中…（第一次可能要等幾秒）");
    try {
      await origPost({ a: "ping" }, url, 30000);
      const doc = { url, by: myName(), at: nowIso() };
      await commit(xRef("orig", "cfg").set(doc));
      store.orig = store.orig.filter((x) => x.id !== "cfg").concat([{ id: "cfg", ...doc }]);
      msg("連上了！之後兩個人新傳的照片，原圖都會存到你的 Google 雲端。");
      renderOrigState();
      origFlush();
    } catch (e) {
      msg(
        /key/.test(e.message)
          ? "連上了，但暗號對不上：請重新按「複製程式碼」貼到 Google 那邊，再「管理部署作業」部署新版本。"
          : "連不上：確認部署時「誰可以存取」選了「所有人」，而且網址是 /exec 結尾。（" + e.message + "）",
      );
    } finally {
      $("origSave").disabled = false;
    }
  };

// 照片空間
let packList = [];
const picMsg = (t) => ($("picMsg").textContent = t);
function loadSrc(src) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}
$("picScan").onclick = async () => {
  if (!db || !navigator.onLine) {
    picMsg("要連上網路才能檢查。");
    return;
  }
  $("picPack").hidden = true;
  $("picScan").disabled = true;
  picMsg("檢查中…");
  try {
    const s = await db.collection("pics").get();
    let total = 0;
    packList = [];
    s.docs.forEach((d) => {
      const n = (d.data().img || "").length;
      total += n;
      if (n > PHOTO_MAX * 1.15) packList.push(d.id);
    });
    picMsg(
      `目前有 ${s.docs.length} 張照片，約 ${(total / 1048576).toFixed(1)}` +
        ` MB，免費空間是 1024 MB。${packList.length ? "壓縮後畫質會略降，而且無法還原，建議先做完整備份。" : "都已經夠小，不用壓縮。"}`,
    );
    lsSet(PIC_SCAN_KEY, String(Date.now()));
    renderPicNudge();
    if (packList.length) {
      $("picPack").textContent = `壓縮 ${packList.length} 張舊照片`;
      $("picPack").hidden = false;
    }
  } catch (e) {
    picMsg("檢查失敗，請確認網路後再試一次。");
  }
  $("picScan").disabled = false;
};
$("picPack").onclick = async () => {
  const b = $("picPack");
  if (!confirmTap(b, "無法還原，再按一次開始", () => `壓縮 ${packList.length} 張舊照片`)) return;
  b.disabled = true;
  let ok = 0,
    saved = 0;
  await withBusy(async () => {
    try {
      for (const id of packList) {
        const snap = await db.collection("pics").doc(id).get(),
          img = snap.data()?.img;
        if (img) {
          const out = await shrinkFull(await loadSrc(img));
          if (out.length < img.length) {
            await db.collection("pics").doc(id).update({ img: out });
            saved += img.length - out.length;
          }
        }
        ok++;
        picMsg(`壓縮中… ${ok} / ${packList.length}`);
      }
      picMsg(`完成，省下約 ${(saved / 1048576).toFixed(1)} MB。`);
      toast("照片壓縮好了 🗜️");
    } catch (e) {
      picMsg(`壓到第 ${ok} 張時失敗了，已完成的不受影響，可以重新檢查後再壓一次。`);
    }
  });
  b.disabled = false;
  b.hidden = true;
  packList = [];
};

// 更換基地暗號：將四個集合完整複製到新暗號（保留舊暗號資料以防萬一）
const moveMsg = (t) => ($("moveRoomMsg").textContent = t);
$("newRoomCode").addEventListener("input", () => {
  const b = $("moveRoomBtn");
  delete b.dataset.confirm;
  b.textContent = "搬家到新暗號";
  moveMsg("");
});
$("moveRoomBtn").onclick = async () => {
  const b = $("moveRoomBtn"),
    code = $("newRoomCode").value.trim();
  if (!db || !navigator.onLine) {
    moveMsg("要連上網路才能更換暗號。");
    return;
  }
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(code)) {
    moveMsg("新暗號要 8～64 個字，只能用英文、數字、- 或 _。");
    return;
  }
  if (code === getRoom()) {
    moveMsg("這已經是目前正在使用的暗號了。");
    return;
  }
  if (b.dataset.confirm !== code) {
    b.dataset.confirm = code;
    b.textContent = "確定換成這個暗號？再按一次";
    moveMsg(`即將把所有資料複製到新暗號「${code}」，舊暗號的資料也會保留。`);
    return;
  }
  delete b.dataset.confirm;
  b.disabled = $("newRoomCode").disabled = true;
  moveMsg("讀取目前基地資料中…");
  let copied = 0,
    moved = false;
  await withBusy(async () => {
    try {
      const targetDb = firebase.firestore().collection("rooms").doc(code);
      const docs = [];
      for (const c of BK_COLLS) {
        const s = await db.collection(c).get();
        s.docs.forEach((d) => docs.push([c, d.id, d.data()]));
      }
      for (const [c, id, data] of docs) {
        await targetDb.collection(c).doc(id).set(data);
        copied++;
        moveMsg(`正在搬移資料… ${copied} / ${docs.length}`);
      }
      lsSet(ROOM_KEY, code);
      moved = true;
      moveMsg(`搬家完成！共複製 ${copied} 筆資料，正在切換到新暗號…（記得請對方也換成新暗號）`);
      toast("換好新暗號了 🔐 記得告訴對方！");
    } catch (e) {
      moveMsg(`搬到第 ${copied} 筆時網路中斷，原本的資料都安全無損，請確認網路後再試一次。`);
      b.textContent = "搬家到新暗號";
      b.disabled = $("newRoomCode").disabled = false;
    }
  });
  if (moved) setTimeout(() => location.reload(), 1200);
};

// 回憶書：每月總結與年度總結（年度從 11/4 起算，每滿一年是一冊）
let bookMode = "month";
function bookCount() {
  let n = 1;
  while (new Date(LOVE_START.getFullYear() + n, LOVE_START.getMonth(), LOVE_START.getDate()) <= today()) n++;
  return n;
}
function bookMonths() {
  const list = [];
  const earliest = [
    key(LOVE_START).slice(0, 7),
    ...entries.map((e) => String(e.date).slice(0, 7)),
    ...calAllPhotos().map((p) => String(p.date).slice(0, 7)),
  ]
    .filter((m) => /^\d{4}-\d{2}$/.test(m))
    .sort()[0];
  const [y0, m0] = earliest.split("-").map(Number);
  const start = new Date(y0, m0 - 1, 1);
  const nowM = key(today()).slice(0, 7);
  for (let d = start; key(d).slice(0, 7) <= nowM; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    list.push(key(d).slice(0, 7));
  }
  if (!list.length) list.push(nowM);
  return list.reverse();
}
function bookSay(e) {
  return briefText(
    e.say ||
      (e.s1 || e.s2 ? `今天雖然${e.s1 || "＿＿"}，但因為有你${e.s2 || "＿＿"}。` : "") ||
      e.mood ||
      e.funny ||
      "",
  );
}
function bookSummaryData(es, ps, inR) {
  const rated = es.filter((e) => e.happy);
  const avg = rated.length ? (rated.reduce((s, e) => s + +e.happy, 0) / rated.length).toFixed(1) : "—";
  const doneWishes = store.wishes.filter((w) => w.done && inR(w.doneDate));
  const esIds = new Set(es.map((e) => e.id));
  const tiles = [
    ["日記", es.length + " 篇"],
    ["照片", ps.length + " 張"],
    ["一起完成", togetherDays().filter(inR).length + " 天"],
    ["抽題過關", store.rounds.filter((r) => inR(roundDay(r)) && pairOf(r.id).length >= need()).length + " 題"],
    ["達成願望", doneWishes.length + " 個"],
    [
      "想你",
      [...missDays()].filter(([d]) => inR(d)).reduce((s, [, o]) => s + Object.values(o).reduce((a, c) => a + c, 0), 0) +
        " 次",
    ],
    ["抱抱", store.hugs.filter((h) => h.backAt && inR(dayOf(h.backAt))).length + " 次"],
    ["回應貼圖", store.replies.filter((r) => esIds.has(r.entry)).length + " 則"],
    ["平均幸福", avg],
  ];
  const best = [...rated].sort((x, y) => y.happy - x.happy || String(y.date).localeCompare(String(x.date)))[0];
  const hasActivity =
    es.length || ps.length || doneWishes.length || tiles.some(([k, v]) => k !== "平均幸福" && parseInt(v, 10) > 0);
  return { tiles, best, doneWishes, hasActivity };
}
function renderBookShell(title, sub, range, summary, bodyHtml) {
  const { tiles, best, doneWishes } = summary;
  const wishesHtml = doneWishes.length
    ? `<article class="entry book-m"><header><b>達成的願望</b><span>${doneWishes.length} 個</span></header>` +
      doneWishes
        .map((w) => `<div>${ico("check")}${esc(w.text)} <small>(${esc(w.doneDate || "")})</small></div>`)
        .join("") +
      `</article>`
    : "";
  $("bookBody").innerHTML =
    `<div class="book-cover"><b>${title}</b><span>${sub}</span><span>${range}</span></div>` +
    `<div class="stats">${tiles.map(statTile).join("")}</div>` +
    `${best ? `<div class="note">${ico("star")}最幸福的一天：${esc(shortDate(best.date))}（${esc(best.happy)}/10）${esc(bookSay(best))}</div>` : ""}` +
    `${bodyHtml}${wishesHtml}`;
}
function renderMonthBook() {
  const pick = $("bookMonth");
  const months = bookMonths();
  const keep = months.includes(pick.value) ? pick.value : months[0];
  pick.innerHTML = months
    .map((m) => {
      const [yy, mm] = m.split("-").map(Number);
      return `<option value="${m}">${yy} 年 ${mm} 月</option>`;
    })
    .join("");
  pick.value = keep;
  const [yy, mm] = keep.split("-").map(Number);
  const a = key(new Date(yy, mm - 1, 1));
  const b = key(new Date(yy, mm, 0));
  const inR = (k) => String(k).startsWith(keep);
  loadCalPhotos(keep);
  const es = entries.filter((e) => inR(e.date)).sort((x, y) => String(x.date).localeCompare(String(y.date)));
  const ps = calAllPhotos()
    .filter((p) => inR(p.date))
    .sort(byAt);
  const summary = bookSummaryData(es, ps, inR);
  if (!summary.hasActivity) {
    $("bookBody").innerHTML = '<div class="empty">這個月還沒有回憶，寫下第一篇日記吧。</div>';
    return;
  }
  const photosHtml = ps.length
    ? `<article class="entry book-m"><header><b>這個月的照片</b><span>共 ${ps.length} 張</span></header>` +
      `<div class="wall-grid">${ps
        .slice(0, 6)
        .map((p) => photoBtn(p, ""))
        .join("")}</div></article>`
    : "";
  const quotes = [];
  for (const n of NAMES) {
    const mine = es.filter((e) => e.by === n && bookSay(e)).sort((x, y) => (y.happy || 0) - (x.happy || 0));
    quotes.push(...mine.slice(0, 2));
  }
  const extraQuotes = es.filter((e) => bookSay(e) && !quotes.includes(e)).slice(-2);
  const seenSay = new Set(); // 同一句話只放一次（兩篇日記剛好寫一樣的字時）
  const shownQuotes = [...quotes, ...extraQuotes]
    .filter((e) => !seenSay.has(bookSay(e)) && seenSay.add(bookSay(e)))
    .slice(0, 4);
  const quotesHtml = shownQuotes.length
    ? `<article class="entry book-m"><header><b>這個月寫給彼此的話</b></header>` +
      shownQuotes
        .map(
          (e) =>
            `<blockquote>${esc(bookSay(e))}<br><small>${esc(e.by || "")} · ${esc(shortDate(e.date))}</small></blockquote>`,
        )
        .join("") +
      `</article>`
    : "";
  const funs = es.filter((e) => e.funny).slice(-3);
  const funsHtml = funs.length
    ? `<article class="entry book-m"><header><b>這個月好笑的事</b></header>` +
      funs
        .map(
          (e) =>
            `<div>${ico("smile")}${esc(e.funny)} <small>(${esc(e.by || "")} · ${esc(shortDate(e.date))})</small></div>`,
        )
        .join("") +
      `</article>`
    : "";
  renderBookShell(
    `${yy} 年 ${mm} 月`,
    "月底總結",
    `${fullDate(a)} ～ ${fullDate(b)}`,
    summary,
    `${photosHtml}${quotesHtml}${funsHtml}`,
  );
  // 這個日曆月裡開始的「第 N 個月」（11/4～12/3 算 11 月的），有開始了就可以播
  const lm = (yy - LOVE_START.getFullYear()) * 12 + mm - 1 - LOVE_START.getMonth() + 1;
  if (lm >= 1 && loveMonthStart(lm) <= today())
    $("bookBody")
      .querySelector(".book-cover")
      ?.insertAdjacentHTML(
        "afterend",
        `<button class="btn rc-open" type="button" data-recap="0" data-recapm="${lm}">${ico("play")}播放第 ${lm} 個月的回顧</button>`,
      );
}
function renderYearBook() {
  const pick = $("bookYear");
  const years = bookCount();
  const keep = +pick.value || years;
  pick.innerHTML = [...Array(years)].map((_, i) => `<option value="${i + 1}">第 ${i + 1} 年</option>`).join("");
  pick.value = keep;
  const y0 = LOVE_START.getFullYear() + keep - 1;
  const m0 = LOVE_START.getMonth();
  const d0 = LOVE_START.getDate();
  const from = new Date(y0, m0, d0);
  const to = addDays(new Date(y0 + 1, m0, d0), -1);
  const a = key(from);
  const b = key(to);
  const inR = (k) => String(k) >= a && String(k) <= b;
  const months = [];
  for (
    let d = new Date(y0, m0, 1);
    key(d).slice(0, 7) <= b.slice(0, 7);
    d = new Date(d.getFullYear(), d.getMonth() + 1, 1)
  )
    months.push(key(d).slice(0, 7));
  const nowM = key(today()).slice(0, 7);
  months.filter((m) => m <= nowM).forEach((m) => loadCalPhotos(m));
  const es = entries.filter((e) => inR(e.date)).sort((x, y) => String(x.date).localeCompare(String(y.date)));
  const ps = calAllPhotos()
    .filter((p) => inR(p.date))
    .sort(byAt);
  const summary = bookSummaryData(es, ps, inR);
  if (!summary.hasActivity) {
    $("bookBody").innerHTML = '<div class="empty">這一年還沒有回憶，寫下第一篇日記吧。</div>';
    return;
  }
  const dayN = Math.round((Math.min(to, today()) - from) / 864e5) + 1;
  const pages = months
    .map((m) => {
      const me = es.filter((e) => e.date.startsWith(m));
      const mp = ps.filter((p) => p.date.startsWith(m));
      if (!me.length && !mp.length) return "";
      const top = [...me].filter(bookSay).sort((x, y) => (y.happy || 0) - (x.happy || 0))[0];
      const fun = me.filter((e) => e.funny).slice(-1)[0];
      const [yy, mm] = m.split("-").map(Number);
      return (
        `<article class="entry book-m"><header><b>${yy} 年 ${mm} 月</b><span>${me.length} 篇日記 · ${mp.length} 張照片</span>` +
        `</header>${
          mp.length
            ? `<div class="wall-grid">${mp
                .slice(0, 3)
                .map((p) => photoBtn(p, ""))
                .join("")}</div>`
            : ""
        }` +
        `${top ? `<blockquote>${esc(bookSay(top))}<br><small>${esc(top.by || "")} · ${esc(shortDate(top.date))}</small></blockquote>` : ""}` +
        `${fun ? `<div>${ico("smile")}${esc(fun.funny)} <small>(${esc(fun.by || "")})</small></div>` : ""}</article>`
      );
    })
    .join("");
  renderBookShell(`第 ${keep} 年`, `一起走過 ${dayN} 天`, `${fullDate(a)} ～ ${fullDate(b)}`, summary, pages);
  // 回顧按鈕放在封面下面，一打開就看得到
  $("bookBody")
    .querySelector(".book-cover")
    .insertAdjacentHTML(
      "afterend",
      `<button class="btn rc-open" type="button" data-recap="${keep}">${ico("play")}播放這一年的回顧</button>`,
    );
}
function renderBook() {
  if (!$("book").classList.contains("open")) return;
  $("bookMonth").hidden = bookMode !== "month";
  $("bookYear").hidden = bookMode !== "year";
  document.querySelectorAll("#bookMode button").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.m === bookMode));
  });
  if (bookMode === "month") renderMonthBook();
  else renderYearBook();
}
document.querySelectorAll("#bookMode button").forEach((b) => {
  b.onclick = () => {
    bookMode = b.dataset.m;
    renderBook();
  };
});
$("bookMonth").onchange = renderBook;
$("bookYear").onchange = renderBook;
$("bookPrint").onclick = () => window.print();

// 離線與雲端同步狀態指示
// 上面的黃色離線橫條已經說明「先存在手機、有網路時自動同步」，標題下的狀態只寫「離線中」，不重複
const OFFLINE_TEXT = "離線中";
const pendingSync = { done: false, diary: false, photos: false };
const syncBroken = { done: false, diary: false, photos: false };
let resubscribeBroken = null;
let wasOffline = !navigator.onLine;
function syncOfflineBar() {
  const bar = $("offlineBar");
  if (bar) bar.hidden = navigator.onLine;
}
syncOfflineBar();
function hasActiveUpload() {
  return !!(uploading || diaryUp || pendingWrites > 0 || pendingSync.done || pendingSync.diary || pendingSync.photos);
}
function hasBrokenSync() {
  return !!(syncBroken.done || syncBroken.diary || syncBroken.photos);
}
function updateSyncStatus() {
  syncOfflineBar();
  if (!db) return;
  if (!navigator.onLine) {
    $("status").textContent = OFFLINE_TEXT;
    return;
  }
  if (hasBrokenSync()) {
    $("status").textContent = "同步中斷 · 點這裡重新連線";
    return;
  }
  if (hasActiveUpload()) {
    $("status").innerHTML =
      ico("hourglass") + (pendingWrites > 1 ? `正在傳上雲端（${pendingWrites} 筆）…` : "正在傳上雲端…");
    return;
  }
  if (dataReady)
    $("status").innerHTML =
      `<i class="sync-dot"></i>兩人同步中${ico("check")}<span class="st-re" aria-hidden="true">${ico("refresh")}</span>`;
}
window.addEventListener("offline", () => {
  wasOffline = true;
  updateSyncStatus();
});
// 手機把網站放到背景一段時間後，Android 會讓即時連線睡著，切回來時可能一直停在舊資料。
// 回到前景、網路恢復、或點最上面的同步狀態時，重新接一次線（只會重抓有變動的資料）。
// 如果正在上傳照片或還有資料在排隊傳上雲端，非手動觸發時先不強制斷線重連，避免打斷上傳。
let hiddenAt = 0,
  reconnecting = false;
function reconnect(force) {
  if (!db || !navigator.onLine) return;
  if (hasBrokenSync() && resubscribeBroken) resubscribeBroken();
  if (reconnecting) return;
  if (!force && hasActiveUpload()) {
    updateSyncStatus();
    return;
  }
  const fs = firebase.firestore();
  if (typeof fs.disableNetwork !== "function") return;
  reconnecting = true;
  $("status").innerHTML = ico("refresh") + "正在更新…";
  fs.disableNetwork()
    .then(() => fs.enableNetwork())
    .catch(() => {})
    .finally(() => {
      reconnecting = false;
      setTimeout(updateSyncStatus, 1200);
      if (force) {
        retryFailedCalPhotos();
        toast("重新同步好了 🔄");
      }
    });
}
// 下拉更新用：真的跟雲端重新接一次線，等雲端回話才算完成（回傳 false＝沒網路）；最多等 8 秒
function syncNow() {
  return new Promise((res) => {
    if (!db || !navigator.onLine) return res(false);
    const fs = firebase.firestore(),
      tmo = setTimeout(() => res(true), 8000),
      done = (ok) => (clearTimeout(tmo), res(ok));
    if (typeof fs.disableNetwork !== "function" || reconnecting || hasActiveUpload())
      return setTimeout(() => done(true), 600);
    reconnecting = true;
    $("status").innerHTML = ico("refresh") + "正在更新…";
    fs.disableNetwork()
      .then(() => fs.enableNetwork())
      // 跟雲端要一筆資料（強制從雲端拿）：回來了就代表線接通、即時同步也跟上了
      .then(() => db.collection("done").limit(1).get({ source: "server" }))
      .then(
        () => new Promise((r) => setTimeout(r, 250)), // 讓剛到的新資料先畫上去
        () => {},
      )
      .finally(() => {
        reconnecting = false;
        setTimeout(updateSyncStatus, 300);
        done(navigator.onLine);
      });
  });
}
window.addEventListener("online", () => {
  updateSyncStatus();
  if (wasOffline) {
    wasOffline = false;
    toast("已重新連線，正在同步 🔄");
  }
  reconnect();
  retryFailedCalPhotos();
  flushPendingPushes();
  if (!$("lightbox").hidden && lbId && !lbFull) loadLbFull(lbId);
});
$("status").addEventListener("click", () => reconnect(true));
$("status").addEventListener("keydown", (ev) => {
  if (ev.key === "Enter" || ev.key === " ") {
    ev.preventDefault();
    reconnect(true);
  }
});

// 跨午夜 00:00 或從手機背景切回時自動換日
let lastDayKey = key(today());
function checkRollover() {
  const nk = key(today());
  if (nk === lastDayKey) return;
  const oldKey = lastDayKey;
  lastDayKey = nk;
  if (!editId && $("dDate").value === oldKey) $("dDate").value = nk;
  const minCap = key(addDays(today(), 1));
  $("capDate").min = minCap;
  if ($("capDate").value && $("capDate").value < minCap) $("capDate").value = minCap;
  if (calDay === oldKey) {
    calDay = nk;
    calMonth = nk.slice(0, 7);
  }
  renderAll();
  maybeDayParty(); // 開著網站跨過午夜：新的一天是特別的日子也會慶祝
}
let swReg = null;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) hiddenAt = Date.now();
  else {
    checkRollover();
    if (dataReady) {
      origWarm();
      setTimeout(prefetchPartnerOrigs, 8000);
      setTimeout(prefetchRecentPics, 15000);
    }
    // 回到 App 時正停在日記頁：剛剛背景收到的對方日記／照片算看過
    if (view === "quests" && db && dataReady && (partnerNew().diary.length || partnerNew().pics.length)) {
      markPartnerSeen(phWho === "other" ? "all" : "diary");
      renderAll();
    }
    if (hiddenAt && Date.now() - hiddenAt > 15000) {
      reconnect();
      if (swReg && navigator.onLine) swReg.update().catch(() => {});
    }
  }
});
window.addEventListener("focus", checkRollover);
setInterval(() => {
  checkRollover();
  // 跨過傍晚 6 點：今天有約會的話，今天頁的「補回憶」提醒要跳出來
  const h = new Date().getHours();
  if (h !== checkRollover.lastH) {
    checkRollover.lastH = h;
    if (h === 18 && dataReady) renderPlanNudge();
  }
}, 30000);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker
    .register("sw.js")
    .then((reg) => {
      swReg = reg;
    })
    .catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) return;
    showUpdateBar();
  });
}
if ($("updateNow")) {
  $("updateNow").onclick = () => {
    if ($("updateBar").dataset.done) return hideUpdatedBar();
    if (busyOps > 0 || (navigator.onLine && hasActiveUpload())) {
      toast("正在上傳資料，等上方顯示「兩人同步中」再更新喔");
      return;
    }
    // 跟下拉更新同一段動畫：吊著晃 → 換新版 → 彈上去
    window.__ptrRun ? window.__ptrRun() : location.reload();
  };
}
// 這一版改了什麼：寫在 news.json（每次換版本號時順便改一句，15 個字以內），有網路就拿伺服器上最新的
function whatsNew() {
  return fetch("news.json?t=" + Date.now(), { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (j && typeof j.text === "string" ? j.text.trim().slice(0, 30) : ""))
    .catch(() => "");
}
// 換好新版：同一塊吊牌再掉下來一次，寫「更新好了」和這版改了什麼；6 秒後自己收起來，按「好」也會收
let ubDoneTimer = 0;
function ubText(title, small, btn) {
  const t = $("updateBar").querySelector(".ub-t"),
    sm = document.createElement("small");
  t.textContent = title;
  sm.textContent = small;
  t.append(sm);
  $("updateNow").textContent = btn;
}
function showUpdatedBar(text) {
  const bar = $("updateBar");
  if (!bar || window.__updReady) return toast("更新好了：" + text, 4200);
  bar.dataset.done = "1";
  bar.classList.remove("ub-out", "ub-pull");
  const pals = bar.querySelector(".ub-pals");
  if (pals) pals.innerHTML = face(NAMES[0], { mood: "love" }) + face(NAMES[1], { mood: "love" }); // esc-ok: 自己畫的角色
  ubText("更新好了", "新：" + text, "好");
  bar.hidden = false;
  clearTimeout(ubDoneTimer);
  ubDoneTimer = setTimeout(hideUpdatedBar, 6000);
}
function ubReset() {
  delete $("updateBar").dataset.done;
  ubText("基地有新版了", "點一下或往下拉", "更新");
}
function hideUpdatedBar() {
  const bar = $("updateBar");
  clearTimeout(ubDoneTimer);
  if (!bar || !bar.dataset.done || bar.hidden) return;
  bar.classList.add("ub-out");
  setTimeout(() => {
    if (!bar.dataset.done) return;
    bar.hidden = true;
    bar.classList.remove("ub-out", "ub-pull");
    ubReset();
  }, 320);
}
// 有新版本：上面掉下一塊用兩條繩子吊著的牌子，兩個小人在上面很興奮（改了什麼等更新好才說，只講一次）
function showUpdateBar() {
  window.__updReady = true;
  const bar = $("updateBar");
  if (bar && bar.dataset.done) {
    // 「更新好了」的牌子還掛著又來了新版：換回「有新版」
    clearTimeout(ubDoneTimer);
    ubReset();
    bar.hidden = true;
  }
  if (!bar || !bar.hidden) return;
  const pals = bar.querySelector(".ub-pals");
  if (pals) pals.innerHTML = face(NAMES[0], { mood: "excited" }) + face(NAMES[1], { mood: "excited" }); // esc-ok: 自己畫的角色
  bar.hidden = false;
}
window.__showUpdate = showUpdateBar;
let capEditing = "";
// 想你（以前叫討抱抱）：功能表點了或按住首頁的「想你」跳出卡片；可以點常用的話，或自己寫一句；已經在等對方時改成顯示等待中、可以收回
function renderHugPop() {
  const me = myName(),
    other = NAMES.find((n) => n !== me) || "對方",
    mine = store.hugs.find((h) => h.by === me && !h.backAt);
  $("hugHint").textContent = mine ? `等${other}抱你回來…` : `想跟${other}說什麼？`;
  $("hugAsk").hidden = !!mine;
  $("hugWait").hidden = !mine;
  if (mine)
    $("hugWait").innerHTML =
      `${mine.text ? `<p class="hug-said">「${esc(mine.text)}」</p>` : ""}<p class="sub">${other}抱你之後，今天頁會告訴你。</p>` +
      `<button class="btn ghost" type="button" data-hugcancel="${esc(mine.id)}">收回</button>`;
  const v = $("hugText").value.trim();
  $("hugChips")
    .querySelectorAll("[data-hugchip]")
    .forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.hugchip === v)));
}
// 功能表的「每月回顧」：播最近滿的那個月（還沒滿一個月就播到今天為止的第 1 個月）
$("monthRecapBtn").onclick = () => {
  setTimeout(() => openRecap(0, monthsDone() || 1), 120);
};
$("hugChips").addEventListener("click", (ev) => {
  const c = ev.target.closest("[data-hugchip]");
  if (!c) return;
  const t = $("hugText");
  t.value = t.value.trim() === c.dataset.hugchip ? "" : c.dataset.hugchip;
  sliderTick();
  renderHugPop();
});
$("hugText").addEventListener("input", renderHugPop);
$("hugWait").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-hugcancel]");
  if (!b) return;
  const id = b.dataset.hugcancel;
  if (!confirmTap(b, "確定收回？再按一次", "收回")) return;
  // 跟今天頁抱抱卡上的「收回」用同一套
  document.querySelector(`#hugState [data-hugcancel="${CSS.escape(id)}"]`)?.click();
  closePop("hugPop");
});
$("photoCapClose").onclick = () => {
  capEditing = "";
  renderTodayPhotos();
};
$("photoCapForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const targetId = capEditing,
    m = myPhotos(key(today())).find((p) => p.id === targetId) || myPhoto(key(today())),
    v = $("photoCap").value.trim();
  capEditing = "";
  if (m && v !== (m.cap || "")) {
    const old = m.cap;
    m.cap = v;
    [photos, calPhotos].forEach((l) => {
      const x = l.find((y) => y.id === m.id);
      if (x) x.cap = v;
    });
    try {
      await commit(db.collection("photos").doc(m.id).update({ cap: v }));
      toast("寫好了 ✏️");
    } catch (e) {
      [photos, calPhotos].forEach((l) => {
        const x = l.find((y) => y.id === m.id);
        if (x) x.cap = old;
      });
      toast(NOSAVE);
    }
  }
  renderAll();
});

const bonusSyncing = new Set();
function syncDiaryMarks() {
  if (!db || !dataReady) return;
  [...entries, ...trash.diary]
    .filter((e) => e.by && e.date)
    .sort(byAt)
    .forEach((e) => {
      const id = e.date + "_" + e.by,
        tag = "w" + id;
      if (store.wrote.some((w) => w.id === id) || bonusSyncing.has(tag)) return;
      bonusSyncing.add(tag);
      xRef("wrote", id)
        .set({ date: e.date, by: e.by, at: e.at })
        .catch(() => bonusSyncing.delete(tag));
    });
}
function syncPhotoBonus() {
  if (!db || !dataReady) return;
  photos
    .filter((p) => !p.entry && p.by)
    .forEach((p) => {
      const id = p.date + "_" + p.by;
      if (store.bonus.some((b) => b.id === id) || bonusSyncing.has(id)) return;
      bonusSyncing.add(id);
      xRef("bonus", id)
        .set({ date: p.date, xp: PHOTO_BONUS, by: p.by, at: p.at || nowIso() })
        .catch(() => bonusSyncing.delete(id));
    });
  // 將先前因學校網路不穩而誤用的補簽卡自動轉為當日雙人打卡並退還補簽卡
  store.fixes
    .filter((f) => f.day && !f.manual)
    .forEach((f) => {
      const tag = "fx" + f.id;
      if (bonusSyncing.has(tag)) return;
      bonusSyncing.add(tag);
      const atIso = f.day + "T04:00:00.000Z";
      Promise.all(
        NAMES.map((nm) => {
          const bid = f.day + "_" + nm;
          if (store.bonus.some((b) => b.id === bid)) return Promise.resolve();
          const doc = { date: f.day, xp: PHOTO_BONUS, by: nm, at: atIso };
          store.bonus.push({ id: bid, ...doc });
          return xRef("bonus", bid).set(doc);
        }),
      )
        .then(() => xRef("fixes", f.id).delete())
        .then(() => {
          store.fixes = store.fixes.filter((x) => x.id !== f.id);
          renderAll();
          toast(`已補登 ${f.day} 打卡並退還 1 張補簽卡 🎫`);
        })
        .catch(() => bonusSyncing.delete(tag));
    });
}
async function markRoundPassed(r) {
  const tag = "d" + r.id;
  if (store.passed.some((p) => p.id === r.id) || bonusSyncing.has(tag)) return;
  const doc = { day: roundDay(r), xp: DRAW_XP, by: myName() || r.by || "", at: nowIso() };
  store.passed.push({ id: r.id, ...doc });
  _totalXP = null;
  renderHUD();
  if (!db) {
    saveLocal();
    return;
  }
  bonusSyncing.add(tag);
  try {
    await commit(xRef("passed", r.id).set(doc));
  } catch (e) {
    bonusSyncing.delete(tag);
  }
}
function syncDrawMarks() {
  if (!db || !dataReady) return;
  store.rounds
    .filter((r) => pairOf(r.id).length >= need())
    .forEach((r) => {
      const tag = "d" + r.id;
      if (store.passed.some((p) => p.id === r.id) || bonusSyncing.has(tag)) return;
      bonusSyncing.add(tag);
      xRef("passed", r.id)
        .set({ day: roundDay(r), xp: DRAW_XP, by: r.by || myName() || "", at: r.at || nowIso() })
        .catch(() => bonusSyncing.delete(tag));
    });
}

let reviewEditing = false;
// 週日寫回顧時的參考：這七天的日記和照片
function renderWeekRecap(t) {
  const from = key(addDays(t, -6)),
    to = key(t),
    inW = (d) => String(d) >= from && String(d) <= to,
    wk = "日一二三四五六";
  loadCalPhotos(from.slice(0, 7));
  loadCalPhotos(to.slice(0, 7));
  const es = entries.filter((e) => inW(e.date)).sort((a, b) => (a.date + a.at).localeCompare(b.date + b.at)),
    ps = calAllPhotos()
      .filter((p) => inW(p.date))
      .sort(byAt);
  $("weekRecapN").textContent = `${es.length} 篇日記 · ${ps.length} 張照片`;
  if (!es.length && !ps.length) {
    $("weekRecapBody").innerHTML = '<div class="empty">這週還沒有日記或照片。</div>';
    return;
  }
  const label = (d) => {
    const x = fromKey(d);
    return `${x.getMonth() + 1}/${x.getDate()}（${wk[x.getDay()]}）`;
  };
  const say = (e) => e.say || e.funny || e.mood || e.food || e.s1 || e.s2 || "";
  const best = es.filter((e) => e.happy).sort((a, b) => b.happy - a.happy)[0];
  $("weekRecapBody").innerHTML =
    `${
      ps.length
        ? `<div class="wall-grid">${ps
            .slice(0, 6)
            .map((p) => photoBtn(p, ""))
            .join("")}` +
          `</div>${ps.length > 6 ? `<div class="hint left-hint">還有 ${ps.length - 6} 張在照片牆</div>` : ""}`
        : ""
    }` +
    `${best ? `<div class="recap-i">${ico("star")}最幸福的一天：${label(best.date)} ${esc(best.by || "")} ${esc(best.happy)}/10</div>` : ""}` +
    `${es.map((e) => `<div class="recap-i"><b>${label(e.date)}</b>${esc(e.by || "")}：${esc(briefText(say(e)).slice(0, 60))}</div>`).join("")}`;
}
$("reviewText").addEventListener("input", () => {
  if (reviewEditing) return;
  const text = $("reviewText").value;
  if (text.trim()) lsSet(REV_DRAFT_KEY, JSON.stringify({ date: key(today()), text }));
  else lsDel(REV_DRAFT_KEY);
});
$("reviewForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  if ($("reviewSave").disabled) return;
  const text = $("reviewText").value.trim();
  if (!text) return;
  const date = key(today()),
    me = myName(),
    id = date + "_" + me,
    doc = { date, by: me, text, at: nowIso() };
  const first = !store.reviews.some((r) => r.id === id),
    partner = store.reviews.some((r) => r.date === date && r.by !== me);
  $("reviewSave").disabled = true;
  try {
    if (db) await commit(xRef("reviews", id).set(doc));
    store.reviews = store.reviews.filter((r) => r.id !== id).concat([{ id, ...doc }]);
    if (!db) saveLocal();
    reviewEditing = false;
    lsDel(REV_DRAFT_KEY);
    $("reviewText").value = "";
    grow($("reviewText"));
    renderAll();
    saveToast(
      !first
        ? "回顧改好了"
        : partner
          ? `兩個人都寫好了！+${SUNDAY_TASK.xp} XP 📝`
          : `寫好了 📝 等對方也寫就 +${SUNDAY_TASK.xp} XP`,
    );
    if (first) notifyPartner("📝 這週回顧", `${me}寫好了這週回顧`, "#quests", "review-" + date);
  } catch (e) {
    toast(NOSAVE);
  }
  $("reviewSave").disabled = false;
});

/* ===== 手機推播通知（Web Push + Google Apps Script 免綁卡轉發） ===== */
const GAS_PUSH_CODE = `// 只轉發到手機推播服務（Google、Apple、Mozilla、Microsoft），其他網址一律拒絕，
// 避免這個公開的網址被別人拿去當免費轉發站。
var PUSH_HOSTS = /^https:\\/\\/([a-z0-9-]+\\.)*(fcm\\.googleapis\\.com|android\\.googleapis\\.com|push\\.apple\\.com|push\\.services\\.mozilla\\.com|notify\\.windows\\.com)\\//i;
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (!d || typeof d.endpoint !== "string" || !PUSH_HOSTS.test(d.endpoint) ||
        typeof d.body !== "string" || d.body.length > 8000 || typeof d.auth !== "string" || d.auth.indexOf("vapid ") !== 0) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, code: 400, error: "not a push endpoint" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var res = UrlFetchApp.fetch(d.endpoint, {
      method: "post",
      contentType: "application/octet-stream",
      headers: {
        Authorization: d.auth,
        TTL: "86400",
        Urgency: "high",
        "Content-Encoding": "aes128gcm"
      },
      payload: Utilities.base64Decode(d.body),
      muteHttpExceptions: true
    });
    var code = res.getResponseCode();
    return ContentService.createTextOutput(
      JSON.stringify({ ok: code >= 200 && code < 300, code: code })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}`;

const pushEnc = new TextEncoder();
function b64Std(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}
function b64u(buf) {
  return b64Std(buf instanceof Uint8Array ? buf : new Uint8Array(buf))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}
function unb64u(str) {
  const pad = (str + "===".slice((str.length + 3) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(pad),
    out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function concatBytes(...arrs) {
  const out = new Uint8Array(arrs.reduce((n, a) => n + a.length, 0));
  let o = 0;
  for (const a of arrs) {
    out.set(a, o);
    o += a.length;
  }
  return out;
}
async function hmacSha256(keyBytes, dataBytes) {
  const k = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", k, dataBytes));
}
function pushDevId(ep) {
  let h1 = 0x811c9dc5,
    h2 = 0x01000193;
  for (let i = 0; i < ep.length; i++) {
    const c = ep.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return "s_" + h1.toString(36) + h2.toString(36);
}
const DEFAULT_PUSH_URL =
  "https://script.google.com/macros/s/AKfycbyPCIzLMIvBQhkVTLGxBsjhdOy4QSxTsVPneXfXC3zhIkIZ5sL71C3ZdJiZB-wQVBXROQ/exec";
const BADGE_ICON = "./icons/badge.png"; // 狀態列小圖示：白色線條愛心
function pushCfg() {
  return store.push.find((x) => x.id === "cfg");
}
function pushUrl() {
  return pushCfg()?.url || DEFAULT_PUSH_URL;
}
function pushSubs() {
  return store.push.filter((x) => x.id !== "cfg" && x.ep && x.p256dh && x.auth);
}
async function ensurePushCfg(newUrl) {
  let cfg = pushCfg();
  if (cfg && cfg.pub && cfg.x && cfg.y && cfg.d) {
    if (typeof newUrl === "string" && newUrl !== (cfg.url || "")) {
      cfg.url = newUrl;
      if (db) await commit(xRef("push", "cfg").update({ url: newUrl, at: nowIso() }));
      else saveLocal();
    }
    return cfg;
  }
  const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", kp.privateKey);
  const pub = b64u(concatBytes(new Uint8Array([4]), unb64u(jwk.x), unb64u(jwk.y)));
  const doc = {
    url: typeof newUrl === "string" ? newUrl : cfg?.url || DEFAULT_PUSH_URL,
    pub,
    x: jwk.x,
    y: jwk.y,
    d: jwk.d,
    at: nowIso(),
  };
  if (db) await commit(xRef("push", "cfg").set(doc));
  store.push = store.push.filter((x) => x.id !== "cfg").concat([{ id: "cfg", ...doc }]);
  if (!db) saveLocal();
  return store.push.find((x) => x.id === "cfg");
}
async function vapidAuth(cfg, endpoint) {
  const privKey = await crypto.subtle.importKey(
    "jwk",
    { kty: "EC", crv: "P-256", x: cfg.x, y: cfg.y, d: cfg.d, ext: true },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"],
  );
  const head = b64u(pushEnc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const body = b64u(
    pushEnc.encode(
      JSON.stringify({
        aud: new URL(endpoint).origin,
        exp: Math.floor(Date.now() / 1000) + 43200,
        sub: "mailto:lovebase@example.com",
      }),
    ),
  );
  const sig = b64u(
    await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, privKey, pushEnc.encode(head + "." + body)),
  );
  return `vapid t=${head}.${body}.${sig}, k=${cfg.pub}`;
}
async function encryptPushBody(subDoc, payloadObj) {
  const uaPub = unb64u(subDoc.p256dh),
    auth = unb64u(subDoc.auth);
  const uaKey = await crypto.subtle.importKey("raw", uaPub, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const asKP = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", asKP.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, asKP.privateKey, 256));
  const prkKey = await hmacSha256(auth, shared);
  const ikm = await hmacSha256(
    prkKey,
    concatBytes(pushEnc.encode("WebPush: info\0"), uaPub, asPub, new Uint8Array([1])),
  );
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmacSha256(salt, ikm);
  const cek = (
    await hmacSha256(prk, concatBytes(pushEnc.encode("Content-Encoding: aes128gcm\0"), new Uint8Array([1])))
  ).slice(0, 16);
  const nonce = (
    await hmacSha256(prk, concatBytes(pushEnc.encode("Content-Encoding: nonce\0"), new Uint8Array([1])))
  ).slice(0, 12);
  const plain = concatBytes(pushEnc.encode(JSON.stringify(payloadObj)), new Uint8Array([2]));
  const cekKey = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, cekKey, plain));
  return b64Std(concatBytes(salt, new Uint8Array([0, 0, 16, 0, 65]), asPub, ct));
}
async function sendPush(payloadObj, target = "partner") {
  const cfg = pushCfg(),
    url = pushUrl();
  if (!cfg || !url || !cfg.pub || !cfg.d) return { sent: 0, reason: "no-url" };
  const me = myName();
  const targets = pushSubs().filter((s) => (target === "all" ? true : s.by && s.by !== me));
  if (!targets.length) return { sent: 0, reason: "no-sub" };
  let sent = 0;
  await Promise.all(
    targets.map(async (s) => {
      const sendOnce = async () => {
        const auth = await vapidAuth(cfg, s.ep);
        const body = await encryptPushBody(s, payloadObj);
        const res = await fetch(url, {
          method: "POST",
          body: JSON.stringify({ endpoint: s.ep, auth, body }),
        });
        const j = await res.json().catch(() => null);
        if (j && (j.code === 404 || j.code === 410)) {
          store.push = store.push.filter((x) => x.id !== s.id);
          if (db)
            xRef("push", s.id)
              .delete()
              .catch(() => {});
          return "gone";
        }
        if (res.ok && (!j || j.ok)) {
          sent++;
          return "ok";
        }
        return "retry";
      };
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const st = await sendOnce();
          if (st === "ok" || st === "gone") break;
        } catch (e) {}
        if (attempt === 0 && navigator.onLine) await new Promise((r) => setTimeout(r, 2500));
        else break;
      }
    }),
  );
  return { sent };
}
const pendingPushes = [];
function flushPendingPushes() {
  if (!navigator.onLine || !pendingPushes.length) return;
  const list = pendingPushes.splice(0, pendingPushes.length);
  list.forEach((p) => sendPush(p, "partner").catch(() => {}));
}
function notifyPartner(title, body, hash = "#today", tag = "love-base", waitP = lastCommitP) {
  if (!db) return;
  const payload = { title, body, url: "./" + hash, tag };
  const fire = () => {
    if (!navigator.onLine) {
      const i = pendingPushes.findIndex((x) => x.tag === tag);
      if (i >= 0) pendingPushes[i] = payload;
      else pendingPushes.push(payload);
      if (pendingPushes.length > 5) pendingPushes.shift();
      return;
    }
    sendPush(payload, "partner").catch(() => {});
  };
  if (waitP && typeof waitP.then === "function") {
    waitP.then(fire, () => {});
  } else {
    fire();
  }
}
// 訂閱這台裝置的推播並登記到資料庫（同一個人同一種裝置的舊登記一起清掉）
async function linkPushSub(reg, sub) {
  const cfg = await ensurePushCfg();
  if (sub) {
    const oldDoc = pushSubs().find((s) => s.ep === sub.endpoint);
    if (!oldDoc || oldDoc.pub !== cfg.pub) {
      await sub.unsubscribe().catch(() => {});
      sub = null;
    }
  }
  if (!sub) {
    sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: unb64u(cfg.pub),
    });
  }
  const j = sub.toJSON(),
    id = pushDevId(j.endpoint),
    dev = isIOS ? "iPhone" : /Android/i.test(navigator.userAgent) ? "Android" : "電腦",
    doc = {
      by: myName(),
      ep: j.endpoint,
      p256dh: j.keys.p256dh,
      auth: j.keys.auth,
      dev,
      pub: cfg.pub,
      at: nowIso(),
    };
  const stale = pushSubs().filter((x) => x.id !== id && x.by === myName() && x.dev === dev);
  stale.forEach((x) =>
    xRef("push", x.id)
      .delete()
      .catch(() => {}),
  );
  await commit(xRef("push", id).set(doc));
  const staleIds = new Set(stale.map((x) => x.id));
  store.push = store.push.filter((x) => x.id !== id && !staleIds.has(x.id)).concat([{ id, ...doc }]);
  curSubEp = j.endpoint;
  return { dev, id };
}
// 重新安裝 App、換手機、瀏覽器換了訂閱時：只要這台已經允許過通知，打開網站就自動重新連上
let autoLinkTried = false;
async function autoLinkPush() {
  if (autoLinkTried || !db || !dataReady) return;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return;
  if (isIOS && !isStandalone()) return;
  if (Notification.permission !== "granted") return;
  const cfg = pushCfg();
  if (!cfg || !cfg.pub) return;
  autoLinkTried = true;
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    const mine = sub && pushSubs().find((s) => s.ep === sub.endpoint && s.by === myName() && s.pub === cfg.pub);
    if (mine) return;
    await linkPushSub(reg, sub);
    toast("這台手機的通知自動連上了 🔔");
    renderPush();
    renderPushNudge();
  } catch (e) {}
}
// 這台手機還沒開通知（例如重新安裝後權限被清掉）：今天頁提醒，點一下就開；按「之後再說」隔 7 天
const PUSH_SNOOZE = "love-base-push-snooze";
function renderPushNudge() {
  const ok = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window,
    perm = ok ? Notification.permission : "",
    linked = !!(curSubEp && pushSubs().some((s) => s.ep === curSubEp && s.by === myName())),
    show = !!(
      ok &&
      db &&
      dataReady &&
      !(isIOS && !isStandalone()) &&
      perm !== "granted" &&
      !linked &&
      Date.now() >= (+lsGet(PUSH_SNOOZE) || 0)
    );
  setNudge(
    "pushNudge",
    show,
    perm === "denied"
      ? "這台手機的通知被關掉了，對方的新動態收不到：到手機設定把這個 App 的通知打開"
      : "這台手機的通知還沒開，對方寫日記、傳照片時收不到",
    "pushBox",
    perm === "denied" ? "看說明" : "開啟通知",
    "之後再說",
    () => {
      lsSet(PUSH_SNOOZE, Date.now() + 7 * 864e5);
      renderPushNudge();
    },
    perm === "denied"
      ? null
      : (ev) => {
          ev.preventDefault();
          $("pushToggle").click();
          setTimeout(renderPushNudge, 4000);
        },
  );
}
let curSubEp = "";
async function checkLocalSub() {
  try {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) return "";
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg ? await reg.pushManager.getSubscription() : null;
    curSubEp = sub ? sub.endpoint : "";
  } catch (e) {
    curSubEp = "";
  }
  return curSubEp;
}
const pushMsg = (t) => ($("pushMsg").textContent = t);
async function renderPush() {
  paintEve();
  const url = pushUrl(),
    hasUrl = !!url,
    subs = pushSubs(),
    ep = await checkLocalSub(),
    mySub = ep ? subs.find((s) => s.ep === ep && s.by === myName()) : null;
  $("pushState").textContent = mySub ? "已開啟" : "未開啟";
  $("pushToggle").innerHTML = ico("bell") + (mySub ? "關閉這台裝置的通知" : "在這台裝置開啟通知");
  $("pushToggle").className = mySub ? "btn ghost" : "btn";
  $("pushTest").hidden = !subs.length || !hasUrl;
  $("pushUrlSt").innerHTML = hasUrl ? ico("check") + "已設定" : "尚未設定";
  if (document.activeElement !== $("pushUrl")) $("pushUrl").value = url;
  if (!renderPush.inited) {
    renderPush.inited = true;
    $("pushSetup").open = !hasUrl;
  }
  $("pushDevices").textContent = subs.length
    ? "已開啟通知的裝置：" + subs.map((s) => `${s.by}（${s.dev || "裝置"}）`).join("、")
    : "目前還沒有裝置開啟通知。";
}
$("pushCopyCode").onclick = async () => {
  await copyText(GAS_PUSH_CODE);
  toast("郵差程式碼複製好了 📋");
};
$("pushUrlSave").onclick = async () => {
  if (!db) {
    pushMsg("要連上伺服器才能儲存網址。");
    return;
  }
  const u = $("pushUrl").value.trim();
  if (u && !/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/i.test(u)) {
    pushMsg("網址格式看起來不對，請貼上結尾是 /exec 的 Google 網頁應用程式網址。");
    return;
  }
  $("pushUrlSave").disabled = true;
  try {
    await ensurePushCfg(u);
    $("pushSetup").open = !u;
    pushMsg(u ? "推播郵差網址存好了！兩個人會自動共用這個設定。" : "已清除網址。");
    toast(u ? "郵差網址存好了 🔔" : "已清除網址");
    renderPush();
  } catch (e) {
    pushMsg(NOSAVE);
  }
  $("pushUrlSave").disabled = false;
};
$("pushToggle").onclick = async () => {
  if (!db) {
    pushMsg("要連上伺服器才能開啟通知。");
    return;
  }
  if (isIOS && !isStandalone()) {
    pushMsg("iPhone 請先按 Safari 下方的分享按鈕 →「加入主畫面」，再從桌面上的基地圖示點進來開啟通知喔！");
    return;
  }
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    pushMsg("這個瀏覽器不支援推播通知，Android 請用 Chrome，iPhone 請加到主畫面後打開。");
    return;
  }
  const b = $("pushToggle");
  b.disabled = true;
  pushMsg("處理中…");
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    const existing = sub ? pushSubs().find((s) => s.ep === sub.endpoint && s.by === myName()) : null;
    if (existing) {
      await sub.unsubscribe().catch(() => {});
      store.push = store.push.filter((x) => x.id !== existing.id);
      await commit(xRef("push", existing.id).delete());
      curSubEp = "";
      pushMsg("已關閉這台裝置的通知。");
      toast("通知已關閉 🔕");
      renderPush();
      b.disabled = false;
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") {
      pushMsg("通知權限被拒絕了，請到瀏覽器或手機設定裡把這個網站的「通知」打開。");
      b.disabled = false;
      return;
    }
    const { dev } = await linkPushSub(reg, sub);
    const cfg = pushCfg() || {};
    reg
      .showNotification("戀愛基地通知已開啟", {
        body: `${myName()}的${dev}已經準備好接收對方的新動態囉`,
        icon: "./icons/n-bell.png",
        badge: BADGE_ICON,
        tag: "love-base-welcome",
      })
      .catch(() => {});
    pushMsg(
      cfg.url
        ? "這台裝置的通知開啟了！可以按「發測試通知」試試看。"
        : "這台裝置已開啟通知！接著展開下方「設定推播小郵差」貼上網址就能跨手機推播。",
    );
    toast("這台裝置的通知開啟了 🔔");
    renderPush();
  } catch (e) {
    pushMsg("開啟失敗，請確認已連上網路且網址是用 https 打開。");
  }
  b.disabled = false;
};
$("pushTest").onclick = async () => {
  const b = $("pushTest");
  b.disabled = true;
  pushMsg("正在發送測試通知…");
  try {
    const r = await sendPush(
      {
        title: "🔔 戀愛基地測試通知",
        body: `${myName()}按了測試通知，推播設定成功囉 💞`,
        url: "./#today",
        tag: "love-base-test-" + Date.now(),
      },
      "all",
    );
    pushMsg(
      r.sent
        ? `已發送給 ${r.sent} 台裝置！幾秒內手機就會跳出通知。`
        : "沒有送出成功，請確認推播郵差網址有沒有部署為「所有人皆可存取」。",
    );
    if (r.sent) toast("測試通知送出了 📨");
  } catch (e) {
    pushMsg("發送失敗，請確認網路與推播郵差網址。");
  }
  b.disabled = false;
  renderPush();
};
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", (ev) => {
    if (ev.data && ev.data.type === "nav" && ev.data.url) {
      const h = ev.data.url.split("#")[1] || "today";
      openFor(h);
      history.replaceState(null, "", "#" + h);
      reconnect();
    }
  });
}

/* ===== 畫面重繪與啟動初始化 ===== */
// 收合中的區塊不重畫，展開時且資料有變動才更新；同一幀內的多次重畫自動合併成一次
let renderVer = 1;
const renderedVer = {};
// 單一區塊出錯時不影響其他頁面與功能繼續正常運作
function safeRun(fn) {
  try {
    fn();
  } catch (e) {
    reportErr(e && e.message, (fn && fn.name) || "safeRun", e);
  }
}
// ===== 出錯自動記錄 =====
// 網站在手機上出錯時悄悄記到資料庫（done/x~errs~日期_代號），設定頁最下面看得到，修的時候才知道哪裡壞掉。
// 同一天同一個錯誤只記一筆；網路不通、沒連線這種不是程式的問題不記；一次打開最多記 8 種。
function reportErr(msg, where, err) {
  try {
    const errSeen = (reportErr.seen = reportErr.seen || new Set());
    msg = String(msg || "").slice(0, 200);
    if (
      !msg ||
      /ResizeObserver|^Script error|navigator\.vibrate|network|Failed to fetch|Load failed|offline|unavailable|AbortError|QuotaExceeded|permission/i.test(
        msg,
      )
    )
      return;
    const k = msg; // 同一個錯誤訊息只算一種（不管從哪一行冒出來）
    if (errSeen.has(k) || errSeen.size >= 8) return;
    errSeen.add(k);
    console.warn("[基地出錯]", msg, where);
    if (!db) return;
    const day = key(today());
    let h = 0;
    for (const ch of k) h = (h * 31 + ch.charCodeAt(0)) | 0;
    const stack = err && err.stack ? String(err.stack).split("\n").slice(1, 3).join(" ").trim().slice(0, 160) : "";
    const sv = document.querySelector('script[src*="app"][src*="?v="]'),
      ver = ((sv && sv.getAttribute("src").match(/\?v=(\d+)/)) || [])[1] || "";
    const dev = /iPhone|iPad/.test(navigator.userAgent)
      ? "iPhone"
      : /Android/.test(navigator.userAgent)
        ? "Android"
        : "電腦";
    xRef("errs", `${day}_${(h >>> 0).toString(36)}`)
      .set({ msg, where: String(where || "").slice(0, 80), stack, day, ver, dev, by: myName(), at: nowIso() })
      .catch(() => {});
  } catch (e) {}
}
// 出錯小紅點：最近兩週有還沒看過的錯誤 →「更多」分頁和「設定」上冒一個小紅點，提醒寒冰把設定頁最下面的紀錄拿給 AI 看。
// 只有寒冰看得到（夏夏不用管這個）；打開設定頁就算看過了（記在這支手機）。
const ERR_SEEN_KEY = "love-base-err-seen";
function renderErrDot() {
  if (!store.errs) return;
  const since = key(addDays(today(), -14)),
    recent = store.errs.filter((x) => (x.day || "") >= since).map((x) => x.id);
  let seen = [];
  try {
    seen = JSON.parse(localStorage.getItem(ERR_SEEN_KEY) || "[]");
  } catch (e) {}
  if (view === "tools" && recent.some((id) => !seen.includes(id))) {
    seen = recent;
    try {
      localStorage.setItem(ERR_SEEN_KEY, JSON.stringify(seen));
    } catch (e) {}
  }
  const on = myName() === NAMES[0] && recent.some((id) => !seen.includes(id));
  document
    .querySelectorAll('[data-c="more"],#subNav a[data-sub="tools"]')
    .forEach((a) => a.classList.toggle("err-dot", on));
}
// 設定頁：最近 14 天有沒有出錯
function renderErrLog() {
  const box = $("errLog");
  if (!box) return;
  const since = key(addDays(today(), -14)),
    list = store.errs.filter((x) => (x.day || "") >= since).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  if (!list.length) {
    box.innerHTML = `${ico("check")}最近兩週網站沒有出錯`;
    box.className = "err-log ok";
    return;
  }
  box.className = "err-log";
  box.innerHTML =
    `<b>${ico("alert")}最近兩週出錯 ${list.length} 次</b>` +
    list
      .slice(0, 5)
      .map(
        (x) =>
          `<span>${esc(shortDate(x.day))}・${esc(x.dev || "")}・${esc(x.by || "")}・v${esc(x.ver || "?")}：${esc(x.msg)}</span>`,
      )
      .join("") +
    `<button type="button" class="btn ghost small" id="errClear">清除紀錄</button>`;
  $("errClear").onclick = () => {
    for (const x of store.errs)
      xRef("errs", x.id)
        .delete()
        .catch(() => {});
    store.errs = [];
    renderErrLog();
    toast("清掉了");
  };
}

// 打開網站閒下來時，先在背景一頁一頁把各分頁畫好（每次手機有空才畫一頁，不搶時間），第一次切過去就不會頓一下
const prerender = new Set();
// 回憶書不先畫：它打開時才去抓那個月的資料（renderBook 沒打開就不畫），先畫會被記成「畫過了」而變空白
const PRE_VIEWS = ["quests", "wishes", "draw", "memories", "ladder", "photos", "calendar"];
function prerenderIdle() {
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 400));
  let i = 0;
  const step = (dl) => {
    // 這次空檔不夠（少於 12 毫秒）就等下一次
    if (dl && dl.timeRemaining && dl.timeRemaining() < 12 && !dl.didTimeout) return idle(step, { timeout: 3000 });
    const v = PRE_VIEWS[i++];
    if (!v) return;
    if (v !== view && $(v)) {
      prerender.add(v);
      safeRun(renderOpen);
      prerender.clear();
      // 順便先排好版（藏著的分頁瀏覽器會記住排好的樣子），第一次切過去就不會頓一下
      const sec = $(v);
      if (sec && CSS.supports && CSS.supports("content-visibility", "hidden")) {
        sec.style.contentVisibility = "visible";
        void sec.offsetHeight;
        sec.style.contentVisibility = "";
      }
    }
    idle(step, { timeout: 3000 });
  };
  idle(step, { timeout: 2500 });
}
function renderOpen() {
  const open = (id) => $(id).classList.contains("open") || prerender.has(id);
  const needRender = (id) => {
    if (!open(id) || renderedVer[id] === renderVer) return false;
    renderedVer[id] = renderVer;
    return true;
  };
  if ((open("today") || open("ladder") || open("tools")) && renderedVer._hud !== renderVer) {
    renderedVer._hud = renderVer;
    safeRun(renderHUD);
  }
  if (needRender("today")) {
    safeRun(renderStreak);
    safeRun(renderXmas);
    safeRun(renderCountdown);
    safeRun(renderToday);
    safeRun(migrateWishPlans);
    safeRun(renderDateToday);
  }
  if (needRender("quests")) {
    safeRun(renderTodayPhotos);
    safeRun(renderDiaryToday);
    safeRun(growAll);
  }
  if (needRender("photos")) safeRun(renderWall);
  if (needRender("calendar")) {
    safeRun(renderCalendar);
    // 每週回顧在月曆頁（星期日最上面是寫這週回顧）
    safeRun(renderSundayReview);
    safeRun(renderReviewsPast);
    if ($("diaryMore").open) safeRun(renderEntries);
  }
  if (needRender("wishes")) {
    safeRun(migrateWishPlans);
    safeRun(renderDates);
    safeRun(renderWishes);
  }
  if (needRender("draw")) {
    safeRun(renderDraw);
    safeRun(renderCustom);
  }
  if (needRender("memories")) safeRun(renderMemories);
  // 時光膠囊在今天頁的浮動卡片裡：卡片開著時資料有變就跟著更新
  if (!$("capPop").hidden) safeRun(renderCapsules);
  if (!$("dayPop").hidden) safeRun(renderDayPop);
  if (!$("otdPop").hidden) safeRun(renderOnThisDay);
  if (!$("lightbox").hidden && lbId) safeRun(renderLbTalk);
  if (!$("memPop").hidden) safeRun(renderMemCard);
  if (!$("giftPop").hidden) safeRun(renderGifts);

  safeRun(renderErrDot);
  if (needRender("tools")) {
    safeRun(renderErrLog);
    safeRun(renderTrash);
    safeRun(renderPush);
    safeRun(renderOrigState);
  }
  if (needRender("book")) safeRun(renderBook);
}
let renderRaf = 0;
function renderAll() {
  _dayRecs = null;
  _totalXP = null;
  _pairsMap = null;
  _entryMeta = null;
  renderVer++;
  if (!booted) {
    renderOpen();
    return;
  }
  if (renderRaf) return;
  renderRaf = requestAnimationFrame(() => {
    renderRaf = 0;
    renderOpen();
  });
}
function saveLocal() {
  try {
    localStorage.setItem(LS, JSON.stringify({ entries, ...store, trash }));
  } catch (e) {
    toast("這台裝置的儲存空間滿了，剛剛的內容沒有存到");
  }
}
function loadLocal() {
  const s = lsJson(LS);
  if (s) {
    entries = s.entries || [];
    Object.keys(store).forEach((c) => (store[c] = s[c] || []));
    if (s.trash) Object.assign(trash, s.trash);
  }
}

function bindSearch(id, render) {
  const inp = $(id),
    clr = inp && inp.parentNode ? inp.parentNode.querySelector(".search-x") : null,
    run = debounce(render);
  if (!inp) return;
  const sync = () => {
    if (clr) clr.hidden = !inp.value;
  };
  inp.addEventListener("input", () => {
    sync();
    run();
  });
  if (clr) {
    clr.onmousedown = (ev) => ev.preventDefault();
    clr.onclick = () => {
      inp.value = "";
      sync();
      render();
      inp.focus();
    };
  }
  sync();
}
bindSearch("dSearch", renderEntries);
bindSearch("wSearch", renderWishes);
bindSearch("lSearch", renderLog);
$("filter")
  .querySelectorAll("button")
  .forEach(
    (b) =>
      (b.onclick = () => {
        who = b.dataset.w;
        $("filter")
          .querySelectorAll("button")
          .forEach((x) => x.setAttribute("aria-pressed", x === b));
        renderEntries();
      }),
  );
$("dDate").value = key(today());
$("capDate").min = key(addDays(today(), 1));
$("capDate").value = key(nextAnniv());
renderHearts();
renderInstall();
showLastBackup();
restoreDraft();
restoreCapDraft();
// 用 #頁面 的網址打開（例如點推播通知）時，瀏覽器會自己跳到那個區塊，把上面的標題擠出畫面；改成從頁面最上面開始
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
openFor(location.hash.slice(1) || "today");
addEventListener(
  "load",
  () => {
    // 網址指到頁面中間的區塊（例如 #trash、#calendar:日期）時，不要再拉回最上面
    const h = location.hash.slice(1),
      target = h && !h.startsWith("calendar:") && document.getElementById(h);
    if (!h.startsWith("calendar:") && (!target || target.tagName === "SECTION")) restoreScroll(view);
    // 瀏覽器不會再自己跳到 #區塊 了，拿掉 no-anchor（之後點「看那天」等等的捲動照常）
    requestAnimationFrame(() => document.documentElement.classList.remove("no-anchor"));
  },
  { once: true },
);
booted = true;
// 網路很慢、遲遲等不到 load 時，最多 3 秒就拿掉 no-anchor，不擋住之後的捲動
setTimeout(() => document.documentElement.classList.remove("no-anchor"), 3000);
// 開場動畫：等這支程式跑完、手機有空了才開始播（sp-go），不然慢的手機在載入程式時動畫會卡住、數字一口氣跳完
// 流程：開始播 1.3 秒後（首頁資料還沒到就最多再等 1.5 秒）卡片飛到首頁的數字 → 飛完 0.55 秒才收掉（一個接一個，不會擠在一起）
safeRun(splashFaces);
safeRun(bootPals);
if (window.__spGo) window.__spGo();
(function endBoot() {
  if (!R.classList.contains("sp-go")) return requestAnimationFrame(endBoot);
  const sp = $("splash");
  if (!sp || sp.hidden || !R.classList.contains("boot-in")) {
    R.classList.remove("boot-in");
    return;
  }
  splashFly(sp);
})();
// 卡片飛到首頁的數字再收掉（第一次打開、和「每次打開」從背景回來時共用）
// 開場時對方有新動態（想你、抱回來、日記、照片、回應）就把底下那句話換掉，多停一下讓人看到
function splashNews() {
  if (!db || !seenMs) return "";
  const me = myName(),
    fresh = (x) => x.by && x.by !== me && x.at && new Date(x.at).getTime() > seenMs,
    miss = store.hugs.filter((h) => h.by && h.by !== me && !h.backAt),
    back = store.hugs.filter((h) => h.by === me && h.backBy && new Date(h.backAt).getTime() > seenMs),
    es = entries.filter(fresh),
    ps = photos.filter(fresh),
    rs = store.replies.filter(fresh);
  if (miss.length) return `${nameOf(miss[0].by)}${miss.some((h) => h.sup) ? "超級想你" : "在想你"}`;
  if (back.length) return `${nameOf(back[0].backBy)}抱了你一下`;
  if (es.length) return `${nameOf(es[0].by)}寫了新日記`;
  if (ps.length) return `${nameOf(ps[0].by)}傳了 ${ps.length} 張新照片`;
  if (rs.length) return `${nameOf(rs[0].by)}回應了你`;
  return "";
}
function splashFly(sp) {
  const t0 = Date.now();
  let news = false,
    acted = false,
    done = false,
    tm = 0;
  // 點一下就跳過：不等資料、不等新動態，數字直接跳到今天
  sp.onclick = () => {
    if (done || sp.hidden) return;
    clearTimeout(tm);
    const el = $("splashNum");
    if (el) el.textContent = Math.max(1, Math.round((today() - LOVE_START) / 864e5) + 1);
    fly(true);
  };
  const fly = (skip) => {
    if (sp.hidden || done) return;
    if (!skip && !dataReady && Date.now() - t0 < 2800) return (tm = setTimeout(fly, 120));
    if (!skip && !acted) {
      acted = true;
      if (splashAct(sp)) return (tm = setTimeout(fly, 1500));
    }
    const sub = $("splashSub"),
      txt = !skip && !news && !R.classList.contains("sp-day") ? splashNews() : "";
    if (txt && sub) {
      news = true;
      if (!sub.dataset.t) sub.dataset.t = sub.textContent;
      sub.innerHTML = ico("heart") + esc(txt);
      sub.classList.add("news");
      return (tm = setTimeout(fly, 1300));
    }
    done = true;
    // 首頁的數字還沒畫出來就飛到首頁卡片上面那一段
    const card = sp.querySelector(".splash-card"),
      num = document.querySelector("#anniv .num"),
      target = num && num.getBoundingClientRect().width ? num : $("top");
    if (card && target && view === "today") {
      const a = card.getBoundingClientRect(),
        r = target.getBoundingClientRect(),
        b = target === num ? r : { left: r.left, width: r.width * 0.6, top: r.top + 60, height: 60 };
      if (b.width && b.top < innerHeight) {
        sp.style.setProperty("--fx", Math.round(b.left + b.width / 2 - (a.left + a.width / 2)) + "px");
        sp.style.setProperty("--fy", Math.round(b.top + b.height / 2 - (a.top + a.height / 2)) + "px");
      }
    }
    // 首頁不用再等自己的進場動畫（資料到時重畫會讓動畫重來、整頁透明），卡片飛進去時首頁已經在了
    R.classList.remove("boot-in");
    requestAnimationFrame(() => {
      sp.classList.add("out");
      setTimeout(() => (sp.hidden = true), 560);
    });
  };
  tm = setTimeout(fly, 1300);
}
// 開場動畫選「每次打開」：從背景回到網站（回桌面再點開、切換 App 回來）也重播一次。
// 離開時就先把開場畫面蓋上（暫停著），回來直接從頭播，不會先閃一下首頁；
// 離開前 1.2 秒內有點網站裡的東西（選照片、分享、下載、開連結）就不算，回來不播
let lastTapAt = 0;
document.addEventListener("pointerdown", () => (lastTapAt = Date.now()), { passive: true, capture: true });
document.addEventListener("visibilitychange", () => {
  const sp = $("splash");
  if (!sp || !booted || R.classList.contains("boot-in") || lsGet("love-base-splash-mode") !== "always") return;
  if (document.hidden) {
    if (Date.now() - lastTapAt < 1200 || !$("gate").hidden || !$("lightbox").hidden) return;
    sp.classList.remove("out");
    sp.style.removeProperty("--fx");
    sp.style.removeProperty("--fy");
    sp.classList.add("sp-wait");
    sp.classList.remove("st-miss", "st-both", "st-apart", "st-from1", "st-from2");
    sp.querySelector(".sn-h")?.remove();
    splashFaces();
    sp.hidden = false;
    const sub = $("splashSub");
    if (sub && sub.classList.contains("news")) {
      sub.classList.remove("news");
      sub.textContent = sub.dataset.t || "我們的戀愛遊戲基地";
    }
    const num = $("splashNum");
    if (num) {
      num.classList.remove("pop");
      num.textContent = 1;
    }
    return;
  }
  if (sp.hidden || !sp.classList.contains("sp-wait")) return;
  requestAnimationFrame(() => {
    sp.classList.remove("sp-wait");
    splashCount();
    splashFly(sp);
  });
});
// 「在一起第 N 天」從 1 跳到 N，最後彈一下（第一次打開的版本寫在 index.html）
function splashCount() {
  const el = $("splashNum"),
    n = Math.round((today() - LOVE_START) / 864e5) + 1;
  if (!el) return;
  if (n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    el.textContent = Math.max(1, n);
    return;
  }
  const t0 = performance.now() + 250;
  const step = (now) => {
    const k = Math.max(0, Math.min(1, (now - t0) / 850));
    el.textContent = Math.max(1, Math.round(1 + (n - 1) * (1 - Math.pow(1 - k, 3))));
    if (k < 1) requestAnimationFrame(step);
    else el.classList.add("pop");
  };
  requestAnimationFrame(step);
}

/* ===== 伺服器連線（Firebase） ===== */
const ROOM_KEY = "love-base-room";
function getRoom() {
  return lsGet(ROOM_KEY);
}
function showGate(msg) {
  if ($("splash")) $("splash").hidden = true;
  document.documentElement.classList.remove("boot-in");
  $("gate").hidden = false;
  $("gateMsg").textContent = msg || "";
  $("gateCode").value = getRoom();
  $("gateName").value = NAMES.includes(myName()) ? myName() : "";
  syncPick();
  setTimeout(() => ($("gateCode").value ? $("gateName") : $("gateCode")).focus(), 50);
}
function syncPick() {
  const v = $("gateName").value.trim();
  $("namePick")
    .querySelectorAll("button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.n === v));
}
$("namePick")
  .querySelectorAll("button")
  .forEach(
    (b) =>
      (b.onclick = () => {
        $("gateName").value = b.dataset.n;
        syncPick();
      }),
  );
$("gateName").addEventListener("input", syncPick);
$("gateForm").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const code = $("gateCode").value.trim();
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(code)) {
    $("gateMsg").textContent = "暗號要 8～64 個字，只能用英文、數字、- 或 _";
    return;
  }
  const name = $("gateName").value.trim();
  if (!NAMES.includes(name)) {
    $("gateMsg").textContent = "請選「寒冰」或「夏夏」，對方才知道是誰寫的";
    return;
  }
  try {
    localStorage.setItem(ROOM_KEY, code);
    localStorage.setItem(NAME_KEY, name);
  } catch (e) {
    $("gateMsg").textContent = "這個瀏覽器不能記住登入資料，可能是無痕模式，請改用一般視窗";
    return;
  }
  location.reload();
});
$("logout").onclick = () => {
  if (!confirmTap($("logout"), "記得暗號嗎？再按一次登出", "登出", 4000)) return;
  lsDel(ROOM_KEY);
  lsDel(NAME_KEY);
  location.reload();
};

(async () => {
  const configured = FIREBASE_CONFIG.apiKey && !FIREBASE_CONFIG.apiKey.startsWith("請貼上");
  if (!configured || !window.firebase) {
    loadLocal();
    renderAll();
    $("status").textContent = configured ? "連不上伺服器 · 先存在這台裝置" : "尚未設定伺服器 · 只存在這台裝置";
    R.classList.add("ready");
    return;
  }
  const room = getRoom();
  if (!room || !NAMES.includes(myName())) {
    $("status").textContent = room ? "請選你是誰" : "請輸入你們的暗號";
    R.classList.add("ready");
    showGate();
    return;
  }
  $("meLabel").hidden = false;
  $("meLabel").textContent = "你是 " + myName() + " ·";
  firebase.initializeApp(FIREBASE_CONFIG);
  const fs = firebase.firestore();
  if (typeof fs.settings === "function") {
    try {
      fs.settings({ experimentalAutoDetectLongPolling: true });
    } catch (e) {}
  }
  fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  db = fs.collection("rooms").doc(room);
  updateSyncStatus();
  $("logout").hidden = false;
  initSeen();
  let got = { done: false, diary: false },
    cloudSynced = false;
  const finishBoot = () => {
    if (dataReady) return;
    clearTimeout(timer);
    dataReady = true;
    safeRun(presenceStart);
    safeRun(bgLoadPhotos);
    R.classList.add("ready");
    prerenderIdle();
    setTimeout(maybeDayParty, 600);
    updateSyncStatus();
    renderToday();
    recoverUnsavedDiary();
    if (pendingCalTarget) {
      const d = pendingCalTarget;
      pendingCalTarget = "";
      requestAnimationFrame(() => focusCalTarget(d));
    }
  };
  const timer = setTimeout(() => {
    finishBoot();
    $("status").textContent = navigator.onLine ? "暫時連不上，資料可能不是最新" : OFFLINE_TEXT;
  }, 10000);
  const hasCachedData = () => entries.length > 0 || Object.values(store).some((a) => a.length > 0);
  const ready = (src) => {
    // 離線或手機已有快取資料時，收到雙快照就直接顯示畫面，不用被骨架卡住 10 秒
    if (!dataReady && hasSnap.done && hasSnap.diary && (!navigator.onLine || hasCachedData())) finishBoot();
    if (!got.done || !got.diary) return;
    if (!cloudSynced) {
      cloudSynced = true;
      finishBoot();
      setTimeout(origWarm, 3000); // 先叫醒 Google 的程式，之後下載原圖不用等它睡醒
      setTimeout(prefetchRecentPics, 20000); // 最近的照片大圖存進手機，沒網路也看得到
      setTimeout(prefetchPartnerOrigs, 8000);
      purgeExpired();
      syncPhotoBonus();
      syncDiaryMarks();
      syncDrawMarks();
      origFlush(); // 上次沒傳完的原圖繼續傳
      return;
    }
    if (src === "done") {
      syncDrawMarks();
      purgeExpired();
    } else if (src === "diary") {
      syncDiaryMarks();
    }
  };
  const upsertById = (arr, item) => {
    const i = arr.findIndex((x) => x.id === item.id);
    if (i >= 0) arr[i] = item;
    else arr.push(item);
  };
  const removeById = (arr, id) => {
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) arr.splice(i, 1);
  };
  const parseXId = (docId) => {
    if (!docId || !docId.startsWith("x~")) return null;
    const p = docId.indexOf("~", 2);
    if (p < 0) return null;
    const c = docId.slice(2, p),
      id = docId.slice(p + 1);
    return c && id && store[c] ? [c, id] : null;
  };
  const isIncremental = (hadSnap, s, changes) =>
    hadSnap && Array.isArray(changes) && (changes.length < s.docs.length || changes.some((ch) => ch.type !== "added"));
  let hasSnap = { done: false, diary: false },
    doneUnsub = null,
    diaryUnsub = null;
  const subDone = () => {
    if (doneUnsub) doneUnsub();
    hasSnap.done = false;
    doneUnsub = db.collection("done").onSnapshot(
      { includeMetadataChanges: true },
      (s) => {
        syncBroken.done = false;
        // 「在線上」每分鐘存一次，不算在「還有資料在傳」裡（不然上面的狀態會一直閃「正在傳上雲端」）
        pendingSync.done =
          !!s.metadata?.hasPendingWrites &&
          s.docs.some((d) => d.metadata?.hasPendingWrites && !d.id.startsWith("x~presence~"));
        updateSyncStatus();
        const changes = typeof s.docChanges === "function" ? s.docChanges() : null;
        const onlyPres =
          hasSnap.done && changes && changes.length && changes.every((ch) => ch.doc.id.startsWith("x~presence~"));
        if (hasSnap.done && changes && !changes.length) {
          if (!s.metadata?.fromCache && !got.done) {
            got.done = true;
            ready("done");
          }
          return;
        }
        if (isIncremental(hasSnap.done, s, changes)) {
          changes.forEach((ch) => {
            const d = ch.doc;
            if (d.id.startsWith(ARCH_PREFIX)) {
              if (ch.type !== "removed") unpackArch(d.data());
              return;
            }
            const parsed = parseXId(d.id);
            if (!parsed) return;
            const [c, id] = parsed;
            if (ch.type === "removed") {
              // 被打包進每月封存的舊紀錄：原本那筆刪掉了，但資料還在封存裡，不要拿掉
              const kept = archIdx.get(c + "~" + id);
              if (kept) return upsertById(store[c], { ...kept });
              removeById(store[c], id);
              if (trash[c]) removeById(trash[c], id);
              return;
            }
            const item = { id, ...d.data() };
            if (item.trashed) {
              removeById(store[c], id);
              if (trash[c]) upsertById(trash[c], item);
            } else {
              if (trash[c]) removeById(trash[c], id);
              upsertById(store[c], item);
            }
          });
        } else {
          Object.keys(store).forEach((c) => (store[c] = []));
          ["wishes", "capsules", "custom", "dates"].forEach((c) => (trash[c] = []));
          archIdx.clear();
          // 先攤開每月封存，再放一般的紀錄（同一筆兩邊都有時用一般的）
          s.docs.forEach((d) => d.id.startsWith(ARCH_PREFIX) && unpackArch(d.data()));
          s.docs.forEach((d) => {
            const parsed = parseXId(d.id);
            if (!parsed) return;
            const [c, id] = parsed,
              v = d.data();
            if (v.trashed) {
              if (trash[c]) trash[c].push({ id, ...v });
            } else if (archIdx.has(c + "~" + id)) upsertById(store[c], { id, ...v });
            else store[c].push({ id, ...v });
          });
        }
        hasSnap.done = true;
        if (!s.metadata?.fromCache) got.done = true;
        ready("done");
        // 只有「誰在線上」變了：只更新那個小標籤，不用整個畫面重畫（省電）
        if (onlyPres) safeRun(renderPresence);
        else renderAll();
      },
      () => {
        clearTimeout(timer);
        syncBroken.done = true;
        updateSyncStatus();
      },
    );
  };
  const subDiary = () => {
    if (diaryUnsub) diaryUnsub();
    hasSnap.diary = false;
    diaryUnsub = db.collection("diary").onSnapshot(
      { includeMetadataChanges: true },
      (s) => {
        syncBroken.diary = false;
        pendingSync.diary = !!s.metadata?.hasPendingWrites;
        updateSyncStatus();
        // 38：還沒傳上雲端的日記（沒網路時寫的）：卡片上標一朵小雲，傳上去就消失
        const pend = s.docs
          .filter((d) => d.metadata?.hasPendingWrites)
          .map((d) => d.id)
          .join(",");
        if (pend !== diaryPending.join(",")) {
          diaryPending = pend ? pend.split(",") : [];
          if (hasSnap.diary) renderAll();
        }
        const changes = typeof s.docChanges === "function" ? s.docChanges() : null;
        if (hasSnap.diary && changes && !changes.length) {
          if (!s.metadata?.fromCache && !got.diary) {
            got.diary = true;
            ready("diary");
          }
          return;
        }
        if (isIncremental(hasSnap.diary, s, changes)) {
          changes.forEach((ch) => {
            const d = ch.doc;
            if (ch.type === "removed") {
              removeById(entries, d.id);
              removeById(trash.diary, d.id);
              return;
            }
            const item = { id: d.id, ...d.data() };
            if (item.trashed) {
              removeById(entries, d.id);
              upsertById(trash.diary, item);
            } else {
              removeById(trash.diary, d.id);
              upsertById(entries, item);
            }
          });
        } else {
          const all = s.docs.map((d) => ({ id: d.id, ...d.data() }));
          entries = all.filter((e) => !e.trashed);
          trash.diary = all.filter((e) => e.trashed);
        }
        hasSnap.diary = true;
        if (!s.metadata?.fromCache) got.diary = true;
        ready("diary");
        renderAll();
      },
      () => {
        clearTimeout(timer);
        syncBroken.diary = true;
        updateSyncStatus();
      },
    );
  };
  resubscribeBroken = () => {
    if (syncBroken.done) {
      syncBroken.done = false;
      subDone();
    }
    if (syncBroken.diary) {
      syncBroken.diary = false;
      subDiary();
    }
    if (syncBroken.photos) {
      syncBroken.photos = false;
      subPhotos();
      subPhotoTrash();
    }
  };
  subDone();
  subPhotos();
  subPhotoTrash();
  subDiary();
})();
