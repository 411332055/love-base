// 每天台灣時間準時叫 GitHub 跑「每天提醒」（GitHub 自己的排程常晚到或跳過）：
//   00:00 紀念日、約會、膠囊、抽題（midnight）；09:00 那年的今天（morning）；
//   21:00／22:00／23:00 還沒寫日記的人（eve21／eve22／eve23，每個人在網站設定選自己的時間）
// GitHub 金鑰放在「專案設定 → 指令碼屬性」的 GH_TOKEN，不寫在程式碼裡。
// 第一次（或更新這份程式之後）：選 setup 按「執行」並同意權限，之後每天會自己排下一次。
var REPO = "411332055/love-base";
// [要執行的函式, 時段, 台灣時間]
var SLOTS = [
  ["kickRemind", "midnight", "00:00:20"],
  ["kickMorning", "morning", "09:00:00"],
  ["kickEve21", "eve21", "21:00:00"],
  ["kickEve22", "eve22", "22:00:00"],
  ["kickEve23", "eve23", "23:00:00"]
];

function kick(slot) {
  var tok = PropertiesService.getScriptProperties().getProperty("GH_TOKEN");
  if (!tok) {
    console.log("還沒設定 GH_TOKEN");
    return;
  }
  var res = UrlFetchApp.fetch(
    "https://api.github.com/repos/" + REPO + "/actions/workflows/remind.yml/dispatches",
    {
      method: "post",
      contentType: "application/json",
      headers: { Authorization: "Bearer " + tok, Accept: "application/vnd.github+json" },
      payload: JSON.stringify({ ref: "main", inputs: { slot: slot } }),
      muteHttpExceptions: true
    }
  );
  // 204 代表 GitHub 收到了
  console.log(slot + "：GitHub 回應 " + res.getResponseCode());
}
function run(fn) {
  var s = SLOTS.filter(function (x) { return x[0] === fn; })[0];
  try {
    kick(s[1]);
  } finally {
    scheduleNext(s);
  }
}
function kickRemind() { run("kickRemind"); }
function kickMorning() { run("kickMorning"); }
function kickEve21() { run("kickEve21"); }
function kickEve22() { run("kickEve22"); }
function kickEve23() { run("kickEve23"); }

// 排好這個時段的下一次（每個時段只留一個，避免重複）
function scheduleNext(s) {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === s[0]) ScriptApp.deleteTrigger(t);
  });
  var now = new Date();
  var day = Utilities.formatDate(now, "Asia/Taipei", "yyyy-MM-dd");
  var next = new Date(day + "T" + s[2] + "+08:00");
  while (next.getTime() <= now.getTime()) next = new Date(next.getTime() + 86400000);
  ScriptApp.newTrigger(s[0]).timeBased().at(next).create();
  console.log(s[1] + " 下一次：" + Utilities.formatDate(next, "Asia/Taipei", "yyyy-MM-dd HH:mm:ss"));
}

// 保險：每天白天檢查一次，萬一哪個時段的下一次沒排好就補排
function ensureNext() {
  var have = ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); });
  SLOTS.forEach(function (s) {
    if (have.indexOf(s[0]) < 0) scheduleNext(s);
  });
}

// 第一次（或更新程式後）手動執行這個
function setup() {
  // 清掉舊的觸發器（包含以前 21:30 的 kickEvening），再重新排
  var keep = SLOTS.map(function (s) { return s[0]; });
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var f = t.getHandlerFunction();
    if (f === "ensureNext" || keep.indexOf(f) < 0) ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("ensureNext").timeBased().everyDays(1).atHour(12).inTimezone("Asia/Taipei").create();
  SLOTS.forEach(scheduleNext);
}
