// objects-ext.mjs — 第 33 集（前沿赛道安全）补充拟物物件，与 kit/objects.mjs 同一投影、同一接口
// 每个物件：objName(origin, opts) → { svg, anchors }
//   origin = 世界坐标 {u, v}（iso.G(X,Y) 换算）；opts.id = id 前缀；opts.state = "normal" | "broken" | "attacker"
//   opts.glow = true 时脚下绿色地光；opts.scale = 以地面原点等比缩放（anchors 已换算）
// DOM 结构与 kit 相同：<g id=ID> → ID-glow / ID-solid / ID-wire / ID-x，KIT.grow 直接可用；另有一层 ID-mv（整件包一层，便于段里平移）。
//   两个物件都不用整件变虚：bondingRamp 的 attacker 是坡面红虚线（KITX33.rampAtk），gloveBox 的 broken 只标取件口（KITX33.hatchBad）。
// 动画助手在 runtime-ext.js（window.KITX33，并以不覆盖的方式合并进 window.KITX），用 runtimeExtJs() 内联在 kit 的 runtimeJs() 之后。
// 只用确定性逻辑：无 Math.random、无 Date。
import fs from "node:fs";
import {
  CE, f, f4, at, pts, M, C, lighten, darken,
  frameV, frameU, matStr, applyM, faceV, faceTop,
  box, line3, cyl,
  glow, contactShadow, wireSvg, badgeSvg,
} from "../../kit/iso.mjs";

const FONT = `font-family="Noto Sans SC, sans-serif"`;
const MONO = `font-family="JetBrains Mono, monospace"`;
const G_ = (tr, inner, extra = "") => `<g transform="${tr}" ${extra}>${inner}</g>`;
const isAscii = (s) => /^[\x00-\x7f]*$/.test(String(s));
const txt = (x, y, s, o = {}) =>
  `<text ${o.id ? `id="${o.id}"` : ""} x="${f(x)}" y="${f(y)}" ${o.mono ?? isAscii(s) ? MONO : FONT} font-size="${o.size ?? 20}" font-weight="${o.weight ?? 900}" fill="${o.fill ?? C.ink}" text-anchor="${o.anchor ?? "start"}" ${o.extra ?? ""}>${s}</text>`;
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
const RED = "#e0453a", GREEN = "#1f9d55", TEAL = "#2aa3c9";
/** red dashed frame (local 2-D, inside a face group) + small red X dot at the top-right corner */
const badFrame = (id, x0, y0, x1, y1, on) =>
  `<g id="${id}" opacity="${on ? 1 : 0}"><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="3" fill="rgba(224,69,58,0.08)" stroke="${RED}" stroke-width="2.4" stroke-dasharray="5 3"/>` +
  `<circle cx="${x1}" cy="${y0}" r="7.5" fill="${RED}" stroke="#ffffff" stroke-width="1.4"/><path d="M${x1 - 3} ${y0 - 3}L${x1 + 3} ${y0 + 3}M${x1 + 3} ${y0 - 3}L${x1 - 3} ${y0 + 3}" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/></g>`;

// materials
const WOOD = M.wood;
const WOOD_D = { f: "#a06c3e", s: "#87562b", t: "#c08e5e", st: "#5a3616" };
const CAB = { f: "#4a4f57", s: "#383c43", t: "#5d636c", st: "#1f2226" };          // ink-grey metal cabinet
const GLASS_D = { f: "#2b3640", s: "#222b33", t: "#3a4752", st: "#141a1f" };      // dark smoked glass (opaque)

