// ===== 用說的寫日記 =====
// 「今天想記下的事」旁邊的麥克風：講的話即時打進輸入框（插在游標的地方，原本打的字不會被蓋掉）；
// 講到停頓時若瀏覽器自己結束收音，會自動接續重聽，直到使用者再按一次停止（連續多次無聲也會自動停）。
(() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition,
    btn = $("dMic"),
    ta = $("dSay");
  if (!btn || !ta || !SR) return;
  btn.hidden = false;
  const VOICE_RETRY_MS = 120,
    VOICE_MAX_SILENT = 3;
  let rec = null,
    wantOn = false,
    retryT = 0,
    silentN = 0,
    before = "",
    after = "",
    said = "",
    lastAt = -1; // 按麥克風時輸入框已經失去焦點：記住離開前游標在哪
  ta.addEventListener("blur", () => (lastAt = ta.selectionStart));
  ta.addEventListener("focus", () => (lastAt = -1));
  const off = () => {
    wantOn = false;
    clearTimeout(retryT);
    rec = null;
    btn.classList.remove("on");
    btn.setAttribute("aria-pressed", "false");
  };
  const startRec = () => {
    if (!wantOn) return;
    let segFinal = "",
      gotWord = false;
    rec = new SR();
    rec.lang = "zh-TW";
    rec.interimResults = true;
    rec.continuous = true;
    rec.onresult = (ev) => {
      let live = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) segFinal += r[0].transcript;
        else live += r[0].transcript;
      }
      if (segFinal || live) {
        gotWord = true;
        silentN = 0;
      }
      ta.value = (before + said + segFinal + live + after).slice(0, ta.maxLength > 0 ? ta.maxLength : 1000);
      ta.dispatchEvent(new Event("input", { bubbles: true })); // 草稿照常自動存
    };
    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        toast("這支手機現在不能用說的（要允許使用麥克風）");
        btn.hidden = true;
        off();
      } else if (e.error === "audio-capture") {
        toast("找不到麥克風，請確認手機權限");
        off();
      } else if (e.error === "no-speech") {
        silentN++;
      } else if (e.error !== "aborted") {
        toast("聽不太清楚，再試一次");
      }
    };
    rec.onend = () => {
      said += segFinal;
      rec = null;
      if (!wantOn) return off();
      if (!gotWord) silentN++;
      if (silentN >= VOICE_MAX_SILENT) return off();
      // Android Chrome 停頓幾秒常會自動斷掉：隔 120ms 重新接續聽，避免同步呼叫 start() 拋出 InvalidStateError
      retryT = setTimeout(startRec, VOICE_RETRY_MS);
    };
    try {
      rec.start();
      btn.classList.add("on");
      btn.setAttribute("aria-pressed", "true");
    } catch (e) {
      off();
    }
  };
  btn.onclick = () => {
    if (wantOn) {
      wantOn = false;
      clearTimeout(retryT);
      if (rec) rec.stop();
      else off();
      return;
    }
    const v = ta.value,
      at = document.activeElement === ta ? ta.selectionStart : lastAt >= 0 && lastAt <= v.length ? lastAt : v.length;
    before = v.slice(0, at);
    after = v.slice(at);
    said = "";
    silentN = 0;
    wantOn = true;
    startRec();
  };
  $("diaryForm")?.addEventListener("submit", () => {
    if (wantOn) {
      wantOn = false;
      clearTimeout(retryT);
      if (rec) rec.stop();
      else off();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && wantOn) {
      wantOn = false;
      clearTimeout(retryT);
      if (rec) rec.stop();
      else off();
    }
  });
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
