// objects-ext.mjs — 第 32 集（签名之前：编译器、连接层与硬件钱包）补充拟物物件，与 kit/objects.mjs 同一投影、同一接口
// 每个物件：objName(origin, opts) → { svg, anchors }
//   origin = 世界坐标 {u, v}（iso.G(X,Y) 换算）；opts.id = id 前缀；opts.state = "normal" | "broken" | "attacker"
//   opts.glow = true 时脚下绿色地光；opts.scale = 以地面原点等比缩放（anchors 已换算）
// DOM 结构与 kit 相同：<g id=ID> → ID-glow / ID-solid / ID-wire / ID-x，KIT.grow 直接可用；另有一层 ID-mv（整件包一层，便于段里平移）。
//   三个物件的 broken / attacker 都只改局部（版本牌变红 / 板子标红 / 红底），整件不变虚，ID-wire 为空，不要用 KIT.broke。
// 动画助手在 runtime-ext.js（window.KITX32，并以不覆盖的方式合并进 window.KITX），用 runtimeExtJs() 内联在 kit 的 runtimeJs() 之后。
// 只用确定性逻辑：无 Math.random、无 Date。id 不要取 cam / root（舞台容器同名）。
import fs from "node:fs";
import { f, f4, at, pts, M, C, darken, frameV, frameTop, matStr, applyM, faceTop, box, cyl, line3, glow, contactShadow, wireSvg, badgeSvg } from "../../kit/iso.mjs";

const FONT = `font-family="Noto Sans SC, sans-serif"`;
const MONO = `font-family="JetBrains Mono, monospace"`;
const G_ = (tr, inner, extra = "") => `<g transform="${tr}" ${extra}>${inner}</g>`;
const isAscii = (s) => /^[\x00-\x7f]*$/.test(String(s));
const txt = (x, y, s, o = {}) =>
  `<text ${o.id ? `id="${o.id}"` : ""} x="${f(x)}" y="${f(y)}" ${isAscii(s) ? MONO : FONT} font-size="${f(o.size ?? 20)}" font-weight="${o.weight ?? 900}" fill="${o.fill ?? C.ink}" text-anchor="${o.anchor ?? "middle"}" ${o.extra ?? ""}>${s}</text>`;
/** font size that fits string s into width w (local units), capped at max */
const fitSize = (s, w, max) => Math.min(max, f((w / Math.max(1, String(s).length)) * (isAscii(s) ? 1.65 : 1)));
const RED = "#e0453a", GREEN = "#1f9d55", TEAL = "#2aa3c9";
function shell(p, o, opts, s) {
  const st = opts.state ?? "normal", broken = st === "broken";
  const glowOn = (opts.glow ?? s.glowDefault ?? false) && !broken && st !== "attacker";
  const [ox, oy] = at(o);
  const glowSvg = s.glowR ? `<g id="${p}-glow" opacity="${glowOn ? 1 : 0}">${glow(p + "-gl", s.glowAt ?? o, s.glowR)}</g>` : "";
  const k = s.k ?? 1, sc0 = k !== 1 ? `<g transform="translate(${f(ox)} ${f(oy)}) scale(${f4(k)}) translate(${f(-ox)} ${f(-oy)})">` : "", sc1 = k !== 1 ? "</g>" : "";
  return `<g id="${p}" class="kobj" data-ox="${f(ox)}" data-oy="${f(oy)}" data-state="${st}" data-k="${f4(k)}" ${s.attrs ?? ""}><g id="${p}-mv" data-k="${f4(k)}">${sc0}${s.under ?? ""}${glowSvg}${s.shadow ?? ""}
  <g id="${p}-solid" opacity="${broken ? opts.ghost ?? s.ghost ?? 0.18 : 1}">${s.solid}</g>
  ${wireSvg(p + "-wire", o, s.wire, { opacity: broken && s.wire.length ? 1 : 0 })}
  ${badgeSvg(p + "-x", s.center, (s.badgeR ?? 30) / k, broken && s.badge !== false && opts.badge !== false ? 1 : 0)}${s.over ?? ""}${sc1}</g></g>`;
}
function scaleAnchors(o, k, A) {
  if (k === 1) return A;
  const [ox, oy] = at(o);
  const sp = (q) => [f(ox + (q[0] - ox) * k), f(oy + (q[1] - oy) * k)];
  const isPt = (q) => Array.isArray(q) && q.length === 2 && typeof q[0] === "number";
  const out = {};
  for (const [key, val] of Object.entries(A)) {
    if (isPt(val)) out[key] = sp(val);
    else if (Array.isArray(val) && val.length && isPt(val[0])) out[key] = val.map(sp);
    else out[key] = val;
  }
  return out;
}
const mArr = (m) => m.map((v, i) => (i < 4 ? f4(v) : f(v))).join(",");
/** group rotated about local (px,py) inside face matrix m; runtime rewrites its transform (data-m / data-px / data-py / data-a) */
function rotator(id, m, px, py, a, inner, extra = "") {
  const tr = `${matStr(m)} translate(${px} ${py}) rotate(${f(a)}) translate(${-px} ${-py})`;
  return `<g id="${id}" data-m="${mArr(m)}" data-px="${px}" data-py="${py}" data-a="${f(a)}" transform="${tr}" ${extra}>${inner}</g>`;
}

