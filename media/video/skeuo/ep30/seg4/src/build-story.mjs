// ep30/seg4「④ 设备与激励」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.proofC（BRIEF）。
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
// ends static on CAMS.defD
import { segInit, at, Wp, f } from "../../../kit/segbase.mjs";
import * as O from "../../../kit/objects.mjs";
import * as X from "../../kit-ext/objects-ext.mjs";
import * as E1 from "../../../ep01/kit-ext/objects-ext.mjs";
import * as E2 from "../../../ep02/kit-ext/objects-ext.mjs";
import * as E3 from "../../../ep03/kit-ext/objects-ext.mjs";
import * as E7 from "../../../ep07/kit-ext/objects-ext.mjs";
import * as E11 from "../../../ep11/kit-ext/objects-ext.mjs";
import * as E14 from "../../../ep14/kit-ext/objects-ext.mjs";
import * as E17 from "../../../ep17/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";

// 段内镜头：拆机角 + 焊缝环 ③（L6 克隆热点连上焊缝环领奖励）
const MID = [300, 300, 1620, 860];
const CAMS = { ...L.CAMS, forgeSeamD: L.fit([...L.R.forge, L.rect(L.SEAMS.D, "seam")], MID) };
const S = segInit(import.meta.url, { cams: CAMS, ext: [X, E11] });
const { A, put, add, lb, up, LS, w } = S;

// D 区局部摆位（同 layout.mjs 的 zone()：屏幕 px 偏移 → 世界 u, v）
const zD = (Xs, Ys, extra = {}) => ({ u: Math.round(L.U_D + 0.8192 * Xs - 1.1472 * Ys), v: Math.round(0.5736 * Xs + 1.6383 * Ys), ...extra });
const F = (p) => `${f(p[0])},${f(p[1])}`;
/** 不支持 opts.scale 的物件：绕地面点包一层缩放，并换算 anchors；hidId 时再包一层透明 <g> */
const putW = (key, pos, r, { hidId, dy = 0, recolor } = {}) => {
  const k = pos.scale ?? 1, [gx, gy] = at(pos);
  const wrap = (svg) => {
    if (recolor) svg = svg.replaceAll("#2aa3c9", recolor);
    const g = `<g transform="translate(${f(gx)},${f(gy)}) scale(${k}) translate(${f(-gx)},${f(-gy)})">${svg}</g>`;
    return hidId ? S.hid(hidId, g) : g;
  };
  put(key, pos, r, dy, { wrap });
  for (const n of Object.keys(A[key])) {
    const v = A[key][n];
    if (Array.isArray(v) && (v.length === 2 || v.length === 3) && typeof v[0] === "number" && typeof v[1] === "number") A[key][n] = [gx + (v[0] - gx) * k, gy + (v[1] - gy) * k];
  }
};
/** 地面上的 u-v 多边形 / 圆（世界画布 path） */
const gpoly = (o, pts, z = 0) => "M" + pts.map(([du, dv]) => F(Wp(o.u + du, o.v + dv, z))).join("L") + "Z";
const gcircle = (o, R, z = 2) => gpoly(o, Array.from({ length: 48 }, (_, i) => [R * Math.cos((i / 48) * 2 * Math.PI), R * Math.sin((i / 48) * 2 * Math.PI)]), z);

// ---------------------------------------------------------------- C 证明角（L0 起始画面 = seg3 结尾 proofC）
putW("hch", L.C_HCHAIN, O.chain(L.C_HCHAIN, { id: "hch", n: 3, labels: ["高度 100", "200", "300"] }));
put("prf", L.C_PROOF, E2.proofCard(L.C_PROOF, { id: "prf" }));
put("grd", L.C_GRADER, E14.gradingMachine(L.C_GRADER, { id: "grd", scale: 0.5 }));
putW("mdl0", L.C_MODELS[0], E3.contractMachine(L.C_MODELS[0], { id: "mdl0", name: "官" }));
putW("mdl1", L.C_MODELS[1], E3.contractMachine(L.C_MODELS[1], { id: "mdl1", name: "假", state: "attacker" }));
put("whash", L.C_WHASH, O.doc(L.C_WHASH, { id: "whash", title: "权重哈希", standing: true }));
putW("hour", L.C_HOUR, O.hourglass(L.C_HOUR, { id: "hour" }));

