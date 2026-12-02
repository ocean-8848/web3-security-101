// ep30/seg6「⑥ 接缝在哪」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.isoE（BRIEF）。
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
import { segInit, ck, kw, gtag, at, Wp, f } from "../../../kit/segbase.mjs";
import * as O from "../../../kit/objects.mjs";
import * as X from "../../kit-ext/objects-ext.mjs";
import * as E1 from "../../../ep01/kit-ext/objects-ext.mjs";
import * as E2 from "../../../ep02/kit-ext/objects-ext.mjs";
import * as E4 from "../../../ep04/kit-ext/objects-ext.mjs";
import * as E5 from "../../../ep05/kit-ext/objects-ext.mjs";
import * as E6 from "../../../ep06/kit-ext/objects-ext.mjs";
import * as E8 from "../../../ep08/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";
// ends static on CAMS.wide (series finale: end card, no next episode)

// 段内镜头：问询台前排特写（不含背后链段和区牌，比 CAMS.deskF 近一倍）
const deskN = L.fit([...L.R.desk.slice(0, 8), ...L.R.metaphor, ...L.INSIDE.F], [100, 280, 1820, 860]);   // 不含接缝清单板、问询台牌
const S = segInit(import.meta.url, { cams: { ...L.CAMS, deskN }, ext: [X, E1, E2, E4, E5, E6, E8] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// 不支持 opts.scale 的物件：绕地面点包一层并换算 anchors（SEGBASE 常见坑 1）
const sc = (key, gx, gy, k) => {
  for (const n of Object.keys(A[key])) {
    const p = A[key][n];
    if (Array.isArray(p) && p.length === 2 && typeof p[0] === "number") A[key][n] = [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k];
  }
};
const wput = (key, o, r, k, dy = 0, opts = {}) => {
  const [gx, gy] = at(o);
  put(key, o, r, dy, { ...opts, wrap: (svg) => `<g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g>` });
  sc(key, gx, gy, k);
};
const K = (o) => o.scale;
const BACK = { u: 60000, v: -60000 };   // add() 用：画在最底层

// ---------------------------------------------------------------- 参观路线 + 链上账本连接线（最底层）
{
  const [x0, y0] = at(L.routeAt(L.ROUTE_U[0])), [x1, y1] = at(L.routeAt(L.ROUTE_U[1]));
  add(BACK, `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#2aa3c9" stroke-width="10" stroke-dasharray="44 36" stroke-linecap="round" opacity="0.45" fill="none"/>`);
  const ks = ["A", "B", "C", "D", "E", "F"].map((z) => Wp(L.CHAINS[z].u, L.CHAINS[z].v, 25));
  add(BACK, `<path d="M${ks.map((q) => q.map(Math.round).join(" ")).join("L")}" stroke="#4b4f56" stroke-width="12" stroke-dasharray="26 10" stroke-linecap="round" fill="none"/>`);
}

// ---------------------------------------------------------------- 世界物件
// 链上账本（每区一段）+ 焊缝环 ①–④ + 管道
for (const z of ["A", "B", "C", "D", "E", "F"]) { const q = L.CHAINS[z]; wput(`ch${z}`, q, O.chain(q, { id: `ch${z}`, n: 3, labels: ["", "", ""] }), K(q)); }
for (const z of ["A", "C", "D", "E"]) {
  const r = L.PIPES[z]; put(`pp${z}`, r.o, E1.pipe(r.o, { id: `pp${z}`, pts: r.pts }));
  const [cx, cy] = Wp(L.SEAMS[z].u, L.SEAMS[z].v, 60);
  add(L.SEAMS[z], `<g id="seam${z}"><ellipse cx="${cx}" cy="${cy}" rx="34" ry="34" fill="none" stroke="#1c1c1c" stroke-width="14" opacity="0.25"/><ellipse cx="${cx}" cy="${cy}" rx="34" ry="34" fill="none" stroke="#2aa3c9" stroke-width="9"/></g>`, 5);
}
// A 发射台
put("ramp", L.A_RAMP, X.bondingRamp(L.A_RAMP, { id: "ramp", level: 0.6 }));
wput("asafe", L.A_SAFE, O.safe(L.A_SAFE, { id: "asafe", gold: true }), K(L.A_SAFE));
L.A_BUYERS.forEach((q, i) => put(`ab${i}`, q, O.person(q, { id: `ab${i}`, scale: q.scale })));
// B 毕业码头
put("bbelt", L.B_BELT, E2.conveyor(L.B_BELT, { id: "bbelt", len: 360, width: 80 }));
put("bpool", L.B_POOL, E8.ammPool(L.B_POOL, { id: "bpool", scale: L.B_POOL.scale }));
put("bvend", L.B_VEND, E1.miniVend(L.B_VEND, { id: "bvend", kind: "token", scale: L.B_VEND.scale }));
wput("bsim", L.B_SIM, O.checkpoint(L.B_SIM, { id: "bsim", n: "✓" }), K(L.B_SIM));
// C 暗箱机房
put("cbox", L.C_BOX, X.gloveBox(L.C_BOX, { id: "cbox" }));
L.C_KMS.forEach((q, i) => wput(`ck${i}`, q, O.rack(q, { id: `ck${i}`, tag: `KMS${i + 1}` }), K(q)));
// D 矿机田
L.D_HOTSPOTS.forEach((q, i) => wput(`dh${i}`, q, O.rpc(q, { id: `dh${i}` }), K(q)));
wput("dgpu", L.D_GPU, E2.gpuRig(L.D_GPU, { id: "dgpu" }), K(L.D_GPU));
// E 合规典当行（隔离池角 = 上一段结尾 isoE 的画面）
L.E_CERTS.forEach((q, i) => put(`ec${i}`, q, E6.shareCert(q, { id: `ec${i}` })));
wput("egate", L.E_GATE, O.checkpoint(L.E_GATE, { id: "egate", n: "合规" }), K(L.E_GATE));
put("epool", L.E_POOL, E4.tellerCounter(L.E_POOL, { id: "epool", scale: L.E_POOL.scale }));
wput("ecust", L.E_CUSTODY, O.safe(L.E_CUSTODY, { id: "ecust" }), K(L.E_CUSTODY));
{
  const [fx, fy] = at(L.E_FENCE), pts = [];
  for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2; pts.push([fx + Math.cos(a) * 150, fy + Math.sin(a) * 60]); }
  const posts = pts.slice(0, 16).map(([x, y]) => `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y - 26).toFixed(1)}" stroke="#1f9d55" stroke-width="4"/>`).join("");
  add({ u: L.E_FENCE.u + 400, v: L.E_FENCE.v - 400 }, `<g id="efence"><path d="M${pts.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L")}" fill="#1f9d55" fill-opacity="0.08" stroke="#1f9d55" stroke-width="4"/>${posts}<path d="M${pts.map(([x, y]) => `${x.toFixed(1)} ${(y - 22).toFixed(1)}`).join("L")}" fill="none" stroke="#1f9d55" stroke-width="3"/></g>`);
}
put("eiso", L.E_ISO, E4.tellerCounter(L.E_ISO, { id: "eiso", scale: L.E_ISO.scale, teller: false }));
wput("ebrk", L.E_BREAKER, O.knifeSwitch(L.E_BREAKER, { id: "ebrk" }), K(L.E_BREAKER));
put("ewl", L.E_WHITELIST, O.doc(L.E_WHITELIST, { id: "ewl", standing: true, title: "清算人白名单", lines: [] }));
// F 问询台（本段主场）
wput("fdesk", L.F_DESK, O.desk(L.F_DESK, { id: "fdesk" }), K(L.F_DESK));
put("fsign", L.F_SIGN, E1.signBoard(L.F_SIGN, { id: "fsign", style: "plate", text: "问询台" }));
put("fuser", L.F_USER, O.person(L.F_USER, { id: "fuser", scale: L.F_USER.scale }));
wput("fphone", L.F_PHONE, O.phone(L.F_PHONE, { id: "fphone" }), K(L.F_PHONE));
wput("fcheck", L.F_CHECK, O.checkpoint(L.F_CHECK, { id: "fcheck", n: "?" }), K(L.F_CHECK));
put("fcert", L.F_CERT, E6.shareCert(L.F_CERT, { id: "fcert", scale: L.F_CERT.scale, text: "RWA" }));
put("fcust", L.F_CUSTODY, O.doc(L.F_CUSTODY, { id: "fcust", title: "托管 · 赎回 · 冻结", lines: ["托管结构", "赎回门槛", "冻结条款"] }));
wput("frpc", L.F_RPC, O.rpc(L.F_RPC, { id: "frpc" }), K(L.F_RPC));
put("frules", L.F_RULES, O.doc(L.F_RULES, { id: "frules", title: "奖励规则", lines: ["设备身份", "排放规则"] }));
wput("froles", L.F_ROLES, E5.roleBoard(L.F_ROLES, { id: "froles", hooks: 5, mode: "keys", title: "接缝清单", noteOn: false, groupOn: false }), K(L.F_ROLES));
// 比方角（前排）：手套箱 · 摇篮上的计步手机 · 房产证 → 典当行
put("fglove", L.F_GLOVE, X.gloveBox(L.F_GLOVE, { id: "fglove", scale: L.F_GLOVE.scale, hatch: "open", label: "黑箱" }), 0, { grow: true });
{
  const [cx, cy] = at(L.F_CRADLE);
  S.add(L.F_CRADLE, S.hid("fcradle", `<path d="M${cx - 60} ${cy - 8}Q${cx} ${cy + 34} ${cx + 60} ${cy - 8}" fill="none" stroke="#8a6a44" stroke-width="10" stroke-linecap="round"/><path d="M${cx - 48} ${cy - 4}L${cx + 48} ${cy - 4}" stroke="#b08a5c" stroke-width="8" stroke-linecap="round"/>`), -2);
}
{
  const [gx, gy] = at(L.F_PEDO), k = K(L.F_PEDO);
  put("fpedo", L.F_PEDO, O.phone(L.F_PEDO, { id: "fpedo" }), 0, {
    wrap: (svg) => `<g id="fpedo-rock" opacity="0"><g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g></g>` });
  sc("fpedo", gx, gy, k);
}
put("fdeed", L.F_DEED, O.doc(L.F_DEED, { id: "fdeed", title: "房产证", lines: ["产权人"], stamp: true, stampText: "查封" }), 0, { grow: true });
put("fpawn", L.F_PAWN, E4.tellerCounter(L.F_PAWN, { id: "fpawn", scale: L.F_PAWN.scale }), 0, { grow: true });
// L9 两道竖隔线（比方物件之间）
{
  const mk = (p, q) => { const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2; return `<path d="M${x.toFixed(0)} ${(y - 150).toFixed(0)}L${x.toFixed(0)} ${(y + 40).toFixed(0)}" stroke="#1c1c1c" stroke-width="5" stroke-dasharray="14 10"/>`; };
  S.add({ u: L.F_PEDO.u, v: L.F_PEDO.v + 200 }, S.hid("fdiv", mk(A.fglove.ground, A.fpedo.ground) + mk(A.fpedo.ground, A.fdeed.ground)));
}

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
lb("lb-desk", up(A.fdesk.top, 6), "今天就能做的事", "lab-cs lab-sm");
lb("lb-sell", up(A.fcheck.top, 8), "能卖 ✓", "lab-g lab-sm");
lb("lb-tax", up(A.fcheck.top, 100), "税率正常 ✓", "lab-g lab-sm");
lb("lb-mint", up(A.fcheck.top, 192), "无增发 · 拉黑 ✓", "lab-g lab-sm");
lb("lb-chase", up(A.fuser.top, 6), "高滑点追高 ✕", "lab-rs lab-sm");
lb("lb-cust", [A.fcust.ground[0] + 40, A.fcust.ground[1] + 16], "托管 ✓ · 赎回门槛 ✓ · 冻结条款 ✓", "lab-g lab-sm", "t");
lb("lb-rwa", up(A.fcert.top, 6), "RWA", "lab-cs lab-sm");
lb("lb-rpc", up(A.frpc.top, 6), "矿机", "lab-cs lab-sm");
lb("lb-rules", [A.frules.ground[0], A.frules.ground[1] + 20], "身份 · 规则透明 ✓", "lab-g lab-sm", "t");
lb("lb-payback", up(A.frules.top, 6), "回本模型 ✕", "lab-rs lab-sm");
lb("lb-glove", up(A.fglove.top, 6), "戴手套在黑箱里算账", "lab-ink lab-sm");
lb("lb-pedo", [A.fpedo.ground[0], A.fpedo.ground[1] + 50], "按步数发奖金", "lab-ink lab-sm", "t");
lb("lb-deed", up(A.fpawn.top, 6), `查封的房产证进典当行 ${gtag("比方", "font-size:18px")}`, "lab-ink lab-sm");
lb("lb-diff", up(A.fpedo.top, 150), "底层技术差别极大", "lab-rs lab-sm");

// 小坡道图标（L2）：屏幕层 SVG，游标近顶
const RAMPICON = `<svg id="ic-ramp" class="hide" style="position:absolute;left:1500px;top:300px" width="260" height="150" viewBox="0 0 260 150"><path d="M10 140L250 140L250 20Q140 120 10 130Z" fill="#c9a26b" stroke="#6b4a24" stroke-width="4"/><circle cx="222" cy="52" r="14" fill="#e3b341" stroke="#8a6a1c" stroke-width="3"/><path d="M250 20L250 -0" stroke="#1c1c1c" stroke-width="3"/><path d="M250 2L228 9L250 16Z" fill="#2aa3c9"/></svg>`;

// ---------------------------------------------------------------- 屏幕层卡片
const sw = (p) => S.scr("wide", p).map(Math.round);
const seamScr = (z) => sw(Wp(L.SEAMS[z].u, L.SEAMS[z].v, 60));
const ZS = { A: seamScr("A"), C: seamScr("C"), D: seamScr("D"), E: seamScr("E") };
const ring = (id, [x, y], r = 22) => `<div id="${id}" class="ring hide" style="left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px"></div>`;
// 接缝清单（顶部一排，五格）：顺序 = 讲稿 L7 的顺序
const LIST = [["sl0", "密文权限"], ["sl1", "证明输入"], ["sl2", "设备私钥"], ["sl3", "合规钩子"], ["sl4", "迁移与特权"]];
const listHtml = kw("kw-list", `接缝清单 ${gtag("解读")}`, { x: 60, y: 118, size: 30, accent: "#2aa3c9" }) +
  LIST.map(([id, txt], i) => ck(id, txt, { x: 396 + i * 292, y: 120, w: 282, kind: "c" })).join("");
// L10：从每座场馆的主物件到焊缝环的青蓝虚线
const HERO = { A: A.asafe.center, C: A.cbox.center, D: A.dgpu.center, E: A.epool.center };
for (const z of ["A", "C", "D", "E"]) S.curve(`cv${z}`, sw(HERO[z]), ZS[z], { color: "#2aa3c9" });
console.log("wide screen points:", JSON.stringify({ ZS, hero: Object.fromEntries(Object.entries(HERO).map(([k, p]) => [k, sw(p)])), F: sw(A.fdesk.center) }));

const html = RAMPICON + listHtml +
  ring("rgC", ZS.C) + ring("rgD", ZS.D) + ring("rgE", ZS.E) + ring("rgA", ZS.A) +
  `<div id="tgC1" class="rtag hide" style="left:${ZS.C[0] - 130}px;top:${ZS.C[1] - 64}px">密文</div><div id="tgC2" class="rtag hide" style="left:${ZS.C[0] + 26}px;top:${ZS.C[1] - 64}px">证明</div>` +
  kw("kw-q", "新赛道的<b>接缝</b>，在哪里？", { x: 80, y: 250, size: 44, accent: "#2aa3c9" }) +
  kw("kw-trust", `外部信任假设 → <b>链上账本</b>`, { x: 1080, y: 770, size: 38, accent: "#1d93ba" }) +
  kw("kw-end", `没消灭旧漏洞 · 战场延伸到<b>接缝</b> ${gtag("解读")}`, { x: 1000, y: 690, size: 32, accent: "#e0453a" });
const css = `
    .ring { position: absolute; border-radius: 50%; border: 6px solid #2aa3c9; box-sizing: border-box; background: rgba(42,163,201,0.12); }
    .rtag { position: absolute; background: #ffffff; border: 2px solid #2aa3c9; border-radius: 8px; padding: 2px 10px; font-size: 28px; font-weight: 700; color: #1d93ba; white-space: nowrap; }`;

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {
  sim: w("模拟工具", 1), sell: w("能买也能卖", 1), tax: w("税率正常", 1), mint: w("增发", 1),
  grad: w("快毕业", 2), slip: w("高滑点", 2),
  rwa: w("RWA", 3), cust: w("托管", 3), redeem: w("赎回门槛", 3), freeze: w("冻结条款", 3),
  rpc: w("矿机", 4), payback: w("回本模型", 4), rules: w("奖励规则", 4),
  q: w("接缝", 6),
  s0: w("密文", 7), s1: w("证明", 7), s2: w("设备", 7), s3: w("合规", 7), s4: w("迁移", 7),
  glove: w("手套", 8), pedo: w("步数", 8), deed: w("房产证", 8), pawn: w("典当行", 8),
  diff: w("差别极大", 9),
  trust: w("外部", 10), ledger: w("链上账本", 10),
  write: w("写下来", 11), each: w("逐个核对", 11),
};
const t = (x) => f(x);
// 世界画布范围：A–F 所有物件外扩 900
const BOX = (() => {
  const R = Object.values(L.ZONE_RECTS).flat();
  const x0 = Math.min(...R.map((q) => q[0])) - 900, y0 = Math.min(...R.map((q) => q[1])) - 900;
  const x1 = Math.max(...R.map((q) => q[2])) + 900, y1 = Math.max(...R.map((q) => q[3])) + 900;
  return [Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0)];
})();
const DEED = [A.fpawn.center[0] - A.fdeed.center[0], A.fpawn.center[1] - 40 - A.fdeed.center[1]].map(Math.round);
const FLAB = "#lb-desk, #lb-sell, #lb-tax, #lb-mint, #lb-chase, #ic-ramp, #lb-cust, #lb-rwa, #lb-rpc, #lb-rules, #lb-payback";
const WIDE = "#kw-list, #sl0, #sl1, #sl2, #sl3, #sl4, #rgC, #rgD, #rgE, #rgA, #tgC1, #tgC2";