// =====================================================================================
// 联合曲线坡道 bondingRamp — 木质长坡道沿 +u 升高：左端（−u）20 高、右端（+u）160 高，坡面是一条下凸上升的曲线（越往右越陡）；
//   +v 侧板刻刻度（沿曲线的短刻线 + 三条淡横线）和一行字（label，默认"联合曲线"）；坡面上一枚金色圆形游标（= 已售位置，沿坡面中线移动）；
//   右端顶上插一面青蓝小旗"毕业"（grad 时变绿）；左端前方地面一块小牌"价格"。
// 约 300×80，高 20 → 160（旗杆顶约 235）。原点 = 坡道底面中心。
// opts: scale, level=0.25（0–1 游标位置，沿 u 均匀）, grad=false（旗子已变绿）, label="联合曲线"（侧板字，"" 不画）, flag="毕业", sign="价格"（"" 不画）
// 状态：normal 木色 + 金游标 + 青蓝旗；attacker 坡面红虚线描边（KITX33.rampAtk 开关）、游标红圈；broken 整件变虚 + 红叉（kit 惯例，可用 KIT.broke）。
// 可动：ID-cursor（游标，KITX33.level 沿曲线移动；运行时改写 transform）, ID-flag（旗子：层 ID-flag-t 青蓝 / ID-flag-g 绿，KITX33.flag）,
//   ID-atk（坡面红虚线，KITX33.rampAtk）
// anchors: top（旗杆顶上方）, center, ground, start（坡脚，坡面中线 z 20）, end（坡顶，坡面中线 z 160）, cursor（按初始 level）, flag（旗面中心）, sign
// =====================================================================================
export function bondingRamp(o, opts = {}) {
  const p = opts.id ?? "ramp", K = opts.scale ?? 1, st = opts.state ?? "normal", atk = st === "attacker";
  const lv0 = Math.max(0, Math.min(1, opts.level ?? 0.25));
  const grad = !!opts.grad;
  const label = opts.label ?? "联合曲线", flagT = opts.flag ?? "毕业", signT = opts.sign ?? "价格";
  const L = 300, U0 = -150, V0 = -40, V1 = 40, H0 = 20, H1 = 160, N = 24;
  const h = (t) => H0 + (H1 - H0) * Math.pow(t, 2.2);
  const uAt = (t) => U0 + L * t;
  let s = contactShadow(o, 190, 70, 10, 0);

  // ---- top surface strips (far = +u first)
  for (let i = N - 1; i >= 0; i--) {
    const t0 = i / N, t1 = (i + 1) / N;
    const P = [at(o, uAt(t0), V0, h(t0)), at(o, uAt(t1), V0, h(t1)), at(o, uAt(t1), V1, h(t1)), at(o, uAt(t0), V1, h(t0))];
    const shade = lighten(WOOD.t, 0.05 - 0.12 * t0);
    s += `<polygon points="${pts(P)}" fill="${shade}" stroke="${shade}" stroke-width="0.8" stroke-linejoin="round"/>`;
    if (i % 4 === 0) s += `<polyline points="${pts([P[0], P[3]])}" stroke="${darken(WOOD.t, 0.12)}" stroke-width="1" fill="none"/>`;
  }
  // slope rails: outline of the curved top along v0 / v1
  const curve = (v) => Array.from({ length: N + 1 }, (_, i) => at(o, uAt(i / N), v, h(i / N)));
  s += `<polyline points="${pts(curve(V0))}" fill="none" stroke="${WOOD.st}" stroke-width="1.6" stroke-linejoin="round"/>`;
  // ---- −u end (left, low) face
  s += `<polygon points="${pts([at(o, U0, V0, 0), at(o, U0, V1, 0), at(o, U0, V1, H0), at(o, U0, V0, H0)])}" fill="${WOOD.f}" stroke="${WOOD.st}" stroke-width="1.6" stroke-linejoin="round"/>`;
  // ---- +v side panel: ground → curve
  const SPm = frameV(o, U0, V1, 0);
  const sideD = `M0 0` + Array.from({ length: N + 1 }, (_, i) => `L${f(L * i / N)} ${f(-h(i / N))}`).join("") + `L${L} 0Z`;
  let sp = `<path d="${sideD}" fill="${WOOD.s}" stroke="${WOOD.st}" stroke-width="1.6" stroke-linejoin="round"/>`;
  // faint horizontal guides (clipped by the curve: draw only under it)
  for (const z of [40, 80, 120]) {
    const tz = Math.pow((z - H0) / (H1 - H0), 1 / 2.2);
    sp += `<path d="M${f(L * tz + 4)} ${-z}H${L - 4}" stroke="${lighten(WOOD.s, 0.14)}" stroke-width="1" stroke-dasharray="4 4"/>`;
  }
  // ticks along the curve
  for (let i = 1; i < 12; i++) {
    const t = i / 12, x = L * t, y = -h(t);
    sp += `<path d="M${f(x)} ${f(y + 2)}V${f(y + (i % 3 === 0 ? 14 : 8))}" stroke="${WOOD_D.st}" stroke-width="${i % 3 === 0 ? 1.8 : 1.2}" stroke-linecap="round"/>`;
  }
  sp += `<path d="M6 -6H${L - 6}" stroke="${darken(WOOD.s, 0.18)}" stroke-width="1.2"/>`;
  if (label) sp += txt(L * 0.62, -16, label, { size: 17, anchor: "middle", fill: "#fff6e6" });
  s += G_(matStr(SPm), sp);

  // ---- attacker: red dashed outline of the slope surface
  const surf = [...curve(V0), ...curve(V1).reverse()];
  const atkSvg = `<g id="${p}-atk" opacity="${atk ? 1 : 0}"><polygon points="${pts(surf)}" fill="rgba(224,69,58,0.10)" stroke="${RED}" stroke-width="3" stroke-dasharray="9 6" stroke-linejoin="round"/></g>`;
  s += atkSvg;

  // ---- graduation flag at the top end (+u), on the slope centre line
  const FU = U0 + L - 14, FZ0 = H1, FZ1 = H1 + 76;
  s += line3(o, [[FU, 0, FZ0], [FU, 0, FZ1]], "#3b3e44", 4.4) + line3(o, [[FU, 0, FZ0], [FU, 0, FZ1]], "#c3c8ce", 2);
  const FLm = frameV(o, FU, 0, FZ1 - 2);
  const flagArt = (fill, stroke) => `<path d="M0 0H52L44 14L52 28H0Z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round"/>` +
    txt(22, 19.5, flagT, { size: 14, anchor: "middle", fill: "#ffffff" });
  s += G_(matStr(FLm), `<g id="${p}-flag" data-on="${grad ? 1 : 0}"><g id="${p}-flag-t" opacity="${grad ? 0 : 1}">${flagArt(TEAL, "#17607a")}</g>` +
    `<g id="${p}-flag-g" opacity="${grad ? 1 : 0}">${flagArt(GREEN, "#17804a")}</g></g>`);

  // ---- small ground sign "价格" in front of the low end
  const SU = U0 - 34, SV = 58;
  if (signT) {
    s += line3(o, [[SU, SV, 0], [SU, SV, 34]], WOOD.st, 4) + line3(o, [[SU, SV, 0], [SU, SV, 34]], WOOD.f, 2.2);
    s += G_(faceV(o, SU - 26, SV + 0.5, 56), `<rect x="0" y="0" width="52" height="24" rx="3" fill="#ffffff" stroke="${WOOD.st}" stroke-width="1.6"/>` +
      txt(26, 17.5, signT, { size: 14, anchor: "middle", fill: C.ink }));
  }

  // ---- cursor: gold disc standing on the slope centre line (screen-space art at 0,0 = contact point)
  const path = Array.from({ length: 41 }, (_, i) => at(o, uAt(i / 40), 0, h(i / 40)));
  const cAt = (lv) => { const x = lv * 40, i = Math.min(39, Math.floor(x)), q = x - i; return [path[i][0] + (path[i + 1][0] - path[i][0]) * q, path[i][1] + (path[i + 1][1] - path[i][1]) * q]; };
  const [cx, cy] = cAt(lv0);
  const ring = atk ? RED : M.gold.st;
  const cursor = `<ellipse cx="0" cy="1" rx="15" ry="5" fill="rgba(60,40,20,0.28)"/>` +
    `<ellipse cx="2.5" cy="-16" rx="13" ry="15" fill="${M.gold.s}" stroke="${ring}" stroke-width="1.6"/>` +
    `<ellipse cx="0" cy="-16" rx="13" ry="15" fill="${M.gold.f}" stroke="${ring}" stroke-width="${atk ? 2.6 : 1.6}"/>` +
    `<ellipse cx="0" cy="-16" rx="8.5" ry="10" fill="none" stroke="${M.gold.t}" stroke-width="1.6"/><path d="M-4 -22Q-1 -26 3 -24" stroke="#ffffff" stroke-width="1.8" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  const pathAttr = path.map((q) => `${f(q[0])},${f(q[1])}`).join(" ");
  const over = `<g id="${p}-cursor" data-level="${f4(lv0)}" data-path="${pathAttr}" transform="translate(${f(cx)} ${f(cy)})">${cursor}</g>`;

  const anchors = {
    top: at(o, FU, 0, FZ1 + 14), center: at(o, 0, 0, 60), ground: at(o), start: at(o, U0, 0, H0), end: at(o, U0 + L, 0, H1),
    cursor: [f(cx), f(cy - 16)], flag: applyM(FLm, 26, 14), sign: at(o, SU, SV, 44),
  };
  return {
    svg: shell(p, o, opts, { solid: s, over, wire: [[U0, U0 + L, V0, V1, 0, H1]], center: anchors.center, glowR: 160, k: K }),
    anchors: scaleAnchors(o, K, anchors),
  };
}

// =====================================================================================
// 手套箱 gloveBox — 实验室手套箱：墨灰金属底柜 + 上半深色烟玻璃罩（看不见里面），罩子 +v 面两只圆形手套口，各垂下一只黑色橡胶手套；
//   +u 侧挂一个小传递舱（"取件口"），口在它的 +v 面：方窗 + 可翻的小盖（盖上贴小签 tag，默认 "ACL"）；open 时盖子翻下，口内露出一张小纸（= 解密结果）；
//   罩顶一盏小指示灯；底柜正面白底铭牌（label，默认 "FHE"）。
// 约 200×120×150（加传递舱向 +u 伸出约 40；指示灯顶约 166）。原点 = 箱底中心。
// opts: scale, hatch="closed"|"open", lamp="green"|"red"|"off"（attacker 默认 red，其余 green）, label="FHE", tag="ACL"（盖上小签，"" 不画）,
//   paper="明文"（取件口里那张纸上的字）
// 状态：normal 墨灰 + 绿灯；attacker 红灯 + 玻璃罩红色描边；broken 取件口位置红虚线框 + 红叉（= 没配 ACL），整件不变虚（ID-wire 为空，用 KITX33.hatchBad）。
// 可动：ID-hatch（盖子：层 ID-hatch-c 合上 / ID-hatch-o 翻开 + ID-paper 小纸，KITX33.hatch）, ID-lamp（层 ID-lamp-green / -red，KITX33.lamp）,
//   ID-hatch-bad（KITX33.hatchBad）, ID-glove-0 / -1（手套，KITX33.gloves 晃动；运行时改写 transform）
// anchors: top, center, ground, hatch（取件口中心）, paper（翻开后小纸中心）, gloves（两只手套口中点）, lamp, label
// =====================================================================================
export function gloveBox(o, opts = {}) {
  const p = opts.id ?? "glovebox", K = opts.scale ?? 1, st = opts.state ?? "normal", atk = st === "attacker", brk = st === "broken";
  const open = opts.hatch === "open";
  const lamp0 = opts.lamp ?? (atk ? "red" : "green");
  const label = opts.label ?? "FHE", tag = opts.tag ?? "ACL", paperT = opts.paper ?? "明文";
  const U0 = -100, U1 = 100, V0 = -60, V1 = 60, ZC = 72, ZT = 150;
  let s = contactShadow(o, 140, 90, 10, 0);

  // ---- feet + cabinet
  for (const [u, v] of [[U0 + 12, V1 - 10], [U1 - 12, V1 - 10], [U0 + 12, V0 + 10]]) s += box(o, u - 6, u + 6, v - 6, v + 6, 0, 8, M.steel, 1);
  s += box(o, U0, U1, V0, V1, 8, ZC, CAB, 1.8);
  const CFm = frameV(o, U0, V1, ZC);
  let cf = `<path d="M${U1 - U0 - 10} 8V${ZC - 16}" stroke="${lighten(CAB.s, 0.12)}" stroke-width="1.2"/>` +
    [0, 1].map((i) => `<rect x="${14 + i * 90}" y="10" width="${78}" height="${ZC - 28}" rx="3" fill="none" stroke="${lighten(CAB.s, 0.14)}" stroke-width="1.3"/><rect x="${44 + i * 90}" y="${ZC / 2 - 9}" width="18" height="5" rx="2" fill="${M.chrome.s}"/>`).join("");
  cf += `<rect x="64" y="${ZC - 44}" width="72" height="24" rx="3" fill="#ffffff" stroke="${TEAL}" stroke-width="1.8"/>` +
    txt(100, ZC - 26.5, label, { id: `${p}-label-t`, size: 15, anchor: "middle", fill: "#17607a" });
  s += G_(matStr(CFm), cf);
  // cabinet top rim
  s += box(o, U0 - 4, U1 + 4, V0 - 4, V1 + 4, ZC, ZC + 6, M.steelLight, 1.2);

  // ---- smoked glass hood: slanted front (top recedes 26 toward −v)
  const HV1 = V1 - 4, HV1t = V1 - 30, Z0 = ZC + 6;
  const hoodStroke = atk ? RED : GLASS_D.st, hsw = atk ? 3 : 1.6;
  const A = (u, v, z) => at(o, u, v, z);
  // −u side (trapezoid)
  s += `<polygon points="${pts([A(U0, V0, Z0), A(U0, HV1, Z0), A(U0, HV1t, ZT), A(U0, V0, ZT)])}" fill="${GLASS_D.f}" stroke="${hoodStroke}" stroke-width="${hsw}" stroke-linejoin="round"/>`;
  // top
  s += `<polygon points="${pts([A(U0, V0, ZT), A(U1, V0, ZT), A(U1, HV1t, ZT), A(U0, HV1t, ZT)])}" fill="${GLASS_D.t}" stroke="${hoodStroke}" stroke-width="${hsw}" stroke-linejoin="round"/>`;
  // slanted front
  const front = [A(U0, HV1, Z0), A(U1, HV1, Z0), A(U1, HV1t, ZT), A(U0, HV1t, ZT)];
  s += `<polygon points="${pts(front)}" fill="${GLASS_D.s}" stroke="${hoodStroke}" stroke-width="${hsw}" stroke-linejoin="round"/>`;
  // glass sheen streaks
  for (const [u0, u1] of [[U0 + 22, U0 + 40], [U0 + 50, U0 + 58]])
    s += `<polygon points="${pts([A(u0, HV1, Z0 + 10), A(u1, HV1, Z0 + 10), A(u1 + 14, HV1t, ZT - 6), A(u0 + 14, HV1t, ZT - 6)])}" fill="#ffffff" opacity="0.10"/>`;
  // hood frame edge
  s += line3(o, [[U0, HV1, Z0], [U1, HV1, Z0]], "#8b9199", 3);

  // ---- glove ports on the slanted front + hanging gloves
  const slant = (u, q) => [u, HV1 + (HV1t - HV1) * q, Z0 + (ZT - Z0) * q];   // q 0..1 up the slant
  const ports = [-45, 45].map((u) => slant(u, 0.42));
  const gloveCenters = [];
  ports.forEach(([u, v, z], i) => {
    // port ring (drawn in the v-plane, slightly flattened — reads fine on the slant)
    s += G_(faceV(o, u, v + 1, z), `<ellipse cx="0" cy="0" rx="22" ry="20" fill="#191c20" stroke="#9aa0a8" stroke-width="3.2"/><ellipse cx="0" cy="0" rx="15" ry="13.5" fill="#0d0f12"/>`);
    // glove: cuff out of the port, hanging down in front of the cabinet (v plane in front of the hood)
    const gv = V1 + 8, gz = z - 4;
    const Gm = frameV(o, u, gv, gz);
    const glove = `<path d="M-13 -6Q-15 14 -12 30L-15 44Q-17 52 -11 52L-9 40L-7 58Q-6 63 -2 62L-1 44L1 63Q3 67 6 63L6 44L9 60Q12 63 13 58L12 40Q15 30 13 -6Z" fill="#1f2124" stroke="#050506" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M-10 4Q-9 20 -7 30" stroke="#3c3f44" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="-15" y="-8" width="30" height="8" rx="3" fill="#2c2f33" stroke="#050506" stroke-width="1.2"/>`;
    s += G_(matStr(Gm), `<g id="${p}-glove-${i}" data-a="0" transform="rotate(0)">${glove}</g>`);
    gloveCenters.push(applyM(Gm, 0, 20));
  });

  // ---- lamp on the hood top (−u back corner)
  const LU = U0 + 24, LV = V0 + 20;
  s += cyl(o, LU, LV, 9, ZT, ZT + 6, M.steel, { seg: 20, sw: 1 });
  const [lx, ly] = at(o, LU, LV, ZT + 12);
  const lampG = (c, fill, glowC, on) => `<g id="${p}-lamp-${c}" opacity="${on ? 1 : 0}"><circle cx="${f(lx)}" cy="${f(ly)}" r="16" fill="${glowC}" opacity="0.35"/><circle cx="${f(lx)}" cy="${f(ly)}" r="8" fill="${fill}" stroke="#ffffff" stroke-width="1.4"/></g>`;
  s += `<g id="${p}-lamp"><circle cx="${f(lx)}" cy="${f(ly)}" r="8" fill="#5a5e65" stroke="#2a2d31" stroke-width="1.2"/>` +
    lampG("green", "#2bd46f", "#7df0a8", lamp0 === "green") + lampG("red", "#ff4a3d", "#ff9a8f", lamp0 === "red") + `</g>`;

  // ---- pass-through box ("取件口") on the +u side; its opening faces +v
  const PU0 = U1, PU1 = U1 + 44, PV0 = 0, PV1 = 52, PZ0 = 70, PZ1 = 118;
  s += box(o, PU0, PU1, PV0, PV1, PZ0 - 4, PZ1, M.steelLight, 1.4);
  const W = PU1 - PU0, H = PZ1 - PZ0 + 4;
  const Pm = frameV(o, PU0, PV1, PZ1);
  const wx0 = 8, wx1 = W - 8, wy0 = 8, wy1 = H - 10;
  let pf = `<rect x="${wx0 - 2}" y="${wy0 - 2}" width="${wx1 - wx0 + 4}" height="${wy1 - wy0 + 4}" rx="2" fill="#2a2d31"/>` +
    `<rect x="${wx0}" y="${wy0}" width="${wx1 - wx0}" height="${wy1 - wy0}" fill="#14171a"/>`;
  // paper inside (shown when open)
  pf += `<g id="${p}-paper" opacity="${open ? 1 : 0}"><rect x="${wx0 + 4}" y="${wy0 + 6}" width="${wx1 - wx0 - 8}" height="${wy1 - wy0 - 10}" rx="1.5" fill="#fffdf8" stroke="#b8b0a1" stroke-width="0.8"/>` +
    txt(W / 2, wy0 + 20, paperT, { id: `${p}-paper-t`, size: 8.5, anchor: "middle", fill: C.ink }) +
    `<path d="M${wx0 + 8} ${wy0 + 26}H${wx1 - 8}M${wx0 + 8} ${wy0 + 31}H${wx1 - 12}" stroke="#a9aeb5" stroke-width="1.1"/></g>`;
  // closed lid
  const lid = (y0) => `<rect x="${wx0 - 3}" y="${y0}" width="${wx1 - wx0 + 6}" height="${wy1 - wy0 + 6}" rx="2.5" fill="${M.chrome.f}" stroke="${M.chrome.st}" stroke-width="1.3"/>` +
    `<rect x="${W / 2 - 6}" y="${y0 + 3}" width="12" height="3.2" rx="1.4" fill="${M.steel.f}"/>` +
    (tag ? `<rect x="${wx0 + 1}" y="${y0 + 12}" width="${wx1 - wx0 - 2}" height="14" rx="2" fill="#fff6c8" stroke="#a87612" stroke-width="1"/>` +
      txt(W / 2, y0 + 22.5, tag, { size: 9, anchor: "middle", fill: "#5a3a06" }) : "");
  pf += `<g id="${p}-hatch" data-open="${open ? 1 : 0}"><g id="${p}-hatch-c" opacity="${open ? 0 : 1}">${lid(wy0 - 3)}</g>`;
  // open lid: flipped down below the window, seen edge-on-ish (squashed)
  pf += `<g id="${p}-hatch-o" opacity="${open ? 1 : 0}"><g transform="translate(0 ${wy1 + 3}) scale(1 0.32)">${lid(0)}</g>` +
    `<path d="M${wx0 - 3} ${wy1 + 3}H${wx1 + 3}" stroke="${M.chrome.st}" stroke-width="1.4"/></g></g>`;
  pf += badFrame(`${p}-hatch-bad`, wx0 - 6, wy0 - 6, wx1 + 6, wy1 + 6, brk);
  s += G_(matStr(Pm), pf);

  const anchors = {
    top: at(o, LU, LV, ZT + 30), center: at(o, 0, 0, 90), ground: at(o), hatch: applyM(Pm, W / 2, (wy0 + wy1) / 2), paper: applyM(Pm, W / 2, (wy0 + wy1) / 2),
    gloves: [f((gloveCenters[0][0] + gloveCenters[1][0]) / 2), f((gloveCenters[0][1] + gloveCenters[1][1]) / 2)], lamp: [f(lx), f(ly)], label: applyM(CFm, 100, ZC - 32),
  };
  return {
    svg: shell(p, o, opts, { solid: s, wire: [], ghost: 1, badge: false, center: anchors.center, glowR: 130, k: K }),
    anchors: scaleAnchors(o, K, anchors),
  };
}

export const CATALOG_EXT = { bondingRamp, gloveBox };
/** runtime-ext.js contents — inline after iso.runtimeJs() (and other chapters' runtime-ext) */
export const runtimeExtJs = () => fs.readFileSync(new URL("./runtime-ext.js", import.meta.url), "utf8");