// ---------------------------------------------------------------- 地面：参观路线、田垄、区牌、链段连接
{
  const rp = (u) => Wp(u, 0, 0);
  const r0 = rp(L.U_C + 1500), r1 = rp(L.U_D + 1500);
  add({ u: L.U_C, v: -3000 }, `<path d="M${F(r0)}L${F(r1)}" stroke="#2aa3c9" stroke-width="5" stroke-dasharray="18 14" opacity="0.55" fill="none"/>` +
    `<path d="M${F([r1[0] - 22, r1[1] - 2])}L${F(r1)}L${F([r1[0] - 12, r1[1] + 16])}" stroke="#2aa3c9" stroke-width="5" opacity="0.55" fill="none"/>`, -9000);
  const fo = L.D_FIELD;
  let fld = `<path d="${gpoly(fo, [[-230, -310], [180, -310], [180, 420], [-230, 420]])}" fill="#e6dac4" stroke="#c9b48f" stroke-width="3"/>`;
  for (let dv = -250; dv <= 380; dv += 70) fld += `<path d="M${F(Wp(fo.u - 225, fo.v + dv, 0))}L${F(Wp(fo.u + 175, fo.v + dv, 0))}" stroke="#cdb894" stroke-width="5" stroke-linecap="round"/>`;
  add(fo, fld, -8000);
  const tg = at(L.D_TAG);
  add(L.D_TAG, `<g><rect x="${f(tg[0] - 110)}" y="${f(tg[1] - 24)}" width="220" height="54" rx="12" fill="#fffdf8" stroke="#2aa3c9" stroke-width="3"/>` +
    `<text x="${f(tg[0])}" y="${f(tg[1] + 13)}" text-anchor="middle" font-size="28" font-weight="900" fill="#1c1c1c">D · 矿机田</text></g>`, -7000);
  const ch = (k) => at(L.CHAINS[k]);
  const [c, d, e] = [ch("C"), ch("D"), ch("E")];
  add(L.CHAINS.D, `<path d="M${F([c[0] + 106, c[1] - 20])}L${F([d[0] - 106, d[1] - 20])}M${F([d[0] + 106, d[1] - 20])}L${F([e[0] - 106, e[1] - 20])}" stroke="#6a6e75" stroke-width="6" stroke-dasharray="16 9" fill="none"/>`, -6000);
}

