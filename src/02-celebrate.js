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
  pendingWrites = 0,
  offlineQueued = 0;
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
  if (!navigator.onLine) offlineQueued++;
  updateSyncStatus();
  const tracked = Promise.resolve(p);
  lastCommitP = tracked;
  tracked
    .finally(() => {
      pendingWrites = Math.max(0, pendingWrites - 1);
      if (navigator.onLine && pendingWrites === 0 && offlineQueued > 0) {
        const n = offlineQueued;
        offlineQueued = 0;
        toast(`剛剛暫存的 ${n} 筆都已同步給對方 🔄`, 3800);
      }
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
["love-base-focus", "love-base-focus2"].forEach(lsDel);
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
// 共用個人設定（x~prefs~名字）存檔與失敗自動還原，給穿搭、小角色狀態、晚上提醒、推播分類、自動備份標記共用
async function savePref(patch, { onChange, onRollback, okMsg, requireDb = false, quiet = false } = {}) {
  const me = myName();
  if (!me) return false;
  if (requireDb && !db) {
    if (!quiet) toast("要先連上雲端才能設定");
    return false;
  }
  const old = store.prefs.find((x) => x.id === me),
    before = old ? { ...old, ...(Array.isArray(old.mute) ? { mute: [...old.mute] } : {}) } : null;
  if (old) Object.assign(old, patch);
  else store.prefs.push({ id: me, ...patch });
  if (onChange) onChange();
  try {
    if (db) await commit(xRef("prefs", me).set({ ...patch, by: me, at: nowIso() }, { merge: true }));
    else saveLocal();
    if (okMsg) toast(typeof okMsg === "function" ? okMsg() : okMsg);
    return true;
  } catch (e) {
    store.prefs = store.prefs.filter((x) => x.id !== me);
    if (before) store.prefs.push(before);
    (onRollback || onChange)?.();
    if (!quiet) toast(NOSAVE);
    return false;
  }
}
// 捲到目標元素並重播閃一下（.flash）提示位置
function flashEl(el, block = "center") {
  if (!el) return;
  el.scrollIntoView({ block, behavior: "smooth" });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}
// 共用行內單行編輯表單（願望改字、約會改名稱、留言編輯）
function openInlineEdit({
  cls = "inline-edit",
  max = 120,
  placeholder = "",
  label = "修改內容",
  value = "",
  allowEmpty = false,
  mount,
  onSave,
  onCancel,
}) {
  const f = document.createElement("form");
  f.className = cls;
  f.innerHTML = `<input maxlength="${Number(max) || 120}"${allowEmpty ? "" : " required"} aria-label="${esc(label)}"${placeholder ? ` placeholder="${esc(placeholder)}"` : ""}><button class="btn small" type="submit">存檔</button><button class="btn ghost small" type="button" data-cancel>取消</button>`;
  const inp = f.querySelector("input");
  inp.value = String(value || "");
  mount(f);
  inp.focus();
  inp.setSelectionRange(inp.value.length, inp.value.length);
  f.querySelector("[data-cancel]").onclick = () => onCancel?.(f);
  inp.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") {
      ev.preventDefault();
      onCancel?.(f);
    }
  });
  f.onsubmit = (ev) => {
    ev.preventDefault();
    const text = inp.value.trim();
    if (!text && !allowEmpty) return;
    onSave(text, f, inp);
  };
  return f;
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
