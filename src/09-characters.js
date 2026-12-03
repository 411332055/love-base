// ===== 兩個人的小角色（開場、今天頁那排用；其他地方的小頭像太小，還是用 avatar()） =====
// face(名字, { mood, deco })：mood＝normal 平常／happy 今天完成了（眼睛彎彎）／sleepy 還沒完成（打瞌睡）／love 在想你（愛心眼）
// deco＝xmas 聖誕帽＋圍巾（12 月）／bday 派對帽（壽星）／heart 捧著愛心（情人節等）／party 派對眼鏡（跨年、元旦）
const AV_PINK = "#ff5c93";
const avPath = (d, st = "") => `<path d="${d}"${st ? ` style="${st}"` : ""}/>`;

// 小角色的節日裝扮（12 月聖誕帽圍巾、壽星派對帽、情人節愛心、跨年派對眼鏡）
function faceDecoSvg(ice, deco, E, hatL, hatR, yb, wHead, wFace, wNeck) {
  let behind = "",
    front = "";
  if (deco === "xmas" && !wHead) {
    behind += avPath(
      `M${hatL + 0.8} ${yb - 1}c.4 -4.4 3 -7 6.3 -7c2.6 0 4.6 1.8 5.6 5l-.8 2z`,
      "fill:#ff4d5e;stroke:#d92f45;stroke-width:.8",
    );
    front +=
      `<rect x="${hatL}" y="${yb - 1.6}" width="${hatR - hatL}" height="2.7" rx="1.35" style="fill:#fff;stroke:#e9d6dc;stroke-width:.6"/>` +
      `<circle cx="${hatR + 0.6}" cy="${yb - 3.6}" r="1.5" style="fill:#fff;stroke:#e9d6dc;stroke-width:.6"/>`;
  }
  if (deco === "xmas" && !wNeck) {
    front += ice
      ? avPath(
          "M4.2 16.6h15.6v2.4a.9 .9 0 0 1 -.9 .9h-13.8a.9 .9 0 0 1 -.9 -.9z",
          "fill:#ff4d5e;stroke:#d92f45;stroke-width:.7",
        ) + avPath("M15 19.6l.8 3.4l2.2 -.4l-.9 -3", "fill:#ff4d5e;stroke:#d92f45;stroke-width:.7")
      : avPath("M7.6 19.7h8.8a1 1 0 0 1 0 2h-8.8a1 1 0 0 1 0 -2z", "fill:#ff4d5e;stroke:#d92f45;stroke-width:.7") +
        avPath("M13.8 21.5l.6 2.6l1.9 -.3l-.7 -2.4", "fill:#ff4d5e;stroke:#d92f45;stroke-width:.7");
  }
  if (deco === "bday" && !wHead) {
    const cx = (hatL + hatR) / 2;
    behind += avPath(
      `M${cx - 3.4} ${yb}L${cx} ${yb - 7.5}L${cx + 3.4} ${yb}z`,
      "fill:#ffb300;stroke:#e08a00;stroke-width:.7",
    );
    front +=
      avPath(`M${cx - 2.2} ${yb - 2.6}l4.4 -1.4M${cx - 1.2} ${yb - 5}l2.4 -.8`, "stroke:#ff4d8b;stroke-width:1") +
      `<circle cx="${cx}" cy="${yb - 7.9}" r="1.2" style="fill:#ff4d8b;stroke:none"/>`;
  } else if (deco === "heart") {
    front += avPath(
      `M21.2 22.4l-2.6 -2.6a1.6 1.6 0 0 1 2.6 -2a1.6 1.6 0 0 1 2.6 2z`,
      `fill:${AV_PINK};stroke:#e8467f;stroke-width:.7`,
    );
  } else if (deco === "party" && !wFace) {
    const [lx, y, rx] = E;
    front +=
      `<circle cx="${lx}" cy="${y}" r="2.2" style="stroke:#ffb300;stroke-width:1.1"/><circle cx="${rx}" cy="${y}" r="2.2" style="stroke:#ffb300;stroke-width:1.1"/>` +
      avPath(`M${lx + 2.2} ${y}h${rx - lx - 4.4}`, "stroke:#ffb300;stroke-width:1.1");
  }
  return [behind, front];
}