// ---------------------------------------------------------------- D 田垄：热点 ×5 + GPU + 塔 + 带宽线 + 链段 + 焊缝环 ③
L.D_HOTSPOTS.forEach((p, i) => putW("hs" + i, p, O.rpc(p, { id: "hs" + i })));
putW("gpu", L.D_GPU, E2.gpuRig(L.D_GPU, { id: "gpu" }));
putW("twr", L.D_TOWER, O.tower(L.D_TOWER, { id: "twr" }));
add(L.D_HOTSPOTS[0], `<path d="M${L.D_HOTSPOTS.map((p) => F(Wp(p.u + 40, p.v + 36, 3))).join("L")}" stroke="#1d93ba" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.85"/>`, -500);
putW("chD", L.CHAINS.D, O.chain(L.CHAINS.D, { id: "chD", n: 3 }));
{ const PR = L.PIPES.D; put("pipeD", PR.o, E1.pipe(PR.o, { id: "pipeD", pts: PR.pts })); }
const RING = Wp(L.SEAMS.D.u, L.SEAMS.D.v, 40);
{
  const ring = (id, col, dash, op) => `<ellipse id="${id}" cx="${f(RING[0])}" cy="${f(RING[1])}" rx="26" ry="34" fill="none" stroke="${col}" stroke-width="8"${dash ? ` stroke-dasharray="10 7"` : ""} opacity="${op}"/>`;
  const sg = Wp(L.SEAMS.D.u + 50, L.SEAMS.D.v + 60, 0);
  add(L.SEAMS.D, ring("ring3", "#2aa3c9", false, 1) + ring("ring3r", "#e0453a", true, 0) + ring("ring3g", "#1f9d55", false, 0) +
    `<path d="M${F(sg)}V${f(sg[1] - 40)}" stroke="#6a6e75" stroke-width="4"/><rect x="${f(sg[0] - 32)}" y="${f(sg[1] - 66)}" width="64" height="30" rx="6" fill="#fffdf8" stroke="#2aa3c9" stroke-width="2.5"/>` +
    `<text x="${f(sg[0])}" y="${f(sg[1] - 44)}" text-anchor="middle" font-size="18" font-weight="900" fill="#1c1c1c">接缝</text>`, 30);
}
// L1 每台热点头顶落下的小代币
L.D_HOTSPOTS.forEach((p, i) => { const tp = A["hs" + i].top;
  add(p, S.hid("cn" + i, `<ellipse cx="${f(tp[0])}" cy="${f(tp[1] + 6)}" rx="15" ry="10" fill="#e8b93a" stroke="#a87b12" stroke-width="2.5"/><ellipse cx="${f(tp[0])}" cy="${f(tp[1] + 2)}" rx="15" ry="10" fill="#f4cf57" stroke="#a87b12" stroke-width="2.5"/>`), 400); });

// ---------------------------------------------------------------- D 女巫 / 拆机角
putW("cloud", L.D_CLOUD, O.bucket(L.D_CLOUD, { id: "cloud" }));
const GH = [0, 1, 2, 3].map((i) => zD(-140 + 60 * i, -80, { scale: 0.35 }));
GH.forEach((p, i) => putW("ghr" + i, p, O.rpc(p, { id: "ghr" + i, state: "attacker" }), { hidId: "gh" + i, recolor: "#e0453a" }));
putW("opn", L.D_OPENED, O.rpc(L.D_OPENED, { id: "opn" }));
{ const o = L.D_OPENED; // 拆开的侧盖：平躺在 +v 前方地上
  add(o, S.hid("lid", `<path d="${gpoly(o, [[-34, 34], [30, 34], [30, 78], [-34, 78]], 1)}" fill="#d3d7dc" stroke="#5a5e65" stroke-width="2"/>` ), 60); }
putW("pk", L.D_PLAINKEY, O.key(L.D_PLAINKEY, { id: "pk", state: "attacker" }), { hidId: "pkw" });
const CL = [0, 1, 2, 3].map((i) => zD(0 + 60 * i, 120, { scale: 0.35 }));
CL.forEach((p, i) => putW("clr" + i, p, O.rpc(p, { id: "clr" + i, state: "attacker" }), { hidId: "cl" + i, recolor: "#e0453a" }));
// L6 焊缝环 → 克隆热点的红虚线 + 沿线流过去的金币
const RW = CL.map((p, i) => { const tp = A["clr" + i].top; return { tp, d: [tp[0] - RING[0], tp[1] - RING[1]] }; });
add(L.SEAMS.D, RW.map((r, i) => S.hid("rw" + i, `<path d="M${F(RING)}Q${f((RING[0] + r.tp[0]) / 2 + 60)},${f(Math.min(RING[1], r.tp[1]) - 80)} ${F(r.tp)}" stroke="#e0453a" stroke-width="4" stroke-dasharray="10 8" fill="none"/>`)).join("") +
  RW.map((r, i) => S.hid("rc" + i, `<circle cx="${f(RING[0])}" cy="${f(RING[1])}" r="11" fill="#f4cf57" stroke="#a87b12" stroke-width="2.5"/>`)).join(""), 2000);
putW("hsm", L.D_HSM, O.hsm(L.D_HSM, { id: "hsm" }));

