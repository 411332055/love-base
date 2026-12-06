/* ===== 日記卡片、列表與表單 ===== */
let justIn = null; // 剛寫好的日記 { id, popped }：畫出來時彈一下
let diaryPending = [];
let entryMenuOpen = "";
function diaryCard(e, where, n) {
  const me = myName(),
    totalLen = [e.mood, e.food, e.funny, e.say, e.s1, e.s2].map((v) => String(v || "")).join("").length,
    sayLines = String(e.say || "").split("\n").length,
    isLong = where === "list" && (totalLen >= 160 || sayLines >= 4),
    cls =
      (e.by ? (e.by === me ? "me" : "them") : "") +
      (e.by === NAMES[0] ? " by-ice" : e.by === NAMES[1] ? " by-leaf" : "") +
      (isLong ? " is-long" : "") +
      (justIn && !justIn.popped && justIn.id === e.id && where === "today" ? " just-in" : ""),
    star = e.happy ? `${ico("star")}${esc(e.happy)}/10` : "";
  // 編輯、刪除收在右上角的「⋯」裡（跟約會卡一樣），按了才在標題下面展開；記在 entryMenuOpen 避免同步重畫時自己收起來
  const faved = isFav("d", e.id),
    menuOpen = entryMenuOpen === e.id,
    favBtn = `<button type="button" class="fav-btn${faved ? " on" : ""}" data-fav="d" data-favid="${esc(e.id)}" aria-pressed="${faved}" aria-label="${faved ? "取消珍藏這篇日記" : "珍藏這篇日記"}">${ico("bookmark")}</button>`,
    more = `<button type="button" class="dc-more" data-emore aria-label="更多" aria-expanded="${menuOpen}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M19 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/></svg></button>`,
    menu =
      `<div class="dc-menu entry-menu"${menuOpen ? "" : " hidden"}>${!e.by || e.by === me ? `<button class="btn ghost edit" type="button" data-id="${esc(e.id)}">${ico("pencil")}編輯</button>` : ""}` +
      `<button class="btn ghost del" type="button" data-id="${esc(e.id)}">刪除</button></div>`;
  const head = n
    ? `<header><b>我們的第 ${n} 篇日記</b><span class="eh-r">${esc(shortDate(e.date))}${star ? " · " + star : ""}${favBtn}${more}</span></header><div>${byChip(e.by)}</div>`
    : `<header><div>${byChip(e.by)}</div><span class="eh-r">${star}${favBtn}${more}</span></header>`;
  const cloud =
    e.by === me && diaryPending.includes(e.id)
      ? `<div class="dc-pending">${ico("cloud")}還沒上傳，有網路就會自動傳上去（${esc(nameOf(NAMES.find((x) => x !== me) || "對方"))}還看不到）</div>`
      : "";
  const expandBtn = isLong
    ? `<button type="button" class="entry-more-btn" data-expand aria-expanded="false">展開全文</button>`
    : "";
  return `<article class="entry ${cls}" data-eid="${esc(e.id)}">${head}${cloud}${menu}<dl>${diaryDl(e)}</dl>${diaryQuote(e)}${expandBtn}${entryExtras(e, where)}</article>`;
}

let monthOpen = {}; // 月份 -> 使用者手動開合的狀態
const SEARCH_PAGE = 15;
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
    box.innerHTML = `<div class="empty">${q ? `找不到「${esc(q)}」的日記。` : who === "fav" ? "還沒有珍藏的日記，點日記右上角的書籤就能珍藏。" : who === "me" ? "你還沒寫過日記。" : "對方還沒寫過日記。"}</div>`;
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
  if (q) {
    box.querySelectorAll(".entry.is-long").forEach((el) => el.classList.add("expanded"));
    markHits(box, q, ".entry dd, .entry blockquote, .entry .reply-t, .entry .ph-cap");
  }
  bindEntryActs(box, "list");
}
// 長篇日記點「展開全文」／「收起」
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-expand]");
  if (!b) return;
  const ent = b.closest(".entry");
  if (!ent) return;
  const open = !ent.classList.contains("expanded");
  ent.classList.toggle("expanded", open);
  b.setAttribute("aria-expanded", String(open));
  b.textContent = open ? "收起" : "展開全文";
  haptic(8);
});
// 點日記卡片裡的心情標籤：直接切到全部日記並篩出所有寫過這個心情的日子
document.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-moodq]");
  if (!btn) return;
  const q = btn.dataset.moodq;
  if (!q) return;
  haptic(10);
  if (view !== "calendar") openFor("calendar", true);
  $("diaryMore").open = true;
  $("dSearch").value = q;
  $("dSearch").dispatchEvent(new Event("input", { bubbles: true }));
  $("dSearch").scrollIntoView({ behavior: "smooth", block: "center" });
});
async function delEntry(id) {
  if (entryMenuOpen === id) entryMenuOpen = "";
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
// 「多寫一點」（日期、吃了什麼）平常收起來；編輯舊日記、日期不是今天或昨天、或已經填了吃了什麼時自動展開
function syncDiaryMore() {
  const dt = $("dDate").value;
  $("dMore").open = !!($("dFood").value.trim() || (dt && dt !== key(today()) && dt !== key(addDays(today(), -1))));
}
// 「補寫昨天」快捷鈕：不用展開「多寫一點」，一按在今天／昨天之間切換（編輯舊日記時藏起來）
function syncYestBtn() {
  const b = $("dYestBtn");
  if (!b) return;
  b.hidden = !!editId;
  if (b.hidden) return;
  const yk = key(addDays(today(), -1)),
    on = $("dDate").value === yk;
  b.setAttribute("aria-pressed", String(on));
  b.textContent = on ? "改回今天" : "補寫昨天";
}
$("dYestBtn")?.addEventListener("click", () => {
  const tk = key(today()),
    y = addDays(today(), -1),
    yk = key(y),
    toYest = $("dDate").value !== yk;
  $("dDate").value = toYest ? yk : tk;
  syncYestBtn();
  syncDiaryMore();
  saveDraft();
  haptic(10);
  toast(toYest ? `已切到昨天（${y.getMonth() + 1}/${y.getDate()}）補寫` : "已切回今天", 2200);
});
$("dDate").addEventListener("change", syncYestBtn);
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
  syncYestBtn();
}
function startEdit(id) {
  if (entryMenuOpen === id) entryMenuOpen = "";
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
  syncYestBtn();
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
  syncYestBtn();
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