S.build({
  cam0: "isoE", sub: "外部信任，从哪里进来",
  grid: { u0: -2800, u1: 19200, v0: -2800, v1: 2800 }, box: BOX,   // 盖住 isoE · deskF · wide（A–F 全部）
  shown: [], css, html,
  terms: [
    { id: "t0", t: "滑点", d: "成交价偏离预期价的幅度", at: w("滑点", 2) },
  ],
  end: { title: "前沿赛道安全", line: "前沿赛道没有消灭旧漏洞，只是把战场延伸到了接缝上", next: "审计、测试与开发流程", at: LS[12] + 3.4, nextAt: w("下一集", 13) },
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // ===== L0 最后，今天就能做的事：镜头右移到问询台，问询台亮
      cam(${t(LS[0] - 0.2)}, "deskN", 1.8, "power2.inOut"); bump("#fdesk", ${t(LS[0] + 1.4)}, 1.05, 1); pop("#lb-desk", ${t(LS[0] + 1.5)});
      // ===== L1 手机 → 小关卡：能卖 · 税率正常 · 无增发拉黑 依次绿
      out("#lb-desk", ${t(LS[1] + 0.6)}); bump("#fphone", ${t(TM.sim)}, 1.06, 1); bump("#fcheck", ${t(TM.sim + 0.5)}, 1.05, 1);
      pop("#lb-sell", ${t(TM.sell)}); pop("#lb-tax", ${t(TM.tax)}); pop("#lb-mint", ${t(TM.mint)});
      // ===== L2 小坡道图标：游标近顶；红签 高滑点追高 ✕
      pop("#ic-ramp", ${t(TM.grad)}); pop("#lb-chase", ${t(TM.slip)});
      // ===== L3 RWA：托管 · 赎回门槛 · 冻结条款 逐项勾
      out("#lb-sell, #lb-tax, #lb-mint, #lb-chase, #ic-ramp", ${t(LS[3] - 0.2)});
      pop("#lb-rwa", ${t(TM.rwa)}); bump("#fcert", ${t(TM.rwa)}, 1.08, 1); bump("#fcust", ${t(TM.cust)}, 1.05, 1); pop("#lb-cust", ${t(TM.freeze)});
      // ===== L4 DePIN 矿机：回本模型 ✕，身份与规则透明 ✓
      pop("#lb-rpc", ${t(TM.rpc)}); bump("#frpc", ${t(TM.rpc)}, 1.06, 1); pop("#lb-payback", ${t(TM.payback)}); pop("#lb-rules", ${t(TM.rules)});
      // ===== L5 回到开头的问题：拉到全景，题卡回来
      out("${FLAB}", ${t(LS[5] - 0.2)}); cam(${t(LS[5])}, "wide", 1.6, "power2.inOut"); pop("#kw-q", ${t(LS[5] + 1.0)});
      // ===== L6 题卡高亮
      bump("#kw-q", ${t(TM.q)}, 1.06, 2);
      // ===== L7 关键画面：焊缝环依次亮 + 接缝清单五格
      out("#kw-q", ${t(LS[7] - 0.1)}); pop("#kw-list", ${t(LS[7] + 0.1)});
      pop("#rgC", ${t(TM.s0)}); pop("#tgC1", ${t(TM.s0 + 0.15)}); pop("#sl0", ${t(TM.s0 + 0.1)});
      pop("#tgC2", ${t(TM.s1)}); bump("#rgC", ${t(TM.s1)}, 1.2, 1); pop("#sl1", ${t(TM.s1 + 0.1)});
      pop("#rgD", ${t(TM.s2)}); pop("#sl2", ${t(TM.s2 + 0.1)});
      pop("#rgE", ${t(TM.s3)}); pop("#sl3", ${t(TM.s3 + 0.1)});
      pop("#rgA", ${t(TM.s4)}); pop("#sl4", ${t(TM.s4 + 0.1)});
      // ===== L8 比方角：手套黑箱 → 计步手机在摇篮上晃 → 查封房产证进典当行
      out("${WIDE}", ${t(LS[8] - 0.2)}); cam(${t(LS[8])}, "deskN", 1.6, "power2.inOut");
      grow("fglove", ${t(TM.glove - 0.4)}); X33.gloves(tl, "fglove", ${t(TM.glove)}, 1.6, 2); pop("#lb-glove", ${t(TM.glove + 0.2)});
      fadeIn("#fcradle", ${t(TM.pedo - 0.4)}, 0.3); fadeIn("#fpedo-rock", ${t(TM.pedo - 0.3)}, 0.3); pop("#lb-pedo", ${t(TM.pedo + 0.2)}); bump("#lb-pedo", ${t(TM.pedo + 1.3)}, 1.06, 1); bump("#lb-pedo", ${t(TM.pedo + 2.5)}, 1.06, 1);
      [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => tl.to("#fpedo-rock", { rotation: i % 2 ? -8 : 8, svgOrigin: "${A.fpedo.ground.map(Math.round).join(" ")}", duration: 0.4, ease: "sine.inOut" }, ${t(TM.pedo)} + i * 0.4));
      tl.to("#fpedo-rock", { rotation: 0, svgOrigin: "${A.fpedo.ground.map(Math.round).join(" ")}", duration: 0.3 }, ${t(TM.pedo + 3.2)});
      grow("fdeed", ${t(TM.deed - 0.3)}); grow("fpawn", ${t(TM.pawn - 0.6)});
      tl.to("#fdeed", { x: ${DEED[0]}, y: ${DEED[1]}, duration: 0.8, ease: "power2.inOut" }, ${t(TM.pawn)}); pop("#lb-deed", ${t(TM.pawn + 0.6)});
      // ===== L9 局限：两道竖隔线 + 底层技术差别极大
      fadeIn("#fdiv", ${t(TM.diff - 0.4)}, 0.3); pop("#lb-diff", ${t(TM.diff)});
      // ===== L10 拉到全景：四条青蓝虚线流向焊缝环
      out("#lb-glove, #lb-pedo, #lb-deed, #lb-diff", ${t(LS[10] - 0.2)}); cam(${t(LS[10])}, "wide", 1.6, "power2.inOut");
      ["#rgC", "#rgD", "#rgE", "#rgA"].forEach((s) => pop(s, ${t(TM.trust)}));
      ["cvC", "cvD", "cvE", "cvA"].forEach((id) => draw(id, ${t(TM.trust + 0.2)}, 0.8)); pop("#kw-trust", ${t(TM.ledger)});
      // ===== L11 成立前提：接缝清单五格依次打绿勾
      pop("#kw-list", ${t(LS[11] + 0.1)}); ["#sl0", "#sl1", "#sl2", "#sl3", "#sl4"].forEach((s) => pop(s, ${t(LS[11] + 0.2)}));
      [0, 1, 2, 3, 4].forEach((i) => tl.to("#sl" + i + "-i", { backgroundColor: "#1f9d55", duration: 0.2 }, ${t(TM.write)} + i * 0.4));
      // ===== L12 全景静止；收束；结束卡淡入
      pop("#kw-end", ${t(LS[12] + 0.3)});
      // ===== L13 这个系列就到这里（结束卡静止）
`,
});
