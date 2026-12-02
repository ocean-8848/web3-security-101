// ep30/seg1「① 没毕业的钱」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.launchA（BRIEF）。
// 可用镜头（shared/layout.mjs 的 CAMS）：
//   wide         全景：A–F 前沿港 + 背后整条链上账本（seg1 L10–L11；seg6 L5–L7、L10–L13 + 结束卡）
//   A            分区全景
//   launchA      A 坡道 + 曲线资金 + 散户（seg1 起点 L0–L3）
//   heistA       A 前员工 + 特权钥匙 + 离职工牌 + 闪电贷柜台 + 曲线资金 + 点阵（seg1 L4–L6）
//   seamA        A 背后链段 + 焊缝环 ① + 曲线资金 + 题卡（seg1 L7–L14 终点；seg2 起点）
//   curveA       A 坡道特写 + 狙击机器人（seg2 L0–L4）
//   gradB        B 迁移传送带 + 两只池子 + 抢注者（seg2 L5–L12）
//   honeyB       B 新币售币机 + 挂锁 + 告示牌（seg2 L13–L16）
//   fixB         B 放大镜 + 多签表 + 时间锁 + 模拟关卡（seg2 L17–L21 终点；seg3 起点）
//   boxC         C 手套箱 + 密文信封 + ACL + 攻击者（seg3 L0–L7）
//   branchC      C 扳道器 vs 直管 + 油表（seg3 L8–L11）
//   kmsC         C 门限机柜 + 网关关卡 + 请求编号（seg3 L12–L16）
//   proofC       C 区块高度链 + 证明卡 + 阅卷机 + 两台模型机 + 权重哈希 + 沙漏（seg3 L17–L23 终点；seg4 起点）
//   fieldD       D 田垄热点 + GPU + 塔（seg4 L0–L3）
//   forgeD       D 云桶幽灵 + 拆开的热点 + 明文私钥 + 克隆排 + 安全芯片（seg4 L4–L7）
//   spoofD       D 红塔 + 插线板（seg4 L8）
//   econD        D 铸币机 + 国库 + 台秤（seg4 L9–L10）
//   defD         D 吊销列表 + 测距圆（田垄上）+ 骰子 + 质押金 + 罚没章（seg4 L11–L14 终点；seg5 起点）
//   tokenE       E 代币卡 + 护照 + 合规关卡 + 发行方 + 挂锁 + 公章（seg5 L0–L6）
//   poolE        E 借贷柜台 + 清算机器人 / 清算人（挡在关卡外）+ 坏账账本 + 存款人 + 天平（seg5 L7–L12）
//   custodyE     E 托管保险柜 + 储备审计 + 赎回权牌（seg5 L13–L14）
//   isoE         E 隔离池 + 熔断闸刀 + 白名单（seg5 L15–L16 终点；seg6 起点）
//   deskF        F 问询台 + 用户 + 比方角 + 接缝清单（seg6 L0–L4、L8–L9）
import { segInit, codeCard, codeRowY, ck, kw, evt, gtag, at, Wp, f } from "../../../kit/segbase.mjs";
import * as O from "../../../kit/objects.mjs";
import * as X from "../../kit-ext/objects-ext.mjs";
import * as E1 from "../../../ep01/kit-ext/objects-ext.mjs";
import * as E4 from "../../../ep04/kit-ext/objects-ext.mjs";
import * as E5 from "../../../ep05/kit-ext/objects-ext.mjs";
import * as E8 from "../../../ep08/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";
// ends static on CAMS.seamA