// ---------------------------------------------------------------- D 伪造角
putW("gps", L.D_SPOOF, O.tower(L.D_SPOOF, { id: "gps", state: "attacker" }));
put("prx", L.D_PROXY, E17.peerPanel(L.D_PROXY, { id: "prx", scale: 0.5, label: "代理转发" }));
const FLOC = zD(130, -240, { scale: 0.35 });
putW("flr", FLOC, O.rpc(FLOC, { id: "flr", state: "attacker" }), { hidId: "floc", recolor: "#e0453a" });
{ const tip = A.gps.tip ?? A.gps.top, fp = at(FLOC), pc = A.prx.center;
  add(L.D_SPOOF, S.hid("farc", `<path d="M${F(tip)}Q${f((tip[0] + fp[0]) / 2)},${f(Math.min(tip[1], fp[1]) - 90)} ${F(fp)}" stroke="#e0453a" stroke-width="4" stroke-dasharray="10 8" fill="none"/>` +
    `<path d="${gcircle(FLOC, 70, 1)}" stroke="#e0453a" stroke-width="3" stroke-dasharray="8 6" fill="none"/>`), 300);
  add(L.D_PROXY, S.hid("loop", `<ellipse cx="${f(pc[0])}" cy="${f(pc[1] - 10)}" rx="80" ry="58" stroke="#e0453a" stroke-width="4" stroke-dasharray="10 8" fill="none"/>` +
    `<path d="M${f(pc[0] + 72)},${f(pc[1] - 44)}l14,-12l4,18z" fill="#e0453a"/>`), 300); }

// ---------------------------------------------------------------- D 经济角
put("mint", L.D_MINT, E11.mintPress(L.D_MINT, { id: "mint", scale: 0.5, count: "排放", plate: "奖励", pile: 0.4 }));
putW("tre", L.D_TREASURY, O.safe(L.D_TREASURY, { id: "tre", gold: true, open: 105 }), { hidId: "trefull" });
putW("tre2", L.D_TREASURY, O.safe(L.D_TREASURY, { id: "tre2", gold: false, open: 105 }), { hidId: "treempty" });
put("rev", L.D_REVENUE, E7.scale(L.D_REVENUE, { id: "rev", scale: 0.5, pile: 1 }));

// ---------------------------------------------------------------- D 防御角
put("rvk", L.D_REVOKE, O.doc(L.D_REVOKE, { id: "rvk", title: "吊销列表", standing: true }));
put("die", L.D_DIE, E2.die(L.D_DIE, { id: "die" }));
putW("stk", L.D_STAKE, O.safe(L.D_STAKE, { id: "stk" }));
putW("slash", L.D_SLASH, O.seal(L.D_SLASH, { id: "slash", markText: "罚没", text: "罚没", stamped: false }));
[1, 2, 3].forEach((j) => { const p = L.D_HOTSPOTS[j];
  add(p, S.hid("rg" + j, `<path d="${gcircle(p, 175)}" fill="rgba(42,163,201,0.08)" stroke="#2aa3c9" stroke-width="4" stroke-dasharray="12 8"/>`), -400); });