// materials
const IRON = { f: "#5d636b", s: "#464b52", t: "#7a8088", st: "#23262a" };
const IRON_D = { f: "#474c53", s: "#363a40", t: "#61676f", st: "#1a1c1f" };
const BRASS = { f: "#d6ae55", s: "#b48a33", t: "#ecd38c", st: "#7a5a18" };
const PCB = { f: "#2f7d4f", s: "#25653f", t: "#3d9a63", st: "#173f28" };
const CHIP = { f: "#2a2c30", s: "#1d1f22", t: "#3a3d42", st: "#0d0e10" };

// =====================================================================================
// 排版机 typesetter（编译器）— 老式铸铁印刷排版机：底座 + 铸铁机身 + 顶罩 + 黄铜顶钮；左侧（−u）进纸托盘上放一张源码纸（几行墨线），
//   机身正面（+v）一块白底铭牌（name）+ 下方一块小版本牌（ver），右侧（+u）一块出纸架，上面一条字节码纸带（墨色小方格一排，沿 +u 伸出）；
//   正面右端可选一根拨杆（lever 文字写在拨杆下方小牌上）。约 235×150×170（不含伸出的纸带；纸带伸到 u ≈ +165）。
// opts: name="编译器"（铭牌字）, ver="0.3.0"（版本牌字，"" 不画字）, verColor（版本牌字色；broken 默认红）, lever=""（拨杆小牌字；"" = 没有拨杆）,
//   leverOn=false（拨杆扳下 = 向 +u 倒）, tape=1（0–1 纸带伸出比例）, cells=8（纸带格数）, scale, state, glow
// 状态：normal 铸铁灰 + 白铭牌；broken = 版本牌红底红字（机身红色虚线框由画面加），整件不变虚；attacker 同 broken。
// 可动：ID-tape（出纸带；内层 ID-tape-s 由 KITX32.tape 伸缩，每格 ID-tape-c<i> 的红层 ID-tape-r<i> 由 KITX32.tapeCell 切换）,
//   ID-lever（拨杆，KITX32.lever）, ID-ver-t（版本牌字）/ ID-ver-red（版本牌红底）（KITX32.ver）, ID-paper（托盘上的源码纸，KITX32.feed 送进机身并伸出纸带）
// anchors: top（顶钮上方）, center（机身中心）, ground, inTray（托盘上纸的中心）, out（纸带末端）, plate（铭牌中心）, ver（版本牌中心）, lever（拨杆球头）
// =====================================================================================
export function typesetter(o, opts = {}) {
  const p = opts.id ?? "typeset", K = opts.scale ?? 1, st = opts.state ?? "normal", bad = st === "broken" || st === "attacker";
  const name = String(opts.name ?? "编译器"), ver = String(opts.ver ?? "0.3.0"), lever = String(opts.lever ?? "");
  const verColor = opts.verColor ?? (bad ? RED : C.ink);
  const tapeQ = Math.max(0, Math.min(1, opts.tape ?? 1)), NC = opts.cells ?? 8;
  const BU0 = -70, BU1 = 70, BV0 = -55, BV1 = 55, Z0 = 14, Z1 = 128;
  let s = contactShadow(o, 120, 90);

  // ---- +u output shelf + byte tape (behind the body: drawn first)
  s += box(o, 106, 112, -4, 4, Z0, 62, IRON_D, 1);
  s += box(o, BU1, 118, -28, 28, 62, 68, M.steelLight, 1.2);
  const TL = 96, TW = 22, CW = TL / NC;
  const TFm = frameTop(o, BU1 + 2, -TW / 2, 68.4);
  let tape = `<rect x="0" y="0" width="${TL}" height="${TW}" fill="${C.paper}" stroke="#b8b0a1" stroke-width="0.9"/>`;
  for (let i = 0; i < NC; i++) {
    const x = i * CW + 2;
    tape += `<g id="${p}-tape-c${i}"><rect x="${f(x)}" y="5" width="${f(CW - 4)}" height="${TW - 10}" rx="1" fill="${C.ink}"/>` +
      `<rect id="${p}-tape-r${i}" x="${f(x - 1)}" y="3.5" width="${f(CW - 2)}" height="${TW - 7}" rx="1.4" fill="${RED}" opacity="0"/></g>`;
  }
  s += G_(matStr(TFm), `<g id="${p}-tape"><g id="${p}-tape-s" data-q="${tapeQ}" transform="scale(${tapeQ} 1)">${tape}</g></g>`);

  // ---- base plinth + cast-iron body + hood + brass knob
  s += box(o, -95, 95, -72, 72, 0, Z0, IRON_D, 1.6);
  s += box(o, BU0, BU1, BV0, BV1, Z0, Z1, IRON, 1.8);
  // −u face: two vertical ribs; +v face: bolt heads at the corners
  s += G_(matStr([0.5736, 0.4096, 0, 0.866, ...at(o, BU0, BV0, Z1)]), [26, 56, 86].map((x) => `<rect x="${x}" y="8" width="5" height="${Z1 - Z0 - 16}" rx="2" fill="${darken(IRON.f, 0.12)}"/>`).join(""));
  s += box(o, -62, 62, -42, 42, Z1, 154, IRON_D, 1.6);
  s += G_(faceTop(o, 0, 0, 154.1), `<rect x="-50" y="-30" width="100" height="60" rx="6" fill="none" stroke="${darken(IRON_D.t, 0.12)}" stroke-width="1.4"/>`);
  s += cyl(o, 0, 0, 9, 154, 164, BRASS, { sw: 1.2 });

  // ---- −u input tray + source paper (in front of the −u face)
  s += box(o, -118, BU0, -34, 34, 92, 96, M.steelLight, 1.2);
  const PFm = frameTop(o, -114, -26, 96.6);
  const paper = `<rect x="0" y="0" width="40" height="52" fill="${C.paper}" stroke="#b8b0a1" stroke-width="0.9"/>` +
    [8, 15, 22, 29, 36, 43].map((y, i) => `<path d="M5 ${y}H${[34, 28, 31, 22, 33, 26][i]}" stroke="${i === 2 ? TEAL : "#6d685e"}" stroke-width="1.6" stroke-linecap="round"/>`).join("");
  s += G_(matStr(PFm), `<g id="${p}-paper" data-q="0">${paper}</g>`);

  // ---- +v face: name plate, version plate, lever
  const FFm = frameV(o, BU0, BV1 + 0.3, Z1 - 4);
  const bolt = (x, y) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${darken(IRON.s, 0.2)}"/>`;
  let ff = bolt(6, 6) + bolt(134, 6) + bolt(6, 104) + bolt(134, 104);
  const PW = lever ? 86 : 112, PX = 10;
  ff += `<rect x="${PX}" y="8" width="${PW}" height="36" rx="3" fill="${C.paper}" stroke="#8b9199" stroke-width="1.4"/>`;
  ff += txt(PX + PW / 2, 26 + fitSize(name, PW - 10, 20) * 0.36, name, { size: fitSize(name, PW - 10, 20) });
  const VW = Math.min(PW, 70), VX = PX + (PW - VW) / 2;
  ff += `<rect x="${f(VX)}" y="52" width="${VW}" height="18" rx="2.5" fill="#f2efe6" stroke="#8b9199" stroke-width="1.1"/>`;
  ff += `<rect id="${p}-ver-red" x="${f(VX)}" y="52" width="${VW}" height="18" rx="2.5" fill="#fbe1dd" stroke="${RED}" stroke-width="1.6" opacity="${bad ? 1 : 0}"/>`;
  ff += txt(VX + VW / 2, 65, ver, { id: `${p}-ver-t`, size: fitSize(ver || "x", VW - 6, 12), fill: verColor });
  // a strip of type slugs under the plates
  ff += `<rect x="${PX}" y="80" width="${PW}" height="14" rx="2" fill="${darken(IRON.s, 0.18)}"/>` +
    Array.from({ length: Math.floor(PW / 9) }, (_, i) => `<rect x="${PX + 3 + i * 9}" y="83" width="6" height="8" rx="1" fill="${BRASS.t}" opacity="0.85"/>`).join("");
  s += G_(matStr(FFm), ff);
  let leverPt = null;
  if (lever) {
    const LX = 118, LY = 56, LR = 40, a = opts.leverOn ? 38 : -30;
    const rod = `<path d="M${LX} ${LY}L${LX} ${LY - LR}" stroke="#2a2c30" stroke-width="5" stroke-linecap="round"/><path d="M${LX} ${LY}L${LX} ${LY - LR}" stroke="#a9aeb5" stroke-width="2" stroke-linecap="round"/>` +
      `<circle cx="${LX}" cy="${LY - LR}" r="7" fill="${RED}" stroke="#7a1e17" stroke-width="1.3"/><circle cx="${LX - 2}" cy="${LY - LR - 2}" r="2.2" fill="#ffffff" opacity="0.6"/>`;
    const tw = 34;
    s += G_(matStr(FFm), `<rect x="${LX - 8}" y="${LY - 6}" width="16" height="12" rx="2" fill="${BRASS.f}" stroke="${BRASS.st}" stroke-width="1"/>` +
      `<rect x="${LX - tw / 2}" y="${LY + 12}" width="${tw}" height="15" rx="2" fill="${C.paper}" stroke="#8b9199" stroke-width="1"/>` +
      txt(LX, LY + 23, lever, { size: fitSize(lever, tw - 4, 10) }));
    s += rotator(`${p}-lever`, FFm, LX, LY, a, rod, `data-a0="-30" data-a1="38"`);
    const ar = (a * Math.PI) / 180;
    leverPt = applyM(FFm, LX + LR * Math.sin(ar), LY - LR * Math.cos(ar));
  }

  const anchors = {
    top: at(o, 0, 0, 186), center: at(o, 0, 0, 70), ground: at(o), inTray: applyM(PFm, 20, 26), out: applyM(TFm, TL, TW / 2),
    plate: applyM(FFm, PX + PW / 2, 26), ver: applyM(FFm, VX + VW / 2, 61), lever: leverPt ?? applyM(FFm, 118, 30),
  };
  return {
    svg: shell(p, o, opts, { solid: s, wire: [], ghost: 1, badge: false, center: anchors.center, glowR: 130, k: K }),
    anchors: scaleAnchors(o, K, anchors),
  };
}