// 換裝間自己選的配件：先畫帽子，再畫眼鏡、圍巾，最後畫髮飾（髮飾才不會被帽子蓋住）
function faceWearSvg(ice, has, hatOn, E) {
  let behind = "",
    acc = "";
  // 夏夏的頭是圓的、頭頂有小芽：帽子要讓小芽從中間長出來，髮飾放在頭的側邊避開葉子
  if (has("crown")) {
    if (ice)
      behind += avPath(
        "M8.4 5l.5 -3.4l1.9 1.7l1.2 -2.6l1.2 2.6l1.9 -1.7l.5 3.4z",
        "fill:#ffd36e;stroke:#e0a000;stroke-width:.7",
      );
    else
      acc += avPath(
        "M8.9 9.5l.4 -3l1.6 1.4l1.1 -2.2l1.1 2.2l1.6 -1.4l.4 3q-3.1 .9 -6.2 0z",
        "fill:#ffd36e;stroke:#e0a000;stroke-width:.7",
      );
  }
  if (has("beanie")) {
    if (ice) {
      behind += avPath("M5 5.1q0 -6.4 7 -6.4q7 0 7 6.4z", "fill:#ff8a65;stroke:#e0603f;stroke-width:.8");
      acc +=
        `<rect x="4.7" y="3.4" width="14.6" height="2.8" rx="1.4" style="fill:#fff0e0;stroke:#e0b090;stroke-width:.6"/>` +
        avPath("M9.5 .9v1.6M12 .1v1.8M14.5 .9v1.6", "stroke:#ffd0b8;stroke-width:.8") +
        `<circle cx="12" cy="-1.7" r="1.5" style="fill:#fff0e0;stroke:#e0b090;stroke-width:.6"/>`;
    } else {
      // 夏夏：毛帽包住頭頂，沒有毛球（小芽就是毛球的位置）
      behind += avPath("M6.7 11.2q0 -6 5.3 -6q5.3 0 5.3 6z", "fill:#ff8a65;stroke:#e0603f;stroke-width:.8");
      acc +=
        `<rect x="6.3" y="9.6" width="11.4" height="2.5" rx="1.25" style="fill:#fff0e0;stroke:#e0b090;stroke-width:.6"/>` +
        avPath("M9.3 7.6v1.4M14.7 7.6v1.4", "stroke:#ffd0b8;stroke-width:.8");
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
      avPath(
        `M${lx + r} ${y - 0.2}q${(rx - lx - 2 * r) / 2} -.5 ${rx - lx - 2 * r} 0`,
        "stroke:#6b4a3a;stroke-width:.95",
      );
  }
  if (has("sunglasses")) {
    const [lx, y, rx] = E,
      w = ice ? 4.6 : 4.1;
    acc +=
      `<rect x="${lx - w / 2}" y="${y - 1.5}" width="${w}" height="3.1" rx="1.4" style="fill:#3a2a33;stroke:#24161e;stroke-width:.6"/>` +
      `<rect x="${rx - w / 2}" y="${y - 1.5}" width="${w}" height="3.1" rx="1.4" style="fill:#3a2a33;stroke:#24161e;stroke-width:.6"/>` +
      avPath(`M${lx + w / 2} ${y - 0.6}h${rx - lx - w}`, "stroke:#24161e;stroke-width:.8") +
      avPath(`M${lx - 1.2} ${y - 0.6}l.9 -.5M${rx - 1.2} ${y - 0.6}l.9 -.5`, "stroke:#fff;stroke-width:.5;opacity:.8");
  }
  if (has("scarf")) {
    const st = "fill:#7cc8f5;stroke:#3a9fd8;stroke-width:.7";
    acc += ice
      ? avPath("M4.2 16.6h15.6v2.4a.9 .9 0 0 1 -.9 .9h-13.8a.9 .9 0 0 1 -.9 -.9z", st) +
        avPath("M15 19.6l.8 3.4l2.2 -.4l-.9 -3", st)
      : // 夏夏：圍巾繞著下巴彎一圈，尾巴垂在右邊
        avPath("M8 18.6q4 3 8 0l.6 1.6q-4.6 3.3 -9.2 0z", st) + avPath("M14.4 20.6l.5 2.9l1.9 -.4l-.7 -2.8", st);
  }
  // 髮飾：沒戴帽子時在頭頂側邊；戴了帽子就移到臉的側邊，不會被帽子蓋住
  const clipAt = ice ? (hatOn ? [19.3, 8.3] : [16.6, 4.7]) : hatOn ? [17.4, 12.4] : [16.9, 10.6];
  if (has("bow")) {
    const [bx, by] = clipAt;
    acc +=
      avPath(`M${bx} ${by}l-2.3 -1.5v3zM${bx} ${by}l2.3 -1.5v3z`, "fill:#ff6fa3;stroke:#e8467f;stroke-width:.7") +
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
  return [behind, acc];
}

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
    // 自己選的配件優先：同一個位置（頭、臉、脖子）有配件，節日裝扮就讓開
    wHead = wl.some((w) => WEAR_SLOT[w] === "hat" || WEAR_SLOT[w] === "clip"),
    wFace = wl.some((w) => WEAR_SLOT[w] === "eye"),
    wNeck = has("scarf"),
    E = ice ? [9.6, 12.05, 14.4] : [9.8, 14.25, 14.2], // 左眼 x、眼睛 y、右眼 x
    M = ice ? [12, 15.3] : [12, 17.1],
    C = ice ? [8, 14.3, 16] : [8.3, 16.3, 15.7],
    top = ice ? 4.5 : 8.6;
  const eye = (x) => {
    const y = E[1];
    if (mood === "happy" || mood === "excited") return avPath(`M${x - 1} ${y + 0.45}l1 -1l1 1`);
    if (mood === "tired") return avPath(`M${x - 1} ${y + 0.1}h2`);
    if (mood === "grumpy")
      return (
        avPath(`M${x} ${y - 0.3}v.9`) +
        avPath(x < 12 ? `M${x - 1.2} ${y - 1.9}l2.2 .8` : `M${x + 1.2} ${y - 1.9}l-2.2 .8`)
      );
    if (mood === "sleepy") return avPath(`M${x - 1} ${y - 0.1}q1 .9 2 0`);
    if (mood === "love")
      return avPath(
        `M${x} ${y + 1.2}l-1.3 -1.3a.78 .78 0 0 1 1.3 -1a.78 .78 0 0 1 1.3 1z`,
        `fill:${AV_PINK};stroke:${AV_PINK};stroke-width:.7`,
      );
    return avPath(`M${x} ${y - 0.65}v1.3`);
  };
  const [mx, my] = M,
    mouth =
      mood === "excited"
        ? avPath(`M${mx - 1.8} ${my - 0.6}h3.6a1.8 1.8 0 0 1 -3.6 0z`, "fill:#ff8fb4")
        : mood === "tired" || mood === "grumpy"
          ? avPath(`M${mx - 1.1} ${my + 0.2}h2.2`)
          : mood === "sad"
            ? avPath(`M${mx - 1.6} ${my + 0.7}c.9 -.9 2.3 -.9 3.2 0`)
            : mood === "happy"
              ? avPath(`M${mx - 2.1} ${my - 0.3}c1.2 1.5 3 1.5 4.2 0`)
              : mood === "sleepy"
                ? avPath(`M${mx - 0.55} ${my + 0.1}a.55 .55 0 1 0 1.1 0a.55 .55 0 1 0 -1.1 0`)
                : avPath(
                    ice
                      ? `M${mx - 1.9} ${my - 0.1}c1.1 .9 2.7 .9 3.8 0`
                      : `M${mx - 1.6} ${my - 0.1}c.9 .7 2.3 .7 3.2 0`,
                  );
  const cheek = (x) => `<circle class="ck" cx="${x}" cy="${C[1]}" r="1.15" style="fill:${AV_PINK};stroke:none"/>`;
  const body = ice
    ? avPath("M7 4.5h10a3 3 0 0 1 3 3v9a3 3 0 0 1 -3 3h-10a3 3 0 0 1 -3 -3v-9a3 3 0 0 1 3 -3z") +
      avPath("M7.3 9c.15 -1.1 .85 -1.8 1.9 -2")
    : avPath("M6 14.6a6 6 0 1 0 12 0a6 6 0 1 0 -12 0");
  const sprout = ice
    ? ""
    : `<g class="sprout">${avPath("M12 8.6v-2.4")}${avPath("M12 6.3c-.4 -1.9 -1.9 -3.1 -4.1 -3.1c.3 2 1.8 3.2 4.1 3.1z")}${avPath("M12 6.3c.4 -1.6 1.8 -2.7 3.6 -2.7c-.3 1.7 -1.6 2.8 -3.6 2.7z")}</g>`;
  // 帽子畫在頭頂（夏夏的小芽從帽子上穿出來）
  const [decoBehind, decoFront] = faceDecoSvg(
    ice,
    deco,
    E,
    ice ? 5 : 6.6,
    ice ? 19 : 17.4,
    top + 0.6,
    wHead,
    wFace,
    wNeck,
  );
  const hatOn = wl.some((w) => WEAR_SLOT[w] === "hat");
  const [wearBehind, wearAcc] = faceWearSvg(ice, has, hatOn, E);
  // 配件和節日裝扮放進臉（.bd）裡一起動：臉在呼吸、跳、搖的時候，眼鏡帽子才不會跟臉錯開
  const behind = decoBehind + wearBehind,
    acc = decoFront + wearAcc;
  // 心情的小道具：累累的頭上一朵雲、難過掉一滴眼淚、興奮旁邊閃一顆星
  let front = "";
  if (mood === "tired")
    front += `<g class="cloud">${avPath("M17.6 2.6a1.5 1.5 0 0 1 .4 -2.9a2.1 2.1 0 0 1 4 .6a1.25 1.25 0 0 1 .2 2.3z", "fill:#fff;stroke:#9aa6b8;stroke-width:.7")}</g>`;
  if (mood === "sad")
    front += `<g class="tear">${avPath(`M${E[0]} ${E[1] + 1.4}c-.5 .7 -.8 1.2 -.8 1.6a.8 .8 0 0 0 1.6 0c0 -.4 -.3 -.9 -.8 -1.6z`, "fill:#7cc8f5;stroke:none")}</g>`;
  if (mood === "excited")
    front += `<g class="spark">${avPath("M21 .2l.55 1.3l1.3 .55l-1.3 .55l-.55 1.3l-.55 -1.3l-1.3 -.55l1.3 -.55z", "fill:#ffd36e;stroke:#e0a000;stroke-width:.5")}</g>`;
  const zz =
    mood === "sleepy"
      ? `<g class="zz" style="stroke-width:1.1">${avPath("M20.5 2.2h2l-2 2h2")}${avPath("M23.3 -1.4h1.5l-1.5 1.5h1.5")}</g>`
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
