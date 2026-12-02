// objects-ext.mjs — 第 31 集（模块化安全）补充拟物物件，与 kit/objects.mjs 同一投影、同一接口
// 每个物件：objName(origin, opts) → { svg, anchors }
//   origin = 世界坐标 {u, v}（iso.G(X,Y) 换算）；opts.id = id 前缀；opts.state = "normal" | "broken" | "attacker"
//   opts.glow = true 时脚下绿色地光；opts.scale = 以地面原点等比缩放（anchors 已换算）
// DOM 结构与 kit 相同：<g id=ID> → ID-glow / ID-solid / ID-wire，KIT.grow 直接可用；另有一层 ID-mv（整件包一层）。
//   两个物件都不用 kit 的大红叉：escapeHatch 的 ID-x 是"手轮卡死"标记（KITX31.hatchStuck），noticeBoard 的坏行用 KITX31.boardBad。
//   ID-wire 为空，不要用 KIT.broke。
// 动画助手在 runtime-ext.js（window.KITX31，并以不覆盖的方式合并进 window.KITX），用 runtimeExtJs() 内联在 kit 的 runtimeJs() 之后。
// 只用确定性逻辑：无 Math.random、无 Date。
import fs from "node:fs";
import {
  U, V, Z, CE, f, f4, at, M, C, lighten, darken,
  frameV, frameTop, matStr, applyM, faceV, faceTop,
  box, cyl,
  glow, contactShadow, wireSvg, badgeSvg,
} from "../../kit/iso.mjs";

const FONT = `font-family="Noto Sans SC, sans-serif"`;
const MONO = `font-family="JetBrains Mono, monospace"`;
const G_ = (tr, inner, extra = "") => `<g transform="${tr}" ${extra}>${inner}</g>`;
const txt = (x, y, s, o = {}) =>
  `<text ${o.id ? `id="${o.id}"` : ""} x="${f(x)}" y="${f(y)}" ${o.mono ? MONO : FONT} font-size="${o.size ?? 20}" font-weight="${o.weight ?? 900}" fill="${o.fill ?? C.ink}" text-anchor="${o.anchor ?? "start"}" ${o.extra ?? ""}>${s}</text>`;