// =====================================================================================
// 芯片板 chipBoard（硬件钱包内部）— 一块绿色小电路板平放（约 120×90×6，芯片顶 z ≈ 15），中间一颗方形芯片：
//   kind "mcu" = 普通黑色芯片（四边引脚）+ 旁边一块小闪存片（FLASH）；kind "se" = 金属顶盖芯片 + 顶面细密网格纹（主动防护网格）+ 小锁徽。
//   芯片右前方一盏小灯（"读保护"：on = 绿灯亮，off = 灯熄）；板子近边印 label。
//   可选 probe：−u 后方一台小示波器（立着的屏，一条电压线），一根红色探针线从示波器夹到芯片供电脚。
// opts: kind="mcu"|"se", label=""（板上印字；要观众读的字用 wlab 贴 anchors.center）, probe=false, lamp="on"|"off"（默认 on）, dip=false（波形已下陷）,
//   leaked=false（数据块已飞出）, scale, state, glow
// 状态：normal 绿板；broken / attacker = 板子外缘一圈红色虚线框（整件不变虚）。
// 可动：ID-wave（示波屏波形，KITX32.dip 让中间下陷 / 恢复）, ID-lamp（读保护灯亮层，KITX32.lamp）, ID-data（三个小数据块，KITX32.leak 从芯片飞出到 anchors.data）,
//   ID-bad（红色虚线框，KITX32.boardBad）
// anchors: top, center, ground, chip（芯片顶面中心）, lamp, probe（探针夹点；无 probe 时 = 供电脚位置）, screen（示波屏中心；无 probe 时 = null）, data（数据块飞出后的位置）
// =====================================================================================
export function chipBoard(o, opts = {}) {
  const p = opts.id ?? "chip", K = opts.scale ?? 1, st = opts.state ?? "normal", bad = st === "broken" || st === "attacker";
  const kind = opts.kind === "se" ? "se" : "mcu", label = String(opts.label ?? ""), probe = !!opts.probe;
  const lampOn = (opts.lamp ?? "on") !== "off", dip = !!opts.dip, leaked = !!opts.leaked;
  const PT = 6;
  let s = contactShadow(o, 84, 62);
  let screenPt = null;

  // ---- oscilloscope (behind, −u / −v) — drawn first
  if (probe) {
    s += box(o, -132, -70, -66, -48, 0, 8, IRON_D, 1.2);
    s += box(o, -126, -76, -62, -52, 8, 74, M.dark, 1.4);
    const SFm = frameV(o, -126, -51.7, 70);
    const W = 50, H = 58, sx0 = 5, sy0 = 5, sw = 40, sh = 40;
    const base = sy0 + sh * 0.35, depth = sh * 0.5;
    const wave = (q) => {
      const P = [];
      for (let i = 0; i <= 20; i++) {
        const x = sx0 + 2 + (sw - 4) * i / 20, c = Math.abs(i - 10);
        P.push([x, base + Math.sin(i * 1.3) * 1.2 + (c <= 3 ? q * depth * (1 - c / 4) : 0)]);
      }
      return P.map((v) => `${f(v[0])},${f(v[1])}`).join(" ");
    };
    s += G_(matStr(SFm), `<rect x="0" y="0" width="${W}" height="${H}" rx="3" fill="${M.dark.f}"/>` +
      `<rect x="${sx0}" y="${sy0}" width="${sw}" height="${sh}" rx="2" fill="#0f2a1e" stroke="#0a1a12" stroke-width="1"/>` +
      [1, 2, 3].map((i) => `<path d="M${sx0} ${sy0 + sh * i / 4}H${sx0 + sw}M${sx0 + sw * i / 4} ${sy0}V${sy0 + sh}" stroke="#1d4a35" stroke-width="0.6"/>`).join("") +
      `<polyline id="${p}-wave" data-x0="${sx0 + 2}" data-w="${sw - 4}" data-base="${f(base)}" data-depth="${f(depth)}" data-q="${dip ? 1 : 0}" points="${wave(dip ? 1 : 0)}" fill="none" stroke="#7cf0a8" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<circle cx="12" cy="${H - 7}" r="2.6" fill="#a9aeb5"/><circle cx="22" cy="${H - 7}" r="2.6" fill="#a9aeb5"/><circle cx="38" cy="${H - 7}" r="3.2" fill="${RED}"/>`);
    screenPt = applyM(SFm, sx0 + sw / 2, sy0 + sh / 2);
  }

  // ---- PCB + traces + pads
  s += box(o, -60, 60, -45, 45, 0, PT, PCB, 1.4);
  let tr = "";
  for (const [x0, y0, x1, y1] of [[-56, -30, -26, -30], [-56, -12, -26, -12], [-56, 10, -26, 10], [26, -6, 56, -6], [26, 14, 34, 28], [-10, 26, -10, 41], [8, 26, 8, 41], [-30, -26, -30, -41], [14, -26, 14, -41]])
    tr += `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#d9b45a" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>`;
  for (const [x, y] of [[-52, -38], [52, -38], [-52, 38], [52, 38]]) tr += `<circle cx="${x}" cy="${y}" r="3.2" fill="#e8d9a8" stroke="#a88a3a" stroke-width="0.8"/><circle cx="${x}" cy="${y}" r="1.2" fill="#173f28"/>`;
  if (label) tr += txt(-4, 40, label, { size: fitSize(label, 80, 8.5), fill: "#e9f5ec", anchor: "middle", weight: 700 });
  s += G_(faceTop(o, 0, 0, PT + 0.1), tr);

  // ---- chip
  let chipTop;
  if (kind === "mcu") {
    let pins = "";
    for (let i = 0; i < 6; i++) { const c = -15 + i * 6; pins += `<rect x="${c - 1.3}" y="-24.5" width="2.6" height="5" fill="#c3c8ce"/><rect x="${c - 1.3}" y="19.5" width="2.6" height="5" fill="#c3c8ce"/><rect x="-24.5" y="${c - 1.3}" width="5" height="2.6" fill="#c3c8ce"/><rect x="19.5" y="${c - 1.3}" width="5" height="2.6" fill="#c3c8ce"/>`; }
    s += G_(faceTop(o, 0, 0, PT + 0.2), pins);
    s += box(o, -20, 20, -20, 20, PT, 13, CHIP, 1.2);
    s += G_(faceTop(o, 0, 0, 13.1), `<circle cx="-13" cy="-13" r="2.4" fill="#4a4d53"/>` + txt(0, 4, "MCU", { size: 9, fill: "#8b9199" }));
    // flash chip
    s += box(o, 28, 52, -36, -16, PT, 11, M.dark, 1);
    s += G_(faceTop(o, 40, -26, 11.1), txt(0, 2.5, "FLASH", { size: 5.6, fill: "#a9aeb5" }));
    chipTop = 13;
  } else {
    s += box(o, -24, 24, -24, 24, PT, 9, CHIP, 1);
    s += box(o, -21, 21, -21, 21, 9, 15, M.chrome, 1.2);
    let mesh = "";
    for (let i = -16; i <= 16; i += 4) mesh += `<path d="M${i} -18V18M-18 ${i}H18" stroke="#8b9199" stroke-width="0.7"/>`;
    mesh += `<path d="M-18 -14H-10V-6H-2V2H6V10H14V18" stroke="${TEAL}" stroke-width="1.1" fill="none"/>`;
    // small lock badge
    mesh += `<g transform="translate(9 -9)"><circle cx="0" cy="0" r="7.5" fill="#ffffff" stroke="${TEAL}" stroke-width="1.3"/><rect x="-3.6" y="-1" width="7.2" height="5.4" rx="1" fill="${TEAL}"/><path d="M-2.2 -1V-3.2A2.2 2.2 0 0 1 2.2 -3.2V-1" stroke="${TEAL}" stroke-width="1.3" fill="none"/></g>`;
    s += G_(faceTop(o, 0, 0, 15.1), mesh);
    chipTop = 15;
  }

  // ---- read-protection lamp
  const LU = 40, LV = 26;
  s += cyl(o, LU, LV, 5, PT, 10, M.steel, { sw: 0.8 });
  s += G_(faceTop(o, LU, LV, 10.1), `<circle cx="0" cy="0" r="3.8" fill="#4b4f56"/>` +
    `<g id="${p}-lamp" opacity="${lampOn ? 1 : 0}"><circle cx="0" cy="0" r="10" fill="#86f0b0" opacity="0.45"/><circle cx="0" cy="0" r="3.8" fill="#3fdc85" stroke="#ffffff" stroke-width="0.8"/></g>`);

  // ---- probe cable + clip (red)
  if (probe) {
    s += line3(o, [[-100, -50, 12], [-90, -20, 2], [-60, 0, 2], [-36, 2, 10], [-25, 2, 10]], "#7a1e17", 4.2);
    s += line3(o, [[-100, -50, 12], [-90, -20, 2], [-60, 0, 2], [-36, 2, 10], [-25, 2, 10]], RED, 2.4);
    s += box(o, -31, -23, -3, 7, PT, 13, M.red, 1);
  }

  // ---- red dashed frame around the board
  const over0 = `<g id="${p}-bad" opacity="${bad ? 1 : 0}"><polygon points="${pts([[-66, -51], [66, -51], [66, 51], [-66, 51]].map((q) => at(o, q[0], q[1], PT)))}" fill="rgba(224,69,58,0.06)" stroke="${RED}" stroke-width="2.6" stroke-dasharray="7 5" stroke-linejoin="round"/></g>`;
  // ---- data blocks (world space, fly up-right out of the chip)
  const [cx, cy] = at(o, 0, 0, chipTop + 2);
  const DX = [70, 92, 114], DY = [-92, -112, -84];
  let data = "";
  for (let i = 0; i < 3; i++) {
    const x = cx - 7 + (i - 1) * 6, y = cy - 6 - i * 3;
    data += `<g id="${p}-data-${i}" data-dx="${DX[i]}" data-dy="${DY[i]}" transform="translate(${leaked ? DX[i] : 0} ${leaked ? DY[i] : 0})">` +
      `<rect x="${f(x)}" y="${f(y)}" width="14" height="12" rx="2" fill="${RED}" stroke="#ffffff" stroke-width="1.4"/><path d="M${f(x + 3)} ${f(y + 4)}h8M${f(x + 3)} ${f(y + 8)}h5" stroke="#ffffff" stroke-width="1.2"/></g>`;
  }
  const over = over0 + `<g id="${p}-data" data-q="${leaked ? 1 : 0}" opacity="${leaked ? 1 : 0}">${data}</g>`;

  const anchors = {
    top: at(o, 0, 0, probe ? 90 : 40), center: at(o, 0, 0, PT), ground: at(o), chip: at(o, 0, 0, chipTop), lamp: at(o, LU, LV, 10),
    probe: at(o, -25, 2, 12), screen: screenPt, data: [f(cx + DX[1]), f(cy + DY[1])],
  };
  if (!anchors.screen) delete anchors.screen;
  return {
    svg: shell(p, o, opts, { solid: s, over, wire: [], ghost: 1, badge: false, center: anchors.center, glowR: 90, k: K }),
    anchors: scaleAnchors(o, K, anchors),
  };
}

