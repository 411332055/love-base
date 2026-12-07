/* ===== 今天日記、回應表情、提醒條與禮物點子 ===== */
// 今天的日記放在最前面；自己今天寫過就先收起表單，有草稿或正在編輯時一定打開
let diaryFormOpen = false;
function renderDiaryToday() {
  // 正在原地修改某則留言時先不要整區重畫，免得打到一半或正要按存檔時輸入框被洗掉
  if ($("diaryToday")?.querySelector(".reply-edit-form")) return;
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
// 6：自己的回應往左滑出刪除鈕（跟其他清單一樣）；電腦用滑鼠時旁邊才有小 ✕；點字或鉛筆可修改、刪除 5 秒內可復原
function replyHtml(r, me) {
  const body = `<b>${esc(r.by)}</b> ${escLink(r.text)}${r.edited ? '<small class="reply-ed">（已編輯）</small>' : ""}`;
  if (r.by !== me) return `<div class="reply">${body}</div>`;
  return (
    `<div class="swipe reply-sw"><button class="swipe-del" type="button" data-replyswipe="${esc(r.id)}" tabindex="-1">${ico("trash")}刪除</button>` +
    `<div class="reply me" data-rid="${esc(r.id)}"><span class="reply-t" data-replyedit="${esc(r.id)}" role="button" tabindex="0" title="點一下修改這則回應">${body}</span>` +
    `<button type="button" class="reply-edit" data-replyedit="${esc(r.id)}" aria-label="編輯這則回應">${ico("pencil")}</button>` +
    `<button type="button" class="reply-del" data-replydel="${esc(r.id)}" aria-label="刪除這則回應">${ico("x")}</button></div></div>`
  );
}
// 編輯單則留言後只刷新留言看得到的區塊，不必整個網站重算
function refreshReplyViews() {
  _entryMeta = null;
  if ($("lbTalk")) $("lbTalk")._html = "";
  if (view === "quests") renderDiaryToday();
  if (view === "calendar") {
    renderCalendar();
    if ($("diaryMore")?.open) renderEntries();
  }
  if (!$("lightbox").hidden && lbId) renderLbTalk();
}
function openReplyEdit(row, r) {
  if (!row || !r || row.querySelector(".reply-edit-form")) return;
  openInlineEdit({
    cls: "reply-edit-form",
    max: 200,
    label: "修改回應",
    value: r.text,
    mount: (f) => {
      row.innerHTML = "";
      row.append(f);
    },
    onCancel: (f) => {
      f.remove();
      refreshReplyViews();
    },
    onSave: async (text, f) => {
      f.remove();
      if (text === r.text) return refreshReplyViews();
      const prev = r.text,
        prevEd = r.edited;
      r.text = text;
      r.edited = nowIso();
      refreshReplyViews();
      try {
        db ? await commit(xRef("replies", r.id).update({ text, edited: r.edited })) : saveLocal();
        toast("回應改好了 ✏️");
      } catch (e) {
        r.text = prev;
        if (prevEd) r.edited = prevEd;
        else delete r.edited;
        refreshReplyViews();
        toast(NOSAVE);
      }
    },
  });
}
async function restoreReply(item) {
  if (!item || store.replies.some((r) => r.id === item.id)) return;
  const { id, ...doc } = item;
  store.replies.push(item);
  renderAll();
  try {
    db ? await commit(xRef("replies", id).set(doc)) : saveLocal();
    toast("回應復原了 ♻️");
  } catch (e) {
    store.replies = store.replies.filter((r) => r.id !== id);
    renderAll();
    toast(NOSAVE);
  }
}
async function dropReply(id) {
  const item = store.replies.find((r) => r.id === id);
  if (!item) return;
  store.replies = store.replies.filter((r) => r.id !== id);
  renderAll();
  try {
    db ? await commit(xRef("replies", id).delete()) : saveLocal();
    if (item.kind === "text") toast("已刪除回應", 5000, { label: "復原", fn: () => restoreReply(item) });
  } catch (e) {
    if (!store.replies.some((r) => r.id === id)) store.replies.push(item);
    renderAll();
    toast("刪除失敗");
  }
}
function closeAllMoreMenus(except) {
  document.querySelectorAll(".dc-menu:not([hidden])").forEach((m) => {
    if (m === except) return;
    m.hidden = true;
    const btn = m.closest(".entry,.date-card")?.querySelector("[data-emore],[data-more]");
    if (btn) btn.setAttribute("aria-expanded", "false");
  });
  if (!except || !except.classList.contains("entry-menu")) entryMenuOpen = "";
}
document.addEventListener("click", (ev) => {
  if (!ev.target.closest(".dc-menu, [data-emore], [data-more]") && document.querySelector(".dc-menu:not([hidden])")) {
    closeAllMoreMenus();
  }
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
    const ent = em.closest(".entry"),
      m = ent?.querySelector(".entry-menu"),
      eid = ent?.dataset.eid || "";
    if (m) {
      const open = m.hidden;
      if (open) closeAllMoreMenus(m);
      m.hidden = !open;
      em.setAttribute("aria-expanded", String(open));
      entryMenuOpen = open ? eid : entryMenuOpen === eid ? "" : entryMenuOpen;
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
      const target = ans ? "#draw" : ph ? "#photo:" + ph.id : eDate ? "#entry:" + entry : "#quests";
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
  const ed = ev.target.closest("[data-replyedit]");
  if (ed && !ev.target.closest("a")) {
    const r = store.replies.find((x) => x.id === ed.dataset.replyedit);
    if (r && r.by === myName()) openReplyEdit(ed.closest(".reply"), r);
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
      target = eid ? "#entry:" + eid : "#quests";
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
    renderCountdown();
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
  showLastBackup();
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
function giftRowHtml(g) {
  const raw = String(g.text || ""),
    m = raw.match(/https?:\/\/\S+/i),
    url = m ? m[0].replace(/[),。，、；：]+$/, "") : "",
    title = url ? raw.replace(m[0], "").trim() || "禮物連結" : raw,
    meta =
      (g.budget ? `<span class="gift-budget">NT$ ${esc(g.budget)}</span>` : "") +
      (url
        ? `<a class="btn ghost small gift-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${ico("link")}開啟連結</a>`
        : "");
  return (
    `<div class="swipe"><button class="swipe-del" type="button" data-giftdel="${esc(g.id)}" tabindex="-1">${ico("trash")}刪除</button>` +
    `<div class="swipe-card gift-item${g.done ? " done" : ""}"><button type="button" class="gift-chk" data-gifttick="${esc(g.id)}" aria-pressed="${!!g.done}" aria-label="${g.done ? "改回還沒送" : "標成送過了"}">${ico("check")}</button>` +
    `<span class="gift-body">${esc(title)}${meta ? `<span class="gift-meta">${meta}</span>` : ""}</span><small>${esc(shortDate(dayOf(g.at)))}</small>` +
    `<div class="gift-acts"><button type="button" class="gift-edit" data-giftedit="${esc(g.id)}" aria-label="修改">${ico("pencil")}</button>` +
    `<button type="button" class="wish-del" data-giftdel="${esc(g.id)}" aria-label="刪除">${ico("trash")}</button></div></div></div>`
  );
}
function openGiftEdit(row, g) {
  const box = $("giftList");
  if (!row || !box) return;
  closeSwipe();
  box.querySelectorAll(".gift-edit-form").forEach((x) => x.remove());
  const f = document.createElement("form");
  f.className = "gift-edit-form";
  f.autocomplete = "off";
  f.innerHTML =
    `<input name="text" maxlength="240" required placeholder="禮物或連結" aria-label="修改禮物點子">` +
    `<input name="budget" maxlength="16" inputmode="numeric" placeholder="預算（選填）" aria-label="修改預算">` +
    `<div class="ge-acts"><button class="btn small" type="submit">存檔</button><button class="btn ghost small" type="button" data-cancel>取消</button></div>`;
  const tIn = f.querySelector("[name=text]"),
    bIn = f.querySelector("[name=budget]");
  tIn.value = g.text || "";
  bIn.value = g.budget || "";
  row.append(f);
  tIn.focus();
  tIn.setSelectionRange(tIn.value.length, tIn.value.length);
  const cancel = () => {
    f.remove();
    box._html = "";
    renderGifts();
  };
  f.querySelector("[data-cancel]").onclick = cancel;
  f.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      ev.preventDefault();
      cancel();
    }
  });
  f.onsubmit = async (ev) => {
    ev.preventDefault();
    const text = tIn.value.trim(),
      budget = bIn.value.trim();
    if (!text) return;
    f.remove();
    box._html = "";
    if (text === (g.text || "") && budget === (g.budget || "")) {
      renderGifts();
      return;
    }
    haptic(12);
    try {
      await updDoc("gifts", g.id, { text, budget });
      toast("禮物點子改好了");
    } catch (e) {
      toast(NOSAVE);
    }
  };
}
function renderGifts() {
  const box = $("giftList");
  if (!box || box.querySelector(".gift-edit-form")) return;
  const list = myGifts(),
    open = list.filter((g) => !g.done).length;
  $("giftN").textContent = list.length ? `${open} 個` : "";
  const html = list.length ? list.map(giftRowHtml).join("") : '<div class="empty">還沒有記下任何點子。</div>';
  if (box._html === html) return;
  box._html = html;
  box.innerHTML = html;
  box.querySelectorAll("[data-gifttick]").forEach((b) => {
    b.onclick = () => {
      const g = store.gifts.find((x) => x.id === b.dataset.gifttick);
      if (g) updDoc("gifts", g.id, { done: !g.done });
    };
  });
  box.querySelectorAll("[data-giftedit]").forEach((b) => {
    b.onclick = () => {
      const g = store.gifts.find((x) => x.id === b.dataset.giftedit);
      if (g) openGiftEdit(b.closest(".swipe"), g);
    };
  });
  box.querySelectorAll("[data-giftdel]").forEach((b) => (b.onclick = () => giftDel(b.dataset.giftdel)));
  bindSwipeRows(box);
  if (giftJustIn) {
    giftJustIn = false;
    const first = box.querySelector(".gift-item");
    if (first) first.classList.add("just-in");
  }
}
let giftJustIn = false;
$("giftForm").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const t = $("giftText").value.trim(),
    bEl = $("giftBudget"),
    budget = bEl ? bEl.value.trim() : "";
  if (!t) return;
  if (!db) return toast("要先連上雲端才能記");
  $("giftText").value = "";
  if (bEl) bEl.value = "";
  giftJustIn = true;
  try {
    const doc = { text: t, by: myName(), at: nowIso() };
    if (budget) doc.budget = budget;
    await addDoc("gifts", doc);
    const btn = $("giftForm").querySelector('[type="submit"]');
    if (btn) popFloat(btn, "🎁");
    toast("記下來了，只有你看得到 🎁");
  } catch (e) {
    giftJustIn = false;
    $("giftText").value = t;
    if (bEl) bEl.value = budget;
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
