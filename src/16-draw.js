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
// 抽題等對方回答（或對方答好了換你）時的小角色小劇場
function drawWaitHtml(mine) {
  const me = myName(),
    other = NAMES.find((n) => n !== me) || "對方",
    left = mine ? [me, "happy", "答好了！"] : [other, "excited", "我答好了！"],
    right = mine ? [other, "normal", "思考中…"] : [me, "normal", "換我囉"],
    cap = mine ? `等 ${esc(other)} 回答就會一起揭曉` : `${esc(other)} 在等你回答，送出就會揭曉`,
    poke =
      mine && db
        ? `<button type="button" class="btn ghost small dw-poke" data-drawpoke>${ico("bell")}戳一下 ${esc(other)} 來答題</button>`
        : "";
  return (
    `<div class="draw-wait"><span class="dw-stage">` +
    `<span class="dw-pal"><span class="dw-bub">${left[2]}</span>${face(left[0], { mood: left[1] })}</span>` + // esc-ok: face() 只畫兩個人的小角色
    `<span class="dw-dots" aria-hidden="true"><i></i><i></i><i></i></span>` +
    `<span class="dw-pal"><span class="dw-bub">${right[2]}</span>${face(right[0], { mood: right[1] })}</span>` + // esc-ok: face() 只畫兩個人的小角色
    `</span><span class="dw-cap">${cap}</span>${poke}</div>`
  );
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
  const showWait = !over && !!db && (!!mine || ans.length > 0);
  $("reveal").hidden = !(shownAns.length || showWait);
  if (shownAns.length || showWait) {
    $("reveal").innerHTML =
      shownAns
        .map(
          (a) =>
            `<div class="rev-row${a.by === NAMES[0] ? " rev-ice" : a.by === NAMES[1] ? " rev-leaf" : ""}"><span><b>${esc(nameOf(a.by))}</b><span>${esc(a.text)}${over ? ansReacts(a) : ""}</span></span>` +
            `${a.by === myName() && !over ? `<button type="button" class="btn ghost small ans-edit" id="ansEditBtn">${ansEditing ? ico("x") + "取消修改" : ico("pencil") + "修改答案"}</button>` : ""}</div>`,
        )
        .join("") + (showWait ? drawWaitHtml(!!mine) : "");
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
// 抽題等對方回答時「戳一下」：發一則手機提醒請對方來揭曉（同一題 5 分鐘內不重複發）
let lastDrawPoke = { id: "", at: 0 };
document.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-drawpoke]");
  if (!b) return;
  const r = shownRound(),
    other = NAMES.find((n) => n !== myName()) || "對方";
  if (!r || !db) return;
  if (lastDrawPoke.id === r.id && Date.now() - lastDrawPoke.at < 5 * 60 * 1000) {
    toast("剛剛才戳過對方囉，等等再試");
    return;
  }
  lastDrawPoke = { id: r.id, at: Date.now() };
  notifyPartner("🎲 換你答題囉", `${myName()}已經答完今天的題目了，等你來揭曉！`, "#draw", "draw-poke-" + r.id);
  popFloat(b, "💌");
  haptic(14);
  b.disabled = true;
  b.innerHTML = `${ico("check")}已輕輕戳了 ${esc(other)}`;
  toast(`已提醒 ${other} 來答題囉 💌`);
});