const GD = zD(-500, 245, { scale: 0.35 });
putW("gdr", GD, O.rpc(GD, { id: "gdr", state: "attacker" }), { hidId: "gdef", recolor: "#e0453a" });
putW("gdg", GD, O.rpc(GD, { id: "gdg", state: "broken" }), { hidId: "gdefg" });

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
lb("lb-ring", up(RING, 46), "接缝 ③", "lab-cs lab-sm");
lb("lb-hs", up(A.hs0.top, 6), "无线热点", "lab-cs lab-sm");
lb("lb-gpu", up(A.gpu.top, 6), "GPU 算力", "lab-cs lab-sm");
lb("lb-twr", up(A.twr.top, 6), "位置", "lab-cs lab-sm");
{ const m = Wp(L.D_HOTSPOTS[4].u + 40, L.D_HOTSPOTS[4].v + 36, 3); lb("lb-bw", [m[0] + 14, m[1] + 6], "带宽", "lab-cs lab-sm", "l"); }
{ const q = at(zD(-300, 40)); lb("lb-fake", q, "伪造贡献 → 套取奖励", "lab-rs", "l"); }
lb("lb-cloud", up(A.cloud.top, 6), "云服务器脚本", "lab-cs lab-sm");
lb("lb-gh", up(A.ghr3.top, 6), "冒充成千上万台", "lab-r lab-sm", "b");
lb("lb-fw", up(A.opn.top, 6), "可刷写固件", "lab-r lab-sm");
lb("lb-pk", [A.pk.center[0] + 30, A.pk.center[1] + 14], "明文私钥", "lab-rs lab-sm", "l");
lb("lb-cl", [A.clr3.center[0] + 30, A.clr3.center[1] + 20], "克隆的合法设备", "lab-rs lab-sm", "l");
lb("lb-tee", up(A.hsm.top, 6), "TEE", "lab-cs lab-sm");
lb("lb-cert", [A.hsm.center[0] + 70, A.hsm.center[1] - 26], "过期证书没吊销", "lab-r lab-sm", "l");
lb("lb-side", [A.hsm.center[0] + 70, A.hsm.center[1] + 34], "侧信道没防住", "lab-r lab-sm", "l");
lb("lb-gps", up(A.gps.top, 6), "GPS 模拟器", "lab-rs lab-sm");
lb("lb-prx", [A.prx.center[0] + 70, A.prx.center[1] + 10], "代理转发", "lab-r lab-sm", "l");
lb("lb-floc", up(A.flr.top, 6), "伪造位置", "lab-r lab-sm");
lb("lb-mint", up(A.mint.top, 6), "奖励排放", "lab-cs lab-sm");
lb("lb-rev", [A.rev.center[0], A.rev.ground[1] + 16], "真实收入", "lab-cs lab-sm", "t");
lb("lb-tre", up(A.tre.top, 6), "国库", "lab-cs lab-sm");
lb("lb-cmp", [A.tre.ground[0] - 60, A.tre.ground[1] + 30], "作弊成本 < 补贴", "lab-rs", "t");
lb("lb-rvk", up(A.rvk.top, 6), "吊销列表", "lab-cs lab-sm");
lb("lb-rvkx", [A.rvk.center[0] - 60, A.rvk.center[1]], "✕ 过期证书", "lab-r lab-sm", "r");
lb("lb-rg", up(A.hs2.top, 6), "多节点测距", "lab-cs lab-sm");
lb("lb-die", up(A.die.top, 8), "随机挑战 ✓", "lab-gs lab-sm");
lb("lb-gd", up(A.gdr.top, 4), "圈外 = 假", "lab-g lab-sm");
lb("lb-stk", [A.stk.center[0] - 40, A.stk.ground[1] + 14], "质押金", "lab-cs lab-sm", "t");
lb("lb-slash", [A.slash.center[0] + 40, A.slash.ground[1] + 14], "被抓就罚没", "lab-rs lab-sm", "t");

// ---------------------------------------------------------------- 屏幕层：右侧三层台阶（层层抬高作弊成本）
const STP = [["stp0", "安全芯片", 1630, 760, 220], ["stp1", "交叉验证", 1655, 670, 195], ["stp2", "质押罚没", 1680, 580, 170]];
const html = STP.map(([id, txt, x, y, wd]) => `<div class="stp" id="${id}" style="left:${x}px;top:${y}px;width:${wd}px">${txt}</div>`).join("");
const css = `.stp { position: absolute; height: 78px; border-radius: 12px; background: #fffdf8; border: 4px solid #1d93ba; color: #1c1c1c;
  font-size: 30px; font-weight: 900; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 20px rgba(70,60,40,0.12); opacity: 0; }`;

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = { gpu: w("GPU", 2), pos: w("位置", 2), bw: w("带宽", 2), fake: w("伪造", 3), clone: w("克隆", 6), cert: w("过期", 7), side: w("侧信道", 7),
  proxy: w("代理转发", 8), cheat: w("作弊成本", 10), drain: w("国库", 10), rvk: w("吊销列表", 12), range: w("多节点测距", 13), die: w("随机算力挑战", 13),
  slash: w("罚没", 14), stake: w("质押金", 14) };