const isAscii = (s) => /^[\x00-\x7f]*$/.test(String(s));
function shell(p, o, opts, s) {
  const st = opts.state ?? "normal", broken = st === "broken";
  const glowOn = (opts.glow ?? s.glowDefault ?? false) && !broken && st !== "attacker";
  const [ox, oy] = at(o);
  const glowSvg = s.glowR ? `<g id="${p}-glow" opacity="${glowOn ? 1 : 0}">${glow(p + "-gl", s.glowAt ?? o, s.glowR)}</g>` : "";
  const k = s.k ?? 1, sc0 = k !== 1 ? `<g transform="translate(${f(ox)} ${f(oy)}) scale(${f4(k)}) translate(${f(-ox)} ${f(-oy)})">` : "", sc1 = k !== 1 ? "</g>" : "";
  return `<g id="${p}" class="kobj" data-ox="${f(ox)}" data-oy="${f(oy)}" data-state="${st}" data-k="${f4(k)}" ${s.attrs ?? ""}><g id="${p}-mv" data-k="${f4(k)}">${sc0}${s.under ?? ""}${glowSvg}${s.shadow ?? ""}
  <g id="${p}-solid">${s.solid}</g>
  ${wireSvg(p + "-wire", o, [], { opacity: 0 })}${s.over ?? ""}${sc1}</g></g>`;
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
const RED = "#e0453a", TEAL = "#2aa3c9";

// materials
const IRON = { f: "#5d636b", s: "#474c53", t: "#7a8089", st: "#22252a" };
const IRON_D = { f: "#4a4f56", s: "#383c42", t: "#646a72", st: "#1a1c1f" };
const POST = { f: "#3a3d43", s: "#2a2d32", t: "#50545b", st: "#121316" };
const SCREEN = { f: "#1d2226", s: "#121619", t: "#30373d", st: "#06080a" };
const WHITE = { f: "#f6f3ec", s: "#e3ddd1", t: "#fdfcf9", st: "#5a5e65" };

// =====================================================================================
// 逃生舱门 escapeHatch — 地面上一圈铸铁舱口座（直径约 124，高 20，顶面一圈螺栓），上面一扇圆形厚钢舱盖（半径 54、厚 7），
//   盖顶中心一只三辐手轮（立在短轴上）；舱盖后沿（−v）一只铰链座，开启时舱盖绕铰链向后掀起，露出黑色井口和梯级；
//   舱座前沿（+v）一块小铭牌（白底青蓝边，label）。墨灰钢 + 青蓝铭牌边。
// opts: label="强制退出"（铭牌字）, open=false（true = 舱盖掀起约 70°）, stuck=false（手轮上红虚线框 + 红叉 = 转不动；broken 默认 true）
// 状态：normal 墨灰钢；attacker 铭牌红边红字；broken = stuck（手轮卡死），整件不变虚。
// 可动：ID-lid（舱盖，绕后沿铰链转，KITX31.hatchOpen；里面每层 data-n 为法向偏移，运行时重写 transform）,
//   ID-wheel（手轮，KITX31.hatchSpin / hatchJam）, ID-x（红虚线框 + 红叉，KITX31.hatchStuck；按舱盖关着的位置画）, ID-plate-t（铭牌字，KITX31.hatchLabel）
// anchors: top, center, ground, hinge（铰链）, wheel（手轮中心）, plate（铭牌）, hole（井口中心）
// =====================================================================================
export function escapeHatch(o, opts = {}) {
  const p = opts.id ?? "hatch", K = opts.scale ?? 1, st = opts.state ?? "normal", atk = st === "attacker", brk = st === "broken";
  const label = opts.label ?? "强制退出";
  const stuck = opts.stuck ?? brk;
  const A0 = opts.open ? 70 : 0;
  const ZB = 20, R0 = 62, LR = 54, LT = 7, HV = -LR;     // base top, base radius, lid radius / thickness, hinge v
  let s = contactShadow(o, 76, 70);

  // ---- base collar + flange
  s += cyl(o, 0, 0, R0, 0, 13, IRON_D, { seg: 44, sw: 1.6 });
  s += cyl(o, 0, 0, R0 - 4, 13, ZB, IRON, { seg: 44, sw: 1.4 });
  // top ring: bolts, dark well with rungs
  let ring = `<circle cx="0" cy="0" r="${R0 - 6}" fill="none" stroke="${lighten(IRON.t, 0.12)}" stroke-width="1.2"/>`;
  for (let i = 0; i < 10; i++) { const a = (i * 36 + 18) * Math.PI / 180; ring += `<circle cx="${f((R0 - 9) * Math.cos(a))}" cy="${f((R0 - 9) * Math.sin(a))}" r="2.4" fill="${lighten(IRON.t, 0.25)}" stroke="${IRON.st}" stroke-width="0.8"/>`; }
  ring += `<circle cx="0" cy="0" r="46" fill="#14171a" stroke="${IRON.st}" stroke-width="1.6"/><circle cx="0" cy="0" r="40" fill="#0b0d0f"/>`;
  ring += [-18, -4, 10, 24].map((y) => `<path d="M-14 ${y}H14" stroke="#5d636b" stroke-width="3" stroke-linecap="round"/>`).join("") +
    `<path d="M-14 -26V32M14 -26V32" stroke="#4a4f56" stroke-width="2.4" stroke-linecap="round"/>`;
  s += G_(faceTop(o, 0, 0, ZB + 0.1), ring);
  // hinge block at the back edge
  s += box(o, -18, 18, HV - 10, HV + 2, ZB - 4, ZB + 6, IRON_D, 1.2);
  s += cyl(o, -12, HV - 4, 4, ZB + 6, ZB + 9, M.chrome, { seg: 14, sw: 0.8 }) + cyl(o, 12, HV - 4, 4, ZB + 6, ZB + 9, M.chrome, { seg: 14, sw: 0.8 });

  // ---- lid: layers in the tilted plane through the hinge; local x → +u, local y → toward +v (front), disc centre (0, LR)
  const [hx, hy] = at(o, 0, HV, ZB);
  const lidM = (a, n) => {
    const r = a * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
    const ax = c * V[0] + sn * Z[0], ay = c * V[1] + sn * Z[1];              // y axis: cos·V + sin·Z  (Z = [0, −CE])
    const nx = -sn * V[0] + c * Z[0], ny = -sn * V[1] + c * Z[1];                         // normal: −sin·V + cos·Z
    return [U[0], U[1], ax, ay, hx + nx * n, hy + ny * n];
  };
  const layer = (n, inner, extra = "") => `<g data-n="${n}" transform="${matStr(lidM(A0, n))}" ${extra}>${inner}</g>`;
  let lid = "";
  for (let n = 0; n < LT; n += 1.5) lid += layer(n, `<circle cx="0" cy="${LR}" r="${LR}" fill="${n === 0 ? IRON_D.st : IRON_D.s}" stroke="${IRON_D.st}" stroke-width="1"/>`);
  // top face with rim ring and rivets
  let top = `<circle cx="0" cy="${LR}" r="${LR}" fill="${IRON.t}" stroke="${IRON.st}" stroke-width="1.6"/><circle cx="0" cy="${LR}" r="${LR - 7}" fill="${IRON.f}" stroke="${darken(IRON.f, 0.2)}" stroke-width="1"/>`;
  for (let i = 0; i < 8; i++) { const a = (i * 45) * Math.PI / 180; top += `<circle cx="${f((LR - 3.5) * Math.cos(a))}" cy="${f(LR + (LR - 3.5) * Math.sin(a))}" r="1.8" fill="${lighten(IRON.t, 0.3)}"/>`; }
  top += `<path d="M-22 ${LR * 2 - 6}Q0 ${LR * 2 - 1} 22 ${LR * 2 - 6}" stroke="${lighten(IRON.t, 0.2)}" stroke-width="2" fill="none"/>`;
  // wheel axle stack + three-spoke hand wheel (raised 12 above the lid top)
  let axle = "";
  for (let n = LT; n < LT + 12; n += 1.5) axle += layer(n, `<circle cx="0" cy="${LR}" r="5" fill="${M.chrome.s}" stroke="${M.chrome.st}" stroke-width="0.8"/>`);
  let wh = `<circle cx="0" cy="${LR}" r="26" fill="none" stroke="${IRON.st}" stroke-width="7"/><circle cx="0" cy="${LR}" r="26" fill="none" stroke="${M.chrome.f}" stroke-width="4.4"/>`;
  for (let i = 0; i < 3; i++) wh += `<path d="M0 ${LR}L0 ${LR - 25}" transform="rotate(${i * 120} 0 ${LR})" stroke="${IRON.st}" stroke-width="5.4" stroke-linecap="round"/><path d="M0 ${LR}L0 ${LR - 25}" transform="rotate(${i * 120} 0 ${LR})" stroke="${M.chrome.s}" stroke-width="3" stroke-linecap="round"/>`;
  wh += `<circle cx="0" cy="${LR - 26}" r="3.6" fill="${RED}" stroke="#7a1d16" stroke-width="0.8"/>`;   // knob, shows rotation
  wh += `<circle cx="0" cy="${LR}" r="7" fill="${M.chrome.t}" stroke="${IRON.st}" stroke-width="1.2"/><circle cx="0" cy="${LR}" r="2.4" fill="${IRON.st}"/>`;
  const wheel = layer(LT + 12, `<g id="${p}-wheel" data-a="0" data-cy="${LR}">${wh}</g>`);
  // underside (shown when the lid is tilted past ~35°, top face then faces away)
  const under = layer(0, `<circle cx="0" cy="${LR}" r="${LR}" fill="${IRON_D.s}" stroke="${IRON_D.st}" stroke-width="1.6"/><circle cx="0" cy="${LR}" r="${LR - 8}" fill="none" stroke="#2b2e33" stroke-width="5"/>` +
    `<path d="M-30 ${LR}H30M0 ${LR - 30}V${LR + 30}" stroke="${IRON_D.f}" stroke-width="6" stroke-linecap="round"/>`);
  const flip = A0 > 35;
  lid += `<g class="hl-top" opacity="${flip ? 0 : 1}">${layer(LT, top)}</g>` +
    `<g class="hl-upw" opacity="${flip ? 0 : 1}">${axle}${wheel}</g>` +
    `<g class="hl-dng" opacity="${flip ? 1 : 0}">${under}</g>`;
  s += `<g id="${p}-lid" data-a="${A0}" data-hx="${f(hx)}" data-hy="${f(hy)}">${lid}</g>`;

  // ---- nameplate stand at the front
  const pc = atk ? RED : TEAL;
  s += box(o, -36, 36, R0 - 4, R0 + 4, 0, 17, IRON_D, 1.2);
  const PLm = frameV(o, -36, R0 + 4, 17);
  s += G_(matStr(PLm), `<rect x="3" y="2" width="66" height="13" rx="2" fill="#ffffff" stroke="${pc}" stroke-width="1.8"/>` +
    txt(36, 12.4, label, { id: `${p}-plate-t`, size: isAscii(label) ? 9 : 9.5, anchor: "middle", fill: atk ? RED : "#17607a", mono: isAscii(label) }));

  // ---- stuck mark: red dashed ring round the wheel (top plane, lid closed) + small red X badge
  const wz = ZB + LT + 12, [wx, wy] = at(o, 0, 0, wz);
  const over = `<g id="${p}-x" opacity="${stuck ? 1 : 0}">` +
    G_(faceTop(o, 0, 0, wz), `<circle cx="0" cy="0" r="34" fill="rgba(224,69,58,0.10)" stroke="${RED}" stroke-width="3" stroke-dasharray="7 4"/>`) +
    badgeSvg(`${p}-xb`, [wx + 30, wy - 16], 11, 1) + `</g>`;

  const anchors = {
    top: at(o, 0, 0, wz + 14), center: at(o, 0, 0, ZB), ground: at(o), hinge: [hx, hy], wheel: [wx, wy],
    plate: applyM(PLm, 36, 8), hole: at(o, 0, 0, ZB),
  };
  return {
    svg: shell(p, o, opts, { solid: s, over, glowDefault: false, glowR: 80, k: K }),
    anchors: scaleAnchors(o, K, anchors),
  };
}

// =====================================================================================
// 电子公告牌 noticeBoard — 两根墨色立柱夹着一块横向黑色 LED 屏（约 192×20×110，屏面朝 +v），屏上 rows 行青蓝点阵字
//   （左栏字段名、右栏数值，点阵网格压在字上）；顶上一条白底青蓝框小标题条（title）。约 212×24×186。
// opts: title="公告牌", rows=[["余额","1,000"],["授权","0"],["价格","1.00"]]（最多 3 行；可写第三项 = 被篡改后显示的值，默认同原值）,
//   bad=[下标]（这些行开局就是红色篡改层）
// 状态：normal 墨色 + 青蓝字；attacker 标题条红框红字；broken = 全部行红（bad 全开），整件不变虚。
// 可动：ID-row-i（第 i 行正常层；字 ID-row-i-k / ID-row-i-v，KITX31.boardRow 换内容）, ID-row-i-bad（红色替换层；字 ID-row-i-bv，KITX31.boardBad）,
//   ID-title-t（标题字，KITX31.boardTitle）
// anchors: top, center, screen（屏面中心）, ground, title（标题条中心）, rows[]（每行数值处）
// =====================================================================================
export function noticeBoard(o, opts = {}) {
  const p = opts.id ?? "board", K = opts.scale ?? 1, st = opts.state ?? "normal", atk = st === "attacker", brk = st === "broken";
  const title = opts.title ?? "公告牌";
  const rows = (opts.rows ?? [["余额", "1,000"], ["授权", "0"], ["价格", "1.00"]]).slice(0, 3);
  const bad = new Set(brk ? rows.map((_, i) => i) : opts.bad ?? []);
  const SU = 96, SV0 = -10, SV1 = 10, SZ0 = 54, SZ1 = 164, PU0 = 96, PU1 = 106, TZ0 = 168, TZ1 = 188;
  let s = contactShadow(o, 130, 34);

  // ---- feet + posts (back to front order: −u post first is fine, both are behind the screen face)
  for (const [u0, u1] of [[-PU1, -PU0], [PU0, PU1]]) {
    s += box(o, u0 - 6, u1 + 6, -14, 14, 0, 6, POST, 1.2);
    s += box(o, u0, u1, -5, 5, 6, TZ1 - 2, POST, 1.4);
  }
  // ---- screen box
  s += box(o, -SU, SU, SV0, SV1, SZ0, SZ1, SCREEN, 1.8);
  const SW = SU * 2, SH = SZ1 - SZ0, Sm = frameV(o, -SU, SV1, SZ1);
  const rowH = (SH - 16) / 3, ry = (i) => 8 + rowH * i + rowH / 2;
  let face = `<defs><pattern id="${p}-dots" width="3.2" height="3.2" patternUnits="userSpaceOnUse"><path d="M0 0H3.2M0 0V3.2" stroke="#0b0e10" stroke-width="0.9"/></pattern></defs>` +
    `<rect x="4" y="4" width="${SW - 8}" height="${SH - 8}" rx="2" fill="#0c1012" stroke="#2f363c" stroke-width="1.2"/>`;
  rows.forEach((r, i) => {
    const [k, v] = r, bv = r[2] ?? v, y = ry(i);
    if (i) face += `<path d="M10 ${f(8 + rowH * i)}H${SW - 10}" stroke="#20272c" stroke-width="1"/>`;
    face += `<g id="${p}-row-${i}" opacity="${bad.has(i) ? 0 : 1}">` +
      txt(14, y + 7, k, { id: `${p}-row-${i}-k`, size: 19, fill: "#4fd3f0", mono: isAscii(k) }) +
      txt(SW - 14, y + 7, v, { id: `${p}-row-${i}-v`, size: 21, fill: "#7fe6ff", anchor: "end", mono: isAscii(v) }) + `</g>`;
    face += `<g id="${p}-row-${i}-bad" opacity="${bad.has(i) ? 1 : 0}"><rect x="8" y="${f(y - rowH / 2 + 2)}" width="${SW - 16}" height="${f(rowH - 4)}" rx="2" fill="#3a1412"/>` +
      txt(14, y + 7, k, { size: 19, fill: "#ff8a7e", mono: isAscii(k) }) +
      txt(SW - 14, y + 7, bv, { id: `${p}-row-${i}-bv`, size: 21, fill: "#ff5a4c", anchor: "end", mono: isAscii(bv) }) + `</g>`;
  });
  face += `<rect x="4" y="4" width="${SW - 8}" height="${SH - 8}" fill="url(#${p}-dots)" opacity="0.85"/>` +
    `<path d="M8 8H${SW * 0.45}" stroke="#ffffff" stroke-width="1.4" opacity="0.12"/>`;
  s += G_(matStr(Sm), face);
  // ---- title strip on top
  s += box(o, -72, 72, -4, 4, SZ1, TZ0, POST, 1);
  s += box(o, -78, 78, -5, 5, TZ0, TZ1, WHITE, 1.4);
  const Tm = frameV(o, -78, 5, TZ1), tc = atk ? RED : TEAL;
  s += G_(matStr(Tm), `<rect x="2.5" y="2.5" width="151" height="15" rx="2" fill="#ffffff" stroke="${tc}" stroke-width="2"/>` +
    txt(78, 14.6, title, { id: `${p}-title-t`, size: 12.5, anchor: "middle", fill: atk ? RED : "#17607a", mono: isAscii(title) }));

  const anchors = {
    top: at(o, 0, 0, TZ1 + 8), center: at(o, 0, 0, (SZ0 + SZ1) / 2), screen: applyM(Sm, SW / 2, SH / 2), ground: at(o),
    title: applyM(Tm, 78, 10), rows: rows.map((_, i) => applyM(Sm, SW - 50, ry(i))),
  };
  return {
    svg: shell(p, o, opts, { solid: s, glowDefault: false, glowR: 120, k: K }),
    anchors: scaleAnchors(o, K, anchors),
  };
}

export const CATALOG_EXT = { escapeHatch, noticeBoard };
/** runtime-ext.js contents — inline after iso.runtimeJs() (and other chapters' runtime-ext) */
export const runtimeExtJs = () => fs.readFileSync(new URL("./runtime-ext.js", import.meta.url), "utf8");