// =====================================================================================
// 浏览器扩展块 extPiece — 一块厚拼图形的扩展图标立着（约 50×20×50，正面朝 +v）：白底青蓝边，顶上和右侧各一个拼图凸起，
//   正面一个小图标位 + 下方小字 label；底部一根金属插脚，可插在 kit browserWin 顶边（用 opts.z 抬到那条边的高度）。
// opts: label="扩展"（正面小字；要观众读的字用 wlab 贴 anchors.top）, z=0（整块抬高，插脚底端在 z）, reach=110（注入虚线向下伸的长度，世界画布 px）,
//   tendril=false（注入虚线已伸出）, scale, state（attacker = 红底红边红图标；broken = 正面红色虚线框）, glow
// 可动：ID-tendril（从插脚伸进页面的一条红色虚线 + 末端红点，KITX32.tendril 伸出 / 收回）, ID-face-red（正面红底层，KITX32.extRed 切成恶意样子）
// anchors: top（凸起上方）, center（正面中心）, ground（地面点，不含 z）, plug（插脚底端，含 z）, tendril（虚线末端）
// =====================================================================================
export function extPiece(o, opts = {}) {
  const p = opts.id ?? "ext", K = opts.scale ?? 1, st = opts.state ?? "normal", atk = st === "attacker", brk = st === "broken";
  const label = String(opts.label ?? "扩展"), zz = opts.z ?? 0, reach = opts.reach ?? 110;
  const Z0 = zz + 14, ZT = zz + 62, D0 = -10, D1 = 10;
  let s = zz === 0 ? contactShadow(o, 36, 20) : "";
  // plug
  s += box(o, -5, 5, -4, 4, zz, Z0, M.steelLight, 1);
  // puzzle outline in the +v plane: local x → +u (0..50), y → −z (0 = top of body, 48 = bottom)
  const path = "M0 0H18A7 7 0 1 1 32 0H50V17A7 7 0 1 1 50 31V48H0Z";
  const sideFill = atk ? "#b8372d" : "#9fc9d8", sideSt = atk ? "#7a1e17" : "#2a87a8";
  for (let v = D0; v < D1; v += 1.5) s += G_(matStr(frameV(o, -25, v, ZT)), `<path d="${path}" fill="${sideFill}" stroke="${sideSt}" stroke-width="0.9" stroke-linejoin="round"/>`);
  const FFm = frameV(o, -25, D1, ZT);
  const ink = atk ? RED : TEAL;
  let ff = `<path d="${path}" fill="${C.paper}" stroke="${TEAL}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<path id="${p}-face-red" d="${path}" fill="#fbe1dd" stroke="${RED}" stroke-width="2.4" stroke-linejoin="round" opacity="${atk ? 1 : 0}"/>`;
  ff += `<rect x="16" y="7" width="18" height="16" rx="3.5" fill="${atk ? "#f6c9c3" : "#d9eff6"}" stroke="${ink}" stroke-width="1.4"/>` +
    `<path d="M20 19V12H24A2.4 2.4 0 1 1 26 12H30V19Z" fill="${ink}"/>`;
  ff += txt(25, 38, label, { size: fitSize(label, 44, 9), fill: atk ? "#a8322a" : C.ink, weight: 900 });
  if (brk) ff += `<rect x="-4" y="-11" width="58" height="63" rx="3" fill="none" stroke="${RED}" stroke-width="2.4" stroke-dasharray="5 3"/>`;
  s += G_(matStr(FFm), ff);
  // tendril: red dashed curve from the plug downward into the page, revealed through a mask
  const [x0, y0] = at(o, 0, 4, zz);
  const P3 = [x0 + 12, y0 + reach];
  const d = `M${f(x0)} ${f(y0)}C${f(x0 + 30)} ${f(y0 + reach * 0.3)} ${f(x0 - 26)} ${f(y0 + reach * 0.62)} ${f(P3[0])} ${f(P3[1])}`;
  const L = Math.ceil(reach * 1.45), on = !!opts.tendril;
  const over = `<g id="${p}-tendril" data-l="${L}" data-q="${on ? 1 : 0}"><defs><mask id="${p}-tmask" maskUnits="userSpaceOnUse" x="${f(x0 - 200)}" y="${f(y0 - 200)}" width="${400}" height="${f(reach + 400)}">` +
    `<path id="${p}-tendril-m" d="${d}" fill="none" stroke="#ffffff" stroke-width="14" stroke-dasharray="${L} ${L}" stroke-dashoffset="${on ? 0 : L}"/></mask></defs>` +
    `<path d="${d}" fill="none" stroke="${RED}" stroke-width="3.2" stroke-dasharray="8 6" stroke-linecap="round" mask="url(#${p}-tmask)"/>` +
    `<circle id="${p}-tendril-b" cx="${f(P3[0])}" cy="${f(P3[1])}" r="6" fill="${RED}" stroke="#ffffff" stroke-width="1.6" opacity="${on ? 1 : 0}"/></g>`;

  const anchors = {
    top: at(o, 0, 0, ZT + 18), center: applyM(FFm, 25, 24), ground: at(o), plug: at(o, 0, 0, zz), tendril: P3,
  };
  return {
    svg: shell(p, o, opts, { solid: s, over, wire: [], ghost: 1, badge: false, center: anchors.center, glowR: 50, k: K }),
    anchors: scaleAnchors(o, K, anchors),
  };
}

export const CATALOG_EXT = { typesetter, chipBoard, extPiece };
/** runtime-ext.js contents — inline after iso.runtimeJs() (and other chapters' runtime-ext) */
export const runtimeExtJs = () => fs.readFileSync(new URL("./runtime-ext.js", import.meta.url), "utf8");