const S = segInit(import.meta.url, { cams: L.CAMS, ext: [E1, X] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;
const r1 = (n) => Math.round(n * 10) / 10;

// ---------------------------------------------------------------- 世界物件（put(key, 位置, 物件(位置, { id: key }))）
/** wrap-scale put for objects that ignore opts.scale (SEGBASE 常见坑 1): rescales every [x,y] anchor */
const putW = (key, o, r, k, dy = 0, extra = {}) => {
  const [gx, gy] = at(o);
  put(key, o, r, dy, { ...extra, wrap: (svg) => `<g transform="translate(${r1(gx)},${r1(gy)}) scale(${k}) translate(${r1(-gx)},${r1(-gy)})">${svg}</g>` });
  for (const n of Object.keys(A[key] || {})) {
    const p = A[key][n];
    if (Array.isArray(p) && p.length === 2 && typeof p[0] === "number") A[key][n] = [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k];
  }
};
const pt = (p) => `${r1(p[0])},${r1(p[1])}`;
const W3 = (o, du = 0, dv = 0, z = 0) => Wp(o.u + du, o.v + dv, z);

// visitor route (teal dashed, v = 0) + zone plaques (flat ground plates)
add({ u: 0, v: -2000 }, `<path d="M${pt(W3(L.routeAt(L.ROUTE_U[0])))} L${pt(W3(L.routeAt(L.ROUTE_U[1])))}" stroke="#2aa3c9" stroke-width="5" stroke-dasharray="22 14" fill="none" opacity="0.55"/>`, -4000);
const plaque = (o) => `<polygon points="${[[-120, -26], [120, -26], [120, 26], [-120, 26]].map(([du, dv]) => pt(W3(o, du, dv))).join(" ")}" fill="#f8f5f0" stroke="#2aa3c9" stroke-width="3"/>`;
for (const o of [L.A_TAG, L.B_TAG, L.C_TAG, L.D_TAG, L.E_TAG, L.F_TAG]) add(o, plaque(o), -200);

// A 发射台 hero
put("ramp", L.A_RAMP, X.bondingRamp(L.A_RAMP, { id: "ramp", level: 0.1 }));
putW("safe", L.A_SAFE, O.safe(L.A_SAFE, { id: "safe", gold: true, plate: "曲线资金" }), 0.6);
L.A_BUYERS.forEach((q, i) => put("b" + i, q, O.person(q, { id: "b" + i, scale: q.scale })));
// 特权角
put("staff", L.A_STAFF, O.person(L.A_STAFF, { id: "staff", role: "engineer", color: "#9a9ea5", scale: 0.45 }));
{ // badge hook post (native SVG) + keycard "离职"
  const b = L.A_BADGE, p0 = W3(b, 0, -14, 0), p1 = W3(b, 0, -14, 100), p2 = W3(b, 0, 0, 100);
  add(b, `<path d="M${pt(p0)} L${pt(p1)} L${pt(p2)}" stroke="#5d636b" stroke-width="5" fill="none" stroke-linecap="round"/>`, -2);
}
put("badge", L.A_BADGE, E5.keycard(L.A_BADGE, { id: "badge", blank: true, scale: 0.9, z: 40 }));
putW("fd", L.A_FLASH, E1.flashDesk(L.A_FLASH, { id: "fd", gold: false }), 0.55);
// the key moves (held → safe door): an outer mover <g id="keymv"> around the brass and the red key
const [kx, ky] = at(L.A_KEY), kk = 0.6;
const kWrap = (svg) => `<g transform="translate(${r1(kx)},${r1(ky)}) scale(${kk}) translate(${r1(-kx)},${r1(-ky)})">${svg}</g>`;
const keyN = O.key(L.A_KEY, { id: "keyN" }), keyR = O.key(L.A_KEY, { id: "keyR", state: "attacker" });
add(L.A_KEY, `<g id="keymv">${kWrap(keyN.svg)}${S.hid("keyRw", kWrap(keyR.svg))}</g>`, 30);
// pipe safe → seam ①, ledger chain behind every hall + joins
put("pipeA", L.PIPES.A.o, E1.pipe(L.PIPES.A.o, { id: "pipeA", pts: L.PIPES.A.pts }), -30);
const CH = ["A", "B", "C", "D", "E", "F"];
CH.forEach((z) => putW("ch" + z, L.CHAINS[z], O.chain(L.CHAINS[z], { id: "ch" + z, n: 3 }), 0.5));
const chainPts = []; CH.forEach((z) => { const c = L.CHAINS[z]; chainPts.push(W3(c, -115, 0, 25), W3(c, 115, 0, 25)); });
const joins = CH.slice(0, -1).map((z, i) => `M${pt(W3(L.CHAINS[z], 115, 0, 25))} L${pt(W3(L.CHAINS[CH[i + 1]], -115, 0, 25))}`).join(" ");
add({ u: 0, v: -3000 }, `<path d="${joins}" stroke="#5d636b" stroke-width="7" stroke-dasharray="16 7" fill="none"/>`, -3000);
add({ u: 0, v: -900 }, S.hid("chainHi", `<polyline points="${chainPts.map(pt).join(" ")}" stroke="#2aa3c9" stroke-width="44" stroke-linejoin="round" fill="none" opacity="0.45"/>`), 4000);
// weld ring ① (vertical ring around the pipe end, v–z plane), red dashed, hidden until L12
{
  const s = L.SEAMS.A, ring = []; for (let i = 0; i <= 36; i++) { const a = (i / 36) * Math.PI * 2; ring.push(W3(s, 0, 62 * Math.cos(a), 60 + 62 * Math.sin(a))); }
  add(s, S.hid("seam1", `<polyline points="${ring.map(pt).join(" ")}" fill="none" stroke="#e0453a" stroke-width="10" stroke-dasharray="16 9"/>`), 60);
}
// other halls (seen only in the wide shot): one recognisable hero each
put("poolB", L.B_POOL, E8.ammPool(L.B_POOL, { id: "poolB", scale: 0.6 }));
put("boxC", L.C_BOX, X.gloveBox(L.C_BOX, { id: "boxC" }));
L.D_HOTSPOTS.forEach((q, i) => putW("hs" + i, q, O.rpc(q, { id: "hs" + i }), 0.5));
put("tcE", L.E_POOL, E4.tellerCounter(L.E_POOL, { id: "tcE", scale: 0.55 }));
putW("deskF", L.F_DESK, O.desk(L.F_DESK, { id: "deskF" }), 0.7);

// coins / dot matrix (native SVG; GSAP moves them with x / y)
const coin = (id, p, rr = 9) => `<circle id="${id}" cx="${r1(p[0])}" cy="${r1(p[1])}" r="${rr}" fill="#e2b93b" stroke="#a87a12" stroke-width="2.5" opacity="0"/>`;
const buyCoins = L.A_BUYERS.map((q, i) => ({ id: "bc" + i, p: up(A["b" + i].top, 14) }));
const rampTo = (lv) => { const s0 = A.ramp.start, e0 = A.ramp.end; return [s0[0] + (e0[0] - s0[0]) * lv, s0[1] + (e0[1] - s0[1]) * lv * lv]; };
const safeTop = up(A.safe.top, 4), safeFront = A.safe.front ?? A.safe.center;
const potCoins = [0, 1, 2, 3].map((i) => ({ id: "pc" + i, p: [A.ramp.center[0] + i * 12 - 18, A.ramp.center[1] - 30] }));
const outCoins = [0, 1, 2, 3, 4].map((i) => ({ id: "oc" + i, p: [safeFront[0] + i * 10 - 20, safeFront[1] - 10 + (i % 2) * 8] }));
add({ u: 900, v: 900 }, [...buyCoins, ...potCoins, ...outCoins].map((c) => coin(c.id, c.p)).join(""), 5000);
const D0 = at(L.A_DOTS), dots = [];
for (let i = 0; i < 19; i++) { const c = i % 7, rw = Math.floor(i / 7); dots.push([D0[0] + c * 26, D0[1] - 30 + rw * 26]); }
add(L.A_DOTS, dots.map((p, i) => `<circle id="dt${i}" cx="${r1(p[0])}" cy="${r1(p[1])}" r="9" fill="#e2b93b" stroke="#a87a12" stroke-width="2" opacity="0"/>`).join(""), 400);
// red dashed boxes: badge (not revoked), key at the safe door (L8)
const box = (id, x0, y0, x1, y1) => S.hid(id, `<rect x="${r1(x0)}" y="${r1(y0)}" width="${r1(x1 - x0)}" height="${r1(y1 - y0)}" rx="6" fill="none" stroke="#e0453a" stroke-width="4" stroke-dasharray="10 6"/>`);
const [bx, by] = at(L.A_BADGE);
add(L.A_BADGE, box("badgeX", bx - 32, by - 120, bx + 32, by - 20), 50);
const keyDest = [safeFront[0] + 30, safeFront[1] + 40], kdx = keyDest[0] - kx, kdy = keyDest[1] - ky;
add(L.A_KEY, box("keyX", keyDest[0] - 52, keyDest[1] - 32, keyDest[0] + 86, keyDest[1] + 24), 900);

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
lb("lb-ramp", up(A.ramp.top, 6), "联合曲线", "lab-ink");
lb("lb-safe", up(A.safe.top, 8), "曲线资金", "lab-cs");
lb("lb-tagA", at(L.A_TAG), "A · 发射台", "lab-ink lab-sm", "c");
lb("lb-price", [A.ramp.end[0] + 30, A.ramp.end[1] + 40], "价格 ↑", "lab-cs lab-sm", "l");
lb("lb-flag", up(A.ramp.top, 6), "毕业", "lab-gs");
lb("lb-staff", up(A.staff.top, 6), "前员工", "lab-ink lab-sm");
lb("lb-key", [kx + 60, ky + 26], "特权提款", "lab-r lab-sm", "t");
lb("lb-badge", [bx + 40, by - 70], "离职 · 未收回", "lab-r lab-sm", "l");
lb("lb-fd", up(A.fd.top, 6), "闪电贷", "lab-cs lab-sm");
lb("lb-dots", [D0[0] + 78, D0[1] + 44], "约 190 万美元 · 事发时估值", "lab-r", "t");
lb("lb-crypto", up(W3(L.CHAINS.A, 0, 0, 60), 20), `密码学 ✓ ${gtag("解读")}`, "lab-cs");
lb("lb-perm", [keyDest[0] + 18, keyDest[1] + 30], "权限", "lab-r", "t");
lb("lb-seam", up(W3(L.SEAMS.A, 0, 0, 125), 4), "接缝", "lab-r");
// wide shot: the five halls light up in the order of L10
const mid = (o1, o2) => ({ u: (o1.u + o2.u) / 2, v: (o1.v + o2.v) / 2 });
lb("lz-C", at(L.C_TAG), "隐私计算<br>AI 证明", "lab-cs", "c");
lb("lz-D", at(L.D_TAG), "物理设备", "lab-cs", "c");
lb("lz-E", at(L.E_TAG), "合规资产", "lab-cs", "c");
lb("lz-AB", at(mid(L.A_TAG, L.B_TAG)), "发币平台", "lab-cs", "c");
lb("lz-chain", up(W3(L.CHAINS.C, 0, 0, 60), 30), "链上账本", "lab-ink");

// ---------------------------------------------------------------- 屏幕层卡片
const flagS = S.scr("launchA", A.ramp.flag ?? A.ramp.top);
S.curve("toB", [flagS[0] + 30, flagS[1]], [1700, 330], { color: "#2aa3c9" });
const fdS = S.scr("heistA", A.fd.pile ?? A.fd.top), curS = S.scr("heistA", A.ramp.end);
S.curve("fd2ramp", fdS, curS, { color: "#e0453a" });
S.curve("safe2staff", S.scr("heistA", safeFront), S.scr("heistA", A.staff.center ?? A.staff.top), { color: "#e0453a" });
const html =
  evt("ev0", "Memecoin 发射平台<br>2024 年 5 月 · Solana", { color: "#e0453a" }) +
  evt("ev1", `来源：pump.fun 复盘公告`) +
  `<div id="toB-l" class="lab lab-cs hide" style="position:absolute;left:1560px;top:262px">交易所建池</div>` +
  kw("kw-leak", `技术各不相同 · 漏在<b>同一处</b> ${gtag("解读")}`, { x: 560, y: 120, size: 40, accent: "#e0453a" }) +
  `<div id="qcard" class="q-card">接缝在哪里？</div>`;
const css = `
  .q-card{position:absolute;left:700px;top:640px;width:520px;padding:22px 0;text-align:center;background:#fff;border:4px solid #1c1c1c;border-radius:18px;
    font-size:58px;font-weight:800;color:#1c1c1c;box-shadow:0 8px 0 #e0453a;opacity:0;transform-origin:50% 50%}`;

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {
  buy: w("买的人", 1), price: w("价格越高", 1), lock: w("锁在", 2), move: w("迁到", 2), grad: w("毕业", 3),
  staff: w("前员工", 4), perm: w("特权提款", 4), notRev: w("没有被及时收回", 4),
  flash: w("闪电贷", 5), full: w("买满", 5), drain: w("抽走", 5),
  loss: w("190", 6), est: w("事发时估值", 6), crypto: w("密码学", 7), perm8: w("权限", 8),
  zC: w("隐私计算", 10), zD: w("物理设备", 10), zE: w("合规资产", 10), zAB: w("发币平台", 10),
  same: w("同一个地方", 11), seam: w("接缝", 12), q: w("接缝", 13),
};
const t = (x) => f(x);
/** coin flight: appear, fly (dx, dy), vanish */
const fly = (id, t0, dx, dy, d = 0.6) =>
  `tl.fromTo("#${id}",{opacity:0,x:0,y:0},{opacity:1,duration:0.12,immediateRender:false},${t(t0)});` +
  `tl.to("#${id}",{x:${r1(dx)},y:${r1(dy)},duration:${d},ease:"power2.inOut"},${t(t0 + 0.12)});` +
  `tl.to("#${id}",{opacity:0,duration:0.15},${t(t0 + 0.12 + d)});`;
const lv = [0.2, 0.3, 0.42, 0.55];
let L1js = "";
buyCoins.forEach((c, i) => {
  const t0 = TM.buy + i * 0.85, tgt = rampTo(lv[i]);
  L1js += fly(c.id, t0, tgt[0] - c.p[0], tgt[1] - c.p[1], 0.5) + `X33.level(tl,"ramp",${t(t0 + 0.55)},${lv[i]},0.45);`;
});
let L2js = "";
potCoins.forEach((c, i) => { L2js += fly(c.id, TM.lock + i * 0.25, safeTop[0] - c.p[0], safeTop[1] - c.p[1], 0.6); });
let L5js = "";
const stS = A.staff.center ?? A.staff.top;
outCoins.forEach((c, i) => { L5js += fly(c.id, TM.drain + 0.5 + i * 0.18, stS[0] - c.p[0], stS[1] - c.p[1], 0.7); });
let L6js = "";
dots.forEach((p, i) => {
  L6js += `tl.fromTo("#dt${i}",{opacity:0,x:${r1(safeFront[0] - p[0])},y:${r1(safeFront[1] - p[1])}},{opacity:1,x:0,y:0,duration:0.5,ease:"power2.out",immediateRender:false},${t(TM.loss - 0.6 + i * 0.07)});`;
});
const qTo = { x: 782, y: -470 };   // card centre 960,690 → 1742,220 (under the pill), scale 0.5

S.build({
  cam0: "launchA", sub: "早该收回的权限",
  grid: { u0: -4200, u1: 21300, v0: -13000, v1: 13000 }, box: [-1700, -7400, 17400, 9900],   // covers launchA / heistA / seamA / wide
  shown: ["#lb-ramp", "#lb-safe", "#lb-tagA"], css, html,
  terms: [
    { id: "t0", t: "Memecoin", d: "靠话题和社区流行的玩笑型代币", at: w("Memecoin", 0) },
    { id: "t1", t: "联合曲线", d: "按已发行量用公式自动定价的发行机制", at: w("联合曲线", 1) },
    { id: "t2", t: "闪电贷", d: "同一笔交易内借入并还清的贷款", at: w("闪电贷", 5) },
  ],
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // ===== L0 2024 年 5 月，Solana 上，一个 Memecoin 发射平台出了事。
      pop("#ev0", ${t(LS[0] + 0.5)});
      // ===== L1 这类平台，用一条联合曲线卖新币，买的人越多，价格越高。
      ${L1js}
      pop("#lb-price", ${t(TM.price)});
      // ===== L2 募集的钱先锁在曲线合约里，等募满了，再迁到交易所建池。
      out("#ev0", ${t(LS[2] - 0.2)});
      ${L2js}
      bump("#lb-safe", ${t(TM.lock + 0.9)});
      draw("toB", ${t(TM.move)}, 0.8); pop("#toB-l", ${t(TM.move + 0.6)});
      // ===== L3 这一步，叫毕业。
      X33.flag(tl, "ramp", ${t(TM.grad)}); out("#lb-ramp", ${t(TM.grad - 0.1)}, 0.15); pop("#lb-flag", ${t(TM.grad)});
      X33.flag(tl, "ramp", ${t(LE[3] - 0.1)}, false); out("#lb-flag", ${t(LE[3] - 0.1)}); fadeIn("#lb-ramp", ${t(LE[3] - 0.05)}, 0.2);
      out("#toB, #toB-l, #lb-price, #lb-tagA", ${t(LS[4] - 0.2)});
      // ===== L4 一名前员工，手里有一项特权提款权限，没有被及时收回。
      cam(${t(LS[4])}, "heistA", 1.2);
      pop("#lb-staff", ${t(TM.staff)}); bump("#lb-staff", ${t(TM.staff + 0.3)});
      fadeIn("#keyRw", ${t(TM.perm)}, 0.4); pop("#lb-key", ${t(TM.perm + 0.2)});
      fadeIn("#badgeX", ${t(TM.notRev)}, 0.3); pop("#lb-badge", ${t(TM.notRev + 0.1)});
      // ===== L5 他配合闪电贷，把联合曲线买满，抽走了尚未毕业的曲线资金。
      pop("#lb-fd", ${t(TM.flash - 0.2)}); X1.flash(tl, "fd", ${t(TM.flash)}, 3.2);
      draw("fd2ramp", ${t(TM.full - 0.3)}, 0.5); X33.rampAtk(tl, "ramp", ${t(TM.full)}); X33.level(tl, "ramp", ${t(TM.full)}, 1, 0.7);
      out("#lb-key", ${t(TM.drain - 0.6)}, 0.2);
      tl.to("#keymv", { x: ${r1(kdx)}, y: ${r1(kdy)}, duration: 0.6, ease: "power2.inOut" }, ${t(TM.drain - 0.6)});
      KIT.door(tl, "safe", ${t(TM.drain + 0.05)}, 105, 0.6);
      draw("safe2staff", ${t(TM.drain + 0.4)}, 0.5);
      ${L5js}
      out("#fd2ramp, #safe2staff", ${t(LE[5] - 0.1)});
      // ===== L6 平台的复盘公告说，损失约 190 万美元，按事发时估值。
      pop("#ev1", ${t(LS[6] + 0.2)});
      ${L6js}
      pop("#lb-dots", ${t(TM.est - 0.2)});
      // ===== L7 这里出问题的，不是什么新奇的密码学。
      out("#lb-ramp, #lb-dots, #lb-fd, #lb-staff, #lb-badge, #ev1, #badgeX, ${dots.map((_, i) => "#dt" + i).join(", ")}", ${t(LS[7] - 0.2)});
      cam(${t(LS[7])}, "seamA", 1.3);
      pop("#lb-crypto", ${t(TM.crypto)});
      // ===== L8 是一项早该收回的权限。
      fadeIn("#keyX", ${t(TM.perm8 - 0.3)}, 0.3); pop("#lb-perm", ${t(TM.perm8 - 0.2)}); flash("#keyX", ${t(TM.perm8 + 0.2)}, 2);
      // ===== L9 新赛道上的事故，常常是这个样子。
      out("#lb-crypto, #lb-perm, #keyX, #lb-safe", ${t(LS[9] + 0.1)});
      cam(${t(LS[9] + 0.4)}, "wide", 2.4, "power2.inOut");
      // ===== L10 隐私计算，AI 证明，物理设备，合规资产，发币平台。
      pop("#lz-C", ${t(TM.zC)}); pop("#lz-D", ${t(TM.zD)}); pop("#lz-E", ${t(TM.zE)}); pop("#lz-AB", ${t(TM.zAB)});
      // ===== L11 技术各不相同，可钱总在同一个地方漏掉。
      fadeIn("#chainHi", ${t(LS[11] + 0.1)}, 0.6); pop("#lz-chain", ${t(LS[11] + 0.3)});
      pop("#kw-leak", ${t(TM.same - 0.4)});
      // ===== L12 链外的东西，进入链上账本的那道接缝。
      out("#lz-C, #lz-D, #lz-E, #lz-AB, #lz-chain, #kw-leak", ${t(LS[12] - 0.2)});
      cam(${t(LS[12])}, "seamA", 1.6, "power2.inOut");
      out("#chainHi", ${t(LS[12] + 1.2)}, 0.4);
      fadeIn("#seam1", ${t(TM.seam)}, 0.3); pop("#lb-seam", ${t(TM.seam + 0.1)}); flash("#seam1", ${t(TM.seam + 0.4)}, 2);
      // ===== L13 这道接缝，到底在哪里？
      pop("#qcard", ${t(TM.q - 0.1)}, 0.35);
      // ===== L14 我们就从这个发币平台说起。
      tl.to("#qcard", { x: ${qTo.x}, y: ${qTo.y}, scale: 0.5, duration: 0.6, ease: "power2.inOut" }, ${t(LS[14] + 0.1)});
      fadeIn("#lb-ramp, #lb-tagA", ${t(LS[14] + 0.3)}, 0.25); bump("#lb-ramp", ${t(LS[14] + 0.6)});
`,
});