const t = (x) => f(x);
const HSW = [0, 1, 2, 3, 4].map((i) => [0, 1, 2].map((k) => `#hs${i}-wave-${k}`).join(", "));
const CLW = [0, 1, 2, 3].map((i) => [0, 1, 2].map((k) => `#clr${i}-wave-${k}`).join(", "));

// 画布：覆盖 proofC → defD 所有镜头的可见范围
const VIS = ["proofC", "fieldD", "forgeD", "forgeSeamD", "spoofD", "econD", "defD"].map((n) => { const c = CAMS[n]; return [-c.x / c.scale, -c.y / c.scale, (1920 - c.x) / c.scale, (1080 - c.y) / c.scale]; });
const BX = [Math.min(...VIS.map((q) => q[0])) - 200, Math.min(...VIS.map((q) => q[1])) - 200, Math.max(...VIS.map((q) => q[2])) + 200, Math.max(...VIS.map((q) => q[3])) + 200].map(Math.round);

S.build({
  cam0: "proofC", sub: "伪造贡献 · 套取奖励",
  grid: { u0: 5000, u1: 12600, v0: -1700, v1: 1700 }, box: [BX[0], BX[1], BX[2] - BX[0], BX[3] - BX[1]],
  shown: [], css, html,
  terms: [
    { id: "t0", t: "DePIN", d: "用代币激励的分布式物理设施网络", at: w("DePIN", 1) },
    { id: "t1", t: "TEE", d: "芯片里隔离出的可信执行环境", at: w("TEE", 7) },
    { id: "t2", t: "侧信道", d: "从耗时功耗等旁路推出秘密", at: w("侧信道", 7) },
    { id: "t3", t: "代理转发", d: "转发信号冒充自己在现场", at: w("代理转发", 8) },
    { id: "t4", t: "罚没", d: "没收违规者的质押金", at: LS[14] + 0.6 },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // 开场：热点信号弧先收起（L1 依次亮起）
      tl.set("${HSW.join(", ")}", { opacity: 0 }, 0);
      // ===== L0 下一道接缝，在物理世界。 —— proofC 右移到 fieldD；焊缝环 ③
      cam(${t(LS[0])}, "fieldD", 2.4, "power2.inOut");
      pop("#lb-ring", ${t(LS[0] + 2.3)}); flash("#ring3", ${t(LS[0] + 2.3)}, 2, 0.3);
      // ===== L1 DePIN，用代币奖励大家贡献真实的硬件资源。 —— 热点依次亮信号弧，头顶落下代币
      ${[0, 1, 2, 3, 4].map((i) => `fadeIn("${HSW[i]}", ${t(LS[1] + 0.5 + i * 0.4)}, 0.3); tl.fromTo("#cn${i}", { opacity: 0, y: -70 }, { opacity: 1, y: 0, duration: 0.45, ease: "bounce.out", immediateRender: false }, ${t(LS[1] + 0.8 + i * 0.4)});`).join("\n      ")}
      // ===== L2 无线热点，GPU 算力，位置传感，带宽。 —— 四个小标签
      out("#lb-ring", ${t(LS[2] - 0.2)}); pop("#lb-hs", ${t(LS[2] + 0.1)}); pop("#lb-gpu", ${t(TM.gpu)}); pop("#lb-twr", ${t(TM.pos)}); pop("#lb-bw", ${t(TM.bw)});
      // ===== L3 核心攻击只有一种，伪造物理贡献，套取奖励。
      out("#lb-hs, #lb-gpu, #lb-twr, #lb-bw", ${t(LS[3] - 0.2)}); pop("#lb-fake", ${t(TM.fake)});
      // ===== L4 第一种手法，用云服务器跑脚本，冒充成千上万台矿机。 —— forgeD；云桶冒出红色幽灵热点
      out("#lb-fake, #cn0, #cn1, #cn2, #cn3, #cn4", ${t(LS[4] - 0.3)}); cam(${t(LS[4] - 0.1)}, "forgeD", 1.4);
      pop("#lb-cloud", ${t(LS[4] + 1.3)});
      ${[0, 1, 2, 3].map((i) => `tl.to("#gh${i}", { opacity: 0.55, duration: 0.3 }, ${t(LS[4] + 2.0 + i * 0.35)});`).join(" ")}
      pop("#lb-gh", ${t(LS[4] + 3.4)});
      // ===== L5 第二种，设备私钥明文写在可刷写的固件里。 —— 侧盖打开，露出红色明文私钥
      out("#lb-cloud, #lb-gh", ${t(LS[5] - 0.2)}); fadeIn("#lid", ${t(LS[5] + 0.6)}, 0.35); pop("#lb-fw", ${t(LS[5] + 0.8)});
      pop("#pkw", ${t(LS[5] + 1.4)}, 0.35); pop("#lb-pk", ${t(LS[5] + 1.8)});
      // ===== L6 拆开一台真设备，取出私钥，就能克隆出无数台合法设备。 —— 关键画面：克隆排亮起，连上焊缝环 ③ 领奖励
      out("#lb-fw", ${t(LS[6] - 0.2)}); cam(${t(LS[6])}, "forgeSeamD", 1.1); flash("#pkw", ${t(LS[6] + 1.2)}, 2, 0.4);
      ${[0, 1, 2, 3].map((i) => `tl.to("#cl${i}", { opacity: 1, duration: 0.25 }, ${t(TM.clone + i * 0.25)}); flash("${CLW[i]}", ${t(TM.clone + 0.4 + i * 0.25)}, 2, 0.2);`).join(" ")}
      pop("#lb-cl", ${t(TM.clone + 0.9)});
      out("#ring3", ${t(TM.clone + 1.0)}, 0.25); fadeIn("#ring3r", ${t(TM.clone + 1.0)}, 0.25);
      ${[0, 1, 2, 3].map((i) => `fadeIn("#rw${i}", ${t(TM.clone + 1.2 + i * 0.1)}, 0.3); tl.fromTo("#rc${i}", { opacity: 1, x: 0, y: 0 }, { x: ${f(RW[i].d[0])}, y: ${f(RW[i].d[1])}, duration: 1.0, ease: "power1.in", repeat: 1, immediateRender: false }, ${t(TM.clone + 1.4 + i * 0.12)}); out("#rc${i}", ${t(TM.clone + 3.5 + i * 0.12)}, 0.15);`).join("\n      ")}
      // ===== L7 就算用了 TEE，过期的固件证书没有吊销，已知的侧信道没有防住，也一样危险。
      out("#lb-cl, #lb-pk, #rw0, #rw1, #rw2, #rw3", ${t(LS[7] - 0.2)}); cam(${t(LS[7])}, "forgeD", 1.0);
      pop("#lb-tee", ${t(LS[7] + 1.0)}); pop("#lb-cert", ${t(TM.cert)}); pop("#lb-side", ${t(TM.side)});
      // ===== L8 第三种，用 GPS 信号模拟器或者代理转发，伪造覆盖范围和测速。 —— spoofD
      out("#lb-tee, #lb-cert, #lb-side", ${t(LS[8] - 0.2)}); cam(${t(LS[8])}, "spoofD", 1.2);
      pop("#lb-gps", ${t(LS[8] + 1.3)}); fadeIn("#farc", ${t(LS[8] + 1.8)}, 0.4); tl.to("#floc", { opacity: 0.6, duration: 0.3 }, ${t(LS[8] + 2.1)}); pop("#lb-floc", ${t(LS[8] + 2.3)});
      fadeIn("#loop", ${t(TM.proxy)}, 0.4); pop("#lb-prx", ${t(TM.proxy + 0.3)});
      // ===== L9 第四种，出在经济设计上。 —— econD
      out("#lb-gps, #lb-floc, #lb-prx", ${t(LS[9] - 0.2)}); cam(${t(LS[9])}, "econD", 1.3);
      pop("#lb-mint", ${t(LS[9] + 1.4)}); pop("#lb-rev", ${t(LS[9] + 1.8)}); pop("#lb-tre", ${t(LS[9] + 2.2)});
      // ===== L10 奖励发得比真实需求的收入快，作弊成本又低于补贴，国库很快就被抽干。
      X11.mint(tl, "mint", ${t(LS[10] + 0.2)}, 1.4, 2, 0.8); X11.mint(tl, "mint", ${t(LS[10] + 1.8)}, 1.4, 2, 1);
      pop("#lb-cmp", ${t(TM.cheat)});
      out("#trefull", ${t(TM.drain + 0.3)}, 1.2); fadeIn("#treempty", ${t(TM.drain + 0.3)}, 1.2); flash("#lb-tre", ${t(TM.drain + 0.5)}, 2, 0.3);
      // ===== L11 防御的思路，是一层一层抬高作弊成本。 —— defD；右侧三层台阶升起
      out("#lb-mint, #lb-rev, #lb-tre, #lb-cmp", ${t(LS[11] - 0.2)}); cam(${t(LS[11])}, "defD", 1.3);
      tl.set("#trefull", { opacity: 1 }, ${t(LS[11] + 1.4)}); tl.set("#treempty", { opacity: 0 }, ${t(LS[11] + 1.4)});
      ${[0, 1, 2].map((i) => `tl.fromTo("#stp${i}", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35, ease: "back.out(1.6)", immediateRender: false }, ${t(LS[11] + 1.2 + i * 0.4)});`).join(" ")}
      // ===== L12 私钥放进不能导出的安全芯片，定期发布证书吊销列表。
      tl.to("#stp0", { borderColor: "#1f9d55", backgroundColor: "#e5f4eb", duration: 0.3 }, ${t(LS[12] + 0.6)});
      pop("#lb-rvk", ${t(TM.rvk - 0.4)}); pop("#lb-rvkx", ${t(TM.rvk + 0.4)});
      // ===== L13 再用多节点测距，随机算力挑战，交叉验证设备是不是真的在干活。
      out("#lb-rvkx", ${t(LS[13] - 0.2)}); tl.to("#stp1", { borderColor: "#1f9d55", backgroundColor: "#e5f4eb", duration: 0.3 }, ${t(LS[13] + 0.3)});
      tl.to("#gdef", { opacity: 0.6, duration: 0.3 }, ${t(LS[13] + 0.2)});
      ${[1, 2, 3].map((j, i) => `fadeIn("#rg${j}", ${t(TM.range + i * 0.3)}, 0.35);`).join(" ")} pop("#lb-rg", ${t(TM.range + 0.4)});
      out("#gdef", ${t(TM.range + 1.4)}, 0.3); tl.to("#gdefg", { opacity: 0.55, duration: 0.3 }, ${t(TM.range + 1.4)}); pop("#lb-gd", ${t(TM.range + 1.6)});
      flash("#die", ${t(TM.die)}, 2, 0.4); pop("#lb-die", ${t(TM.die + 0.6)});
      // ===== L14 最后让作弊者押上质押金，被抓到就罚没。 —— 质押金 + 罚没章；焊缝环 ③ 变绿
      out("#lb-rg, #lb-gd", ${t(LS[14] - 0.2)}); tl.to("#stp2", { borderColor: "#1f9d55", backgroundColor: "#e5f4eb", duration: 0.3 }, ${t(LS[14] + 0.3)});
      pop("#lb-stk", ${t(TM.stake)}); KIT.stamp(tl, "slash", ${t(TM.slash - 0.6)}); pop("#lb-slash", ${t(TM.slash + 0.3)});
      out("#ring3r, #cl0, #cl1, #cl2, #cl3", ${t(TM.slash + 0.3)}, 0.3); fadeIn("#ring3g", ${t(TM.slash + 0.3)}, 0.3);
`,
});
