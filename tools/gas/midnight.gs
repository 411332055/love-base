// 每天台灣時間 00:00 準時叫 GitHub 跑「每天 00:00 提醒」（GitHub 自己的排程常晚到或跳過）。
// GitHub 金鑰放在「專案設定 → 指令碼屬性」的 GH_TOKEN，不寫在程式碼裡。
// 第一次：選 setup 按「執行」並同意權限，之後每天會自己排下一次。
var REPO = "411332055/love-base";

function kickRemind() {
  try {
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
        payload: JSON.stringify({ ref: "main" }),
        muteHttpExceptions: true
      }
    );
    // 204 代表 GitHub 收到了
    console.log("GitHub 回應 " + res.getResponseCode());
  } finally {
    scheduleNext();
  }
}

// 排好下一個台灣時間 00:00:20（只留一個，避免重複）
function scheduleNext() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "kickRemind") ScriptApp.deleteTrigger(t);
  });
  var now = new Date();
  var day = Utilities.formatDate(now, "Asia/Taipei", "yyyy-MM-dd");
  var next = new Date(day + "T00:00:20+08:00");
  while (next.getTime() <= now.getTime()) next = new Date(next.getTime() + 86400000);
  ScriptApp.newTrigger("kickRemind").timeBased().at(next).create();
  console.log("下一次：" + Utilities.formatDate(next, "Asia/Taipei", "yyyy-MM-dd HH:mm:ss"));
}

// 保險：每天白天檢查一次，萬一下一次沒排好就補排
function ensureNext() {
  var has = ScriptApp.getProjectTriggers().some(function (t) {
    return t.getHandlerFunction() === "kickRemind";
  });
  if (!has) scheduleNext();
}

// 第一次手動執行這個
function setup() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "ensureNext") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("ensureNext").timeBased().everyDays(1).atHour(12).inTimezone("Asia/Taipei").create();
  scheduleNext();
}
