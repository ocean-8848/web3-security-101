// ep30/seg5「⑤ 合规钩子」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.defD（BRIEF）；L0 右移到 tokenE。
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
// ends static on CAMS.isoE
import { segInit, codeCard, codeRowY, ck, kw, evt, gtag, at, Wp, f } from "../../../kit/segbase.mjs";
import { G } from "../../../kit/iso.mjs";
import * as O from "../../../kit/objects.mjs";
import * as X from "../../kit-ext/objects-ext.mjs";
import * as E1 from "../../../ep01/kit-ext/objects-ext.mjs";
import * as E2 from "../../../ep02/kit-ext/objects-ext.mjs";
import * as E4 from "../../../ep04/kit-ext/objects-ext.mjs";
import * as E6 from "../../../ep06/kit-ext/objects-ext.mjs";
import * as E8 from "../../../ep08/kit-ext/objects-ext.mjs";
import * as E13 from "../../../ep13/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";

const S = segInit(import.meta.url, { cams: L.CAMS, ext: [E1, E2, E4, E6, E8, E13, X] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// ---------------------------------------------------------------- helpers
const R1 = (x) => Math.round(x * 10) / 10;
/** put an object that ignores opts.scale: wrap k around its ground point, rescale anchors; mv = outer movable group id */
const putK = (key, o, r, k, dy = 0, mv) => {
  const [gx, gy] = at(o);
  put(key, o, r, dy, { wrap: (svg) => { const s = `<g transform="translate(${R1(gx)},${R1(gy)}) scale(${k}) translate(${R1(-gx)},${R1(-gy)})">${svg}</g>`; return mv ? `<g id="${mv}">${s}</g>` : s; } });
  for (const n of Object.keys(A[key] || {})) { const p = A[key][n]; if (Array.isArray(p) && p.length === 2 && typeof p[0] === "number") A[key][n] = [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k]; }
};
const mvWrap = (id, hidden) => (svg) => `<g id="${id}"${hidden ? ' opacity="0"' : ""}>${svg}</g>`;
/** world delta (canvas px) between two ground points */
const dlt = (a, b, za = 0, zb = 0) => { const p = Wp(a.u, a.v, za), q = Wp(b.u, b.v, zb); return [R1(q[0] - p[0]), R1(q[1] - p[1])]; };
const P = (o, z = 0) => Wp(o.u, o.v, z);
const rel = (o, du, dv, extra = {}) => ({ u: o.u + du, v: o.v + dv, ...extra });
const poly = (pts, attrs) => `<polygon points="${pts.map((p) => p.map(R1).join(",")).join(" ")}" ${attrs}/>`;
/** iso ground rect around o (half extents du, dv) */
const groundRect = (o, du, dv, z = 0) => [P(rel(o, -du, -dv), z), P(rel(o, du, -dv), z), P(rel(o, du, dv), z), P(rel(o, -du, dv), z)];
const ellipseG = (o, r, n = 36) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return P(rel(o, r * Math.cos(a), r * Math.sin(a))); });
const zoneTag = (o, text) => { const [x, y] = P(o); return `<g><rect x="${R1(x - 110)}" y="${R1(y - 24)}" width="220" height="50" rx="10" fill="#fffdf8" stroke="#1d93ba" stroke-width="3"/><text x="${R1(x)}" y="${R1(y + 11)}" font-size="28" font-weight="900" text-anchor="middle" fill="#1d93ba">${text}</text></g>`; };
const ring = (o, id, color, dash, hidden) => { const [x, y] = P(o, 40); return `<g id="${id}"${hidden ? ' opacity="0"' : ""}><ellipse cx="${R1(x)}" cy="${R1(y)}" rx="34" ry="34" fill="none" stroke="${color}" stroke-width="9"${dash ? ' stroke-dasharray="10 7"' : ""}/></g>`; };

// ---------------------------------------------------------------- continuity: D 防御角 (seg4 ends on CAMS.defD)
add(L.D_FIELD, `<g>${poly(groundRect(L.D_FIELD, 470, 330), 'fill="#e6dccb" stroke="#cbbfa8" stroke-width="3"')}${[-2, -1, 0, 1, 2].map((i) => { const a = P(rel(L.D_FIELD, -470, i * 120)), b = P(rel(L.D_FIELD, 470, i * 120)); return `<line x1="${R1(a[0])}" y1="${R1(a[1])}" x2="${R1(b[0])}" y2="${R1(b[1])}" stroke="#cbbfa8" stroke-width="3"/>`; }).join("")}</g>`, -400);
add(L.D_RANGE, `<g>${L.D_HOTSPOTS.slice(1, 4).map((q) => poly(ellipseG(q, 150), 'fill="none" stroke="#2aa3c9" stroke-width="3" stroke-dasharray="8 6" opacity="0.8"')).join("")}</g>`, -390);
L.D_HOTSPOTS.forEach((q, i) => putK(`hs${i}`, q, O.rpc(q, { id: `hs${i}` }), q.scale));
putK("gpu", L.D_GPU, E2.gpuRig(L.D_GPU, { id: "gpu" }), L.D_GPU.scale);
putK("twr", L.D_TOWER, O.tower(L.D_TOWER, { id: "twr" }), L.D_TOWER.scale);
put("revoke", L.D_REVOKE, O.doc(L.D_REVOKE, { id: "revoke", standing: true, title: "吊销列表" }));
put("die", L.D_DIE, E2.die(L.D_DIE, { id: "die" }));
putK("stake", L.D_STAKE, O.safe(L.D_STAKE, { id: "stake" }), L.D_STAKE.scale);
putK("slash", L.D_SLASH, O.seal(L.D_SLASH, { id: "slash", markText: "罚没" }), L.D_SLASH.scale);
add(L.D_TAG, zoneTag(L.D_TAG, "D · 矿机田"), -300);

// ---------------------------------------------------------------- shared: route, chain, seam ring ④, pipe
{ const a = P({ u: 8400, v: 0 }), b = P({ u: 15400, v: 0 });
  add({ u: 12000, v: -2000 }, `<line x1="${R1(a[0])}" y1="${R1(a[1])}" x2="${R1(b[0])}" y2="${R1(b[1])}" stroke="#2aa3c9" stroke-width="4" stroke-dasharray="14 10" opacity="0.7"/>`, -600); }
putK("chE", L.CHAINS.E, O.chain(L.CHAINS.E, { id: "chE", n: 3 }), 0.5);
putK("chD", L.CHAINS.D, O.chain(L.CHAINS.D, { id: "chD", n: 3 }), 0.5);
{ const a = P(rel(L.CHAINS.D, 330, 0), 40), b = P(rel(L.CHAINS.E, -330, 0), 40);
  add(rel(L.CHAINS.E, -400, 0), `<line x1="${R1(a[0])}" y1="${R1(a[1])}" x2="${R1(b[0])}" y2="${R1(b[1])}" stroke="#55595f" stroke-width="5" stroke-dasharray="16 8"/>`, -5); }
put("pipeE", L.PIPES.E.o, E1.pipe(L.PIPES.E.o, { id: "pipeE", pts: L.PIPES.E.pts }), -80);
add(L.SEAMS.E, ring(L.SEAMS.E, "ringE", "#2aa3c9") + ring(L.SEAMS.E, "ringE-r", "#e0453a", true, true) + ring(L.SEAMS.E, "ringE-g", "#1f9d55", false, true), 30);
add(L.E_TAG, zoneTag(L.E_TAG, "E · 合规典当行"), -300);

// ---------------------------------------------------------------- E 代币角
L.E_CERTS.forEach((q, i) => put(`cert${i}`, q, E6.shareCert(q, { id: `cert${i}`, text: "ERC-3643", scale: 1.4 }), 0, mvWrap(`cm${i}`)));
put("pass", L.E_PASS, E13.passport(L.E_PASS, { id: "pass", scale: L.E_PASS.scale, title: "链上身份", fields: ["身份", "国家", "资格"] }));
putK("gate", L.E_GATE, O.checkpoint(L.E_GATE, { id: "gate", n: "合规" }), L.E_GATE.scale);
put("issuer", L.E_ISSUER, O.person(L.E_ISSUER, { id: "issuer", role: "signer", scale: L.E_ISSUER.scale }));
putK("frz", L.E_FREEZE, O.padlock(L.E_FREEZE, { id: "frz" }), L.E_FREEZE.scale, 0, "lockmv");
putK("force", L.E_FORCE, O.seal(L.E_FORCE, { id: "force", markText: "强制", stamped: false }), L.E_FORCE.scale);

// ---------------------------------------------------------------- E 借贷池
put("bot", L.E_BOT, E8.liqBot(L.E_BOT, { id: "bot", scale: L.E_BOT.scale, scr: "清算" }), 0, mvWrap("botmv"));
put("liq", L.E_LIQUIDATOR, O.person(L.E_LIQUIDATOR, { id: "liq", role: "engineer", scale: L.E_LIQUIDATOR.scale }), 0, mvWrap("liqmv"));
put("pool", L.E_POOL, E4.tellerCounter(L.E_POOL, { id: "pool", scale: L.E_POOL.scale, sign: "POOL" }));
const PC = rel(L.E_POOL, -60, 120);   // collateral card on the customer side of the counter
put("pcert", PC, E6.shareCert(PC, { id: "pcert", text: "ERC-3643", scale: 1.4 }), 10, mvWrap("pcertg", true));
{ const PL = rel(PC, 40, 30); putK("plock", PL, O.padlock(PL, { id: "plock" }), 0.32, 20, "plockg"); }
put("bad", L.E_BADDEBT, O.ledgerBook(L.E_BADDEBT, { id: "bad", scale: L.E_BADDEBT.scale }));
put("badr", L.E_BADDEBT, O.ledgerBook(L.E_BADDEBT, { id: "badr", scale: L.E_BADDEBT.scale * 1.15, state: "attacker" }), 2, mvWrap("badrg", true));
L.E_DEPOSITORS.forEach((q, i) => put(`dep${i}`, q, O.person(q, { id: `dep${i}`, scale: q.scale })));
putK("bal", L.E_BAL, E1.balance(L.E_BAL, { id: "bal" }), L.E_BAL.scale);
// rollback arrows ×3 (red, curving back from the counter toward the liquidator)
{ const s = A.pool.slot ?? A.pool.customer;
  const arr = [0, 1, 2].map((i) => { const x = s[0] - 40, y = s[1] - 40 - i * 34;
    return `<g id="rb${i}" opacity="0"><path d="M${R1(x + 60)},${R1(y)} Q${R1(x)},${R1(y - 34)} ${R1(x - 60)},${R1(y)}" fill="none" stroke="#e0453a" stroke-width="6" stroke-dasharray="10 6"/>${poly([[x - 74, y + 4], [x - 52, y - 14], [x - 50, y + 12]], 'fill="#e0453a"')}</g>`; });
  add(rel(L.E_POOL, 0, 400), arr.join(""), 0); }
// bad debt spreads: red dashed lines ledger → each depositor
{ const c = A.bad.center; const lines = L.E_DEPOSITORS.map((q, i) => { const t = A[`dep${i}`].top;
    return `<path d="M${R1(c[0])},${R1(c[1])} Q${R1((c[0] + t[0]) / 2)},${R1(Math.min(c[1], t[1]) - 60)} ${R1(t[0])},${R1(t[1] - 6)}" fill="none" stroke="#e0453a" stroke-width="4" stroke-dasharray="10 7"/>`; });
  add(rel(L.E_DEPOSITORS[3], 0, 300), S.hid("spread", lines.join("")), 0); }

// ---------------------------------------------------------------- E 链下角
putK("cust", L.E_CUSTODY, O.safe(L.E_CUSTODY, { id: "cust" }), L.E_CUSTODY.scale);
put("audit", L.E_AUDIT, O.doc(L.E_AUDIT, { id: "audit", standing: true, title: "储备审计" }));
put("redeem", L.E_REDEEM, E1.signBoard(L.E_REDEEM, { id: "redeem", style: "plate", text: "赎回权" }));
{ const c = A.cust.center; const zz = [[0, -70], [-14, -40], [10, -10], [-12, 22], [8, 52]].map(([dx, dy]) => [c[0] + 50 + dx, c[1] + dy]);
  add(rel(L.E_CUSTODY, 0, 200), `<g id="crack" opacity="0"><polyline points="${zz.map((p) => p.map(R1).join(",")).join(" ")}" fill="none" stroke="#e0453a" stroke-width="6" stroke-dasharray="9 6"/></g>`, 0); }

// ---------------------------------------------------------------- E 防御角
const ex = (X0, Y0) => ({ u: Math.round(L.U_E + 0.8192 * X0 - 1.1472 * Y0), v: Math.round(0.5736 * X0 + 1.6383 * Y0) });
add(L.E_FENCE, `<g id="fence" opacity="0">${poly(groundRect(L.E_FENCE, 170, 120), 'fill="rgba(42,163,201,0.08)" stroke="#1d93ba" stroke-width="5"')}${groundRect(L.E_FENCE, 170, 120).map((p) => `<line x1="${R1(p[0])}" y1="${R1(p[1])}" x2="${R1(p[0])}" y2="${R1(p[1] - 40)}" stroke="#1d93ba" stroke-width="6"/>`).join("")}${poly(groundRect(L.E_FENCE, 170, 120, 40), 'fill="none" stroke="#1d93ba" stroke-width="4"')}</g>`, -60);
put("iso", L.E_ISO, E4.tellerCounter(L.E_ISO, { id: "iso", scale: L.E_ISO.scale, sign: "ISO", teller: false }));
put("brk", L.E_BREAKER, O.knifeSwitch(L.E_BREAKER, { id: "brk", on: false }), 0, { wrap: (svg) => { const [gx, gy] = at(L.E_BREAKER), k = L.E_BREAKER.scale; return `<g transform="translate(${R1(gx)},${R1(gy)}) scale(${k}) translate(${R1(-gx)},${R1(-gy)})">${svg}</g>`; } });
{ const [gx, gy] = at(L.E_BREAKER), k = L.E_BREAKER.scale; for (const n of Object.keys(A.brk)) { const p = A.brk[n]; if (Array.isArray(p) && typeof p[0] === "number") A.brk[n] = [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k]; } }
put("wlist", L.E_WHITELIST, O.doc(L.E_WHITELIST, { id: "wlist", standing: true, title: "清算人白名单" }));
const GOLD = ex(230, 190);
{ const bars = []; [[0, 0, 0], [40, 0, 0], [80, 0, 0], [20, 0, 1], [60, 0, 1]].forEach(([du, dv, l]) => {
    const o = rel(GOLD, du - 40, dv), z = l * 16, top = groundRect(o, 18, 30, z + 16), bot = groundRect(o, 18, 30, z);
    bars.push(poly([bot[3], bot[2], top[2], top[3]], 'fill="#c9962a" stroke="#8a6414" stroke-width="2"') + poly([bot[1], bot[2], top[2], top[1]], 'fill="#b5841f" stroke="#8a6414" stroke-width="2"') + poly(top, 'fill="#f0c24b" stroke="#8a6414" stroke-width="2"')); });
  add(GOLD, `<g id="gold">${bars.join("")}</g>`, 0); }

// ---------------------------------------------------------------- 世界标签
const certTop = (i) => up(at(L.E_CERTS[i]), 30);
lb("lb-erc", up(at(L.E_CERTS[1]), 70), "ERC-3643", "lab-cs");
lb("lb-k0", certTop(0), "美债", "lab-cs lab-sm");
lb("lb-k1", [at(L.E_CERTS[1])[0] - 60, at(L.E_CERTS[1])[1] - 10], "基金份额", "lab-cs lab-sm", "r");
lb("lb-k2", [at(L.E_CERTS[2])[0] + 60, at(L.E_CERTS[2])[1] - 10], "证券型代币", "lab-cs lab-sm", "l");
lb("lb-gate", up(A.gate.top, 6), "身份注册表 · 合规模块", "lab-g lab-sm");
lb("lb-pass", up(A.pass.top, 8), "链上身份", "lab-cs lab-sm");
lb("lb-issuer", up(A.issuer.top, 6), "发行方", "lab-ink lab-sm");
const LOCK_AT = up(at(L.E_CERTS[1]), 0);
lb("lb-frz", [LOCK_AT[0] - 40, LOCK_AT[1] + 30], "冻结", "lab-rs lab-sm", "r");
lb("lb-force", up(A.force.top ?? at(L.E_FORCE), 6), "强制划转", "lab-rs lab-sm");
const FN = [up(A.gate.top, 60), [LOCK_AT[0] - 40, LOCK_AT[1] + 90], up(A.force.top ?? at(L.E_FORCE), 60)];
FN.forEach((p, i) => { lb(`fn${i}`, p, "功能", "lab-gs lab-sm"); lb(`hz${i}`, p, "隐患", "lab-rs lab-sm"); });
lb("lb-pool", up(A.pool.top, 6), `借贷池 ${gtag("示例")}`, "lab-ink");
lb("lb-black", up(at(PC, 0, 0, 70), 34), "黑名单", "lab-rs lab-sm");
lb("lb-liq", up(A.liq.top, 6), "清算人", "lab-ink lab-sm");
lb("lb-rb", [A.pool.slot[0] - 110, A.pool.slot[1] - 40], "交易回滚", "lab-r lab-sm", "r");
lb("lb-bot", up(A.bot.top, 6), "清算机器人", "lab-cs lab-sm");
lb("lb-nowl", [at(L.E_GATE)[0] + 30, at(L.E_GATE)[1] + 40], "不在白名单", "lab-rs lab-sm", "t");
lb("lb-bad", [A.bad.center[0] - 120, A.bad.center[1] + 10], "坏账", "lab-rs lab-sm", "r");
lb("lb-dep", [at(L.E_DEPOSITORS[3])[0] + 50, at(L.E_DEPOSITORS[3])[1] - 30], "存款人", "lab-ink lab-sm", "l");
lb("lb-panL", up(A.bal.panL, 6), "总资产", "lab-cs lab-sm");
lb("lb-panR", up(A.bal.panR, 6), "余额", "lab-cs lab-sm");
lb("lb-ok", up(A.cust.top, 70), "代币合约 ✓", "lab-gs");
lb("lb-cust", up(A.cust.top, 6), "托管银行", "lab-ink lab-sm");
lb("lb-split", [A.cust.center[0] - 90, A.cust.center[1] + 30], "破产隔离不足", "lab-r lab-sm", "r");
lb("lb-audit", up(A.audit.top, 6), "审计造假", "lab-rs lab-sm");
lb("lb-redeem", up(A.redeem.top, 6), "赎回落空", "lab-r lab-sm");
lb("lb-iso", up(A.iso.top, 6), "隔离池", "lab-cs");
lb("lb-gold", up(at(GOLD), 70), "蓝筹", "lab-gs lab-sm");
lb("lb-wl", up(A.wlist.top, 6), "清算机器人 ✓", "lab-gs lab-sm");
lb("lb-brk", up(A.brk.top, 6), "熔断预案", "lab-gs lab-sm");

// ---------------------------------------------------------------- 屏幕层卡片
const C = { x: 560, y: 120, w: 900 };
const card = codeCard("cc", { ...C, head: "金库不变量", mono: true, rows: [
  { html: "totalAssets == balanceOf(vault)" },
  { html: "forcedTransfer(vault, to, amt)", chip: "不经 approve", chipCls: "x" }] });
S.curve("cv0", [C.x + C.w + 4, codeRowY(C.y, 0)], S.scr("poolE", A.bal.pivot ?? A.bal.top), { color: "#2aa3c9" });
S.curve("cv1", [C.x + C.w + 4, codeRowY(C.y, 1)], S.scr("poolE", A.force.mark ?? at(L.E_FORCE)), { color: "#e0453a", c1: [C.x + C.w + 200, codeRowY(C.y, 1) + 300], c2: [S.scr("poolE", at(L.E_FORCE))[0] + 200, S.scr("poolE", at(L.E_FORCE))[1] - 100] });
const html = card;
const css = "";

// ---------------------------------------------------------------- 词语时刻
const TM = {
  k0: w("美债", 2), k1: w("基金份额", 2), k2: w("证券型代币", 2),
  frz: w("冻结", 4), force: w("强制", 4),
  rb: w("回滚", 9), bad: w("坏账", 11), split: w("破产隔离", 14), audit: w("储备审计", 14), redeem: w("赎回权", 14),
  gold: w("蓝筹", 15), wl: w("白名单", 16), brk: w("熔断预案", 16),
};
const t = (x) => f(x);
// moves (world canvas px)
const C0 = L.E_CERTS[0];
const dGateIn = dlt(C0, rel(L.E_GATE, -170, 30)), dGateOut = dlt(C0, rel(L.E_GATE, 170, 30));
const dLock = dlt(L.E_FREEZE, L.E_CERTS[1]);
const dFly = dlt(L.E_CERTS[2], rel(L.E_CERTS[2], 260, -40), 0, 120);
const dLunge = dlt(L.E_LIQUIDATOR, rel(L.E_LIQUIDATOR, 170, 70));
const dBot = dlt(L.E_BOT, rel(L.E_BOT, -150, 20));
const gx0 = Wp(0, 0);
// grid/box: cover D 防御角 → E 隔离池
const BOX = [6600, -4800, 6300, 2700];
const cs = [[BOX[0], BOX[1]], [BOX[0] + BOX[2], BOX[1]], [BOX[0], BOX[1] + BOX[3]], [BOX[0] + BOX[2], BOX[1] + BOX[3]]].map(([x, y]) => G(x, y));
const GRID = { u0: Math.floor(Math.min(...cs.map((q) => q.u))), u1: Math.ceil(Math.max(...cs.map((q) => q.u))), v0: Math.floor(Math.min(...cs.map((q) => q.v))), v1: Math.ceil(Math.max(...cs.map((q) => q.v))) };

S.build({
  cam0: "defD", sub: "功能也是隐患",
  grid: GRID, box: BOX,
  shown: [], css, html,
  terms: [
    { id: "t0", t: "RWA", d: "在链上代表的现实世界资产", at: w("RWA", 1) },
    { id: "t1", t: "身份注册表", d: "记录地址对应身份的链上名单", at: w("身份注册表", 3) },
    { id: "t2", t: "DeFi", d: "无需许可的链上金融协议", at: w("DeFi", 6) },
    { id: "t3", t: "清算", d: "抵押不足时卖掉抵押品还债", at: w("清算", 9) },
    { id: "t4", t: "破产隔离", d: "托管资产不受托管方破产牵连", at: w("破产隔离", 14) },
  ],
  js: `
      // SHOTS
      // ===== L0 最后一道接缝，是合规。  D → E 全景（焊缝环 ④）→ tokenE
      cam(${t(LS[0])}, "E", 1.3); bump("#ringE", ${t(LS[0] + 1.3)}, 1.25, 2);
      cam(${t(LS[1] - 0.6)}, "tokenE", 1.0);
      // ===== L1 ERC-3643，机构级 RWA 的合规标准
      pop("#lb-erc", ${t(LS[1] + 0.6)}); bump("#cm0, #cm1, #cm2", ${t(LS[1] + 0.8)}, 1.12, 1);
      // ===== L2 美债 / 基金份额 / 证券型代币
      out("#lb-erc", ${t(TM.k0 - 0.25)}); pop("#lb-k0", ${t(TM.k0)}); pop("#lb-k1", ${t(TM.k1)}); pop("#lb-k2", ${t(TM.k2)});
      // ===== L3 转账前查身份注册表 + 合规模块：护照打勾，横杆抬起，卡过关
      out("#lb-k0, #lb-k1, #lb-k2", ${t(LS[3] - 0.2)}); pop("#lb-gate", ${t(LS[3] + 0.1)}); pop("#lb-pass", ${t(LS[3] + 0.3)});
      tl.to("#cm0", { x: ${dGateIn[0]}, y: ${dGateIn[1]}, duration: 1.0, ease: "power2.inOut" }, ${t(LS[3] + 0.4)});
      X13.cover(tl, "pass", ${t(LS[3] + 1.4)}); [0, 1, 2].forEach((i) => X13.check(tl, "pass", ${t(LS[3] + 2.1)} + i * 0.3, i, "ok"));
      KIT.arm(tl, "gate", ${t(LS[3] + 3.2)}, true);
      tl.to("#cm0", { x: ${dGateOut[0]}, y: ${dGateOut[1]}, duration: 0.9, ease: "power2.inOut" }, ${t(LS[3] + 3.8)});
      KIT.arm(tl, "gate", ${t(LS[3] + 4.8)}, false);
      // ===== L4 发行方冻结（挂锁扣到卡上）+ 强制划转（公章一盖，卡飞走）
      out("#lb-pass", ${t(LS[4] - 0.2)}); pop("#lb-issuer", ${t(LS[4] + 0.1)}); X13.cover(tl, "pass", ${t(LS[4])}, false);
      tl.to("#lockmv", { x: ${dLock[0]}, y: ${dLock[1]}, duration: 0.9, ease: "power2.inOut" }, ${t(TM.frz - 0.3)}); pop("#lb-frz", ${t(TM.frz + 0.6)});
      pop("#lb-force", ${t(TM.force - 0.3)}); KIT.stamp(tl, "force", ${t(TM.force)});
      tl.to("#cm2", { x: ${dFly[0]}, y: ${dFly[1]}, opacity: 0.15, duration: 1.0, ease: "power2.in" }, ${t(TM.force + 0.6)});
      // ===== L5 合规世界里是功能
      out("#lb-frz, #lb-force, #lb-issuer", ${t(LS[5] - 0.2)}); [0, 1, 2].forEach((i) => pop("#fn" + i, ${t(LS[5] + 0.4)} + i * 0.25));
      // ===== L6 放进无许可 DeFi，成了隐患
      [0, 1, 2].forEach((i) => { out("#fn" + i, ${t(LS[6] + 1.0)} + i * 0.2, 0.15); pop("#hz" + i, ${t(LS[6] + 1.15)} + i * 0.2); });
      fadeIn("#ringE-r", ${t(LS[6] + 1.2)}); out("#ringE", ${t(LS[6] + 1.2)});
      // ===== L7 借贷池接受这种代币做抵押（示例）
      out("#hz0, #hz1, #hz2, #lb-gate", ${t(LS[7] - 0.2)}); cam(${t(LS[7])}, "poolE", 1.3);
      pop("#lb-pool", ${t(LS[7] + 1.3)}); fadeIn("#pcertg", ${t(LS[7] + 1.8)}, 0.4); bump("#pcertg", ${t(LS[7] + 2.3)}, 1.1, 1);
      // ===== L8 发行方冻结黑名单地址的抵押品
      fadeIn("#plockg", ${t(LS[8] + 0.6)}, 0.3); pop("#lb-black", ${t(LS[8] + 1.2)}); bump("#plockg", ${t(LS[8] + 2.2)}, 1.15, 2);
      // ===== L9 清算人来清算，交易一次次回滚（关键画面前半）
      pop("#lb-liq", ${t(LS[9])});
      [0, 1, 2].forEach((i) => { const t0 = ${t(LS[9] + 0.4)} + i * 1.0;
        tl.to("#liqmv", { x: ${dLunge[0]}, y: ${dLunge[1]}, duration: 0.35, ease: "power2.in" }, t0);
        tl.to("#liqmv", { x: 0, y: 0, duration: 0.4, ease: "power2.out" }, t0 + 0.4);
        fadeIn("#rb" + i, t0 + 0.35, 0.2); });
      pop("#lb-rb", ${t(TM.rb)});
      // ===== L10 清算机器人不在白名单，被合规关卡挡住
      pop("#lb-bot", ${t(LS[10] + 0.2)}); X8.botLamp(tl, "bot", ${t(LS[10] + 0.4)}, 1.2, 1);
      [0, 1].forEach((i) => { const t0 = ${t(LS[10] + 1.4)} + i * 0.9;
        tl.to("#botmv", { x: ${dBot[0]}, y: ${dBot[1]}, duration: 0.35, ease: "power2.in" }, t0);
        tl.to("#botmv", { x: 0, y: 0, duration: 0.4, ease: "back.out(2)" }, t0 + 0.38); });
      flash("#gate-arm", ${t(LS[10] + 1.7)}, 2); pop("#lb-nowl", ${t(LS[10] + 2.0)});
      // ===== L11 坏账累积，转嫁给所有存款人（关键画面后半）
      fadeIn("#badrg", ${t(TM.bad)}, 0.4); out("#bad", ${t(TM.bad)}); pop("#lb-bad", ${t(TM.bad + 0.3)}); bump("#badrg", ${t(TM.bad + 0.6)}, 1.08, 2);
      fadeIn("#spread", ${t(LS[11] + 2.0)}, 0.6); pop("#lb-dep", ${t(LS[11] + 2.4)});
      // ===== L12 强制转账打破金库账本：代码卡 C + 天平倾斜
      out("#lb-liq, #lb-rb, #lb-bot, #lb-nowl, #lb-black, #lb-pool, #lb-dep", ${t(LS[12] - 0.2)});
      pop("#cc", ${t(LS[12] + 0.1)}); pop("#lb-panL", ${t(LS[12] + 0.5)}); pop("#lb-panR", ${t(LS[12] + 0.7)}); draw("cv0", ${t(LS[12] + 0.6)});
      hot("#cc-r1", ${t(LS[12] + 1.6)}); pop("#cc-c1", ${t(LS[12] + 1.8)}, 0.2); draw("cv1", ${t(LS[12] + 1.6)}); KIT.stamp(tl, "force", ${t(LS[12] + 2.2)});
      X1.tilt(tl, "bal", ${t(LS[12] + 3.0)}, -16); KIT.broke(tl, "bal", ${t(LS[12] + 3.6)}, { ghost: 1, badge: false }); hot("#cc-r0", ${t(LS[12] + 3.6)});
      // ===== L13 代币合约本身毫无漏洞
      out("#cc, #cv0, #cv1, #lb-panL, #lb-panR, #lb-bad", ${t(LS[13] - 0.2)}); cam(${t(LS[13])}, "custodyE", 1.3);
      pop("#lb-cust", ${t(LS[13] + 1.2)}); pop("#lb-ok", ${t(LS[13] + 1.6)});
      // ===== L14 托管破产隔离不足 / 审计造假 → 赎回落空
      fadeIn("#crack", ${t(TM.split)}, 0.3); pop("#lb-split", ${t(TM.split + 0.3)});
      KIT.broke(tl, "audit", ${t(TM.audit + 0.2)}); pop("#lb-audit", ${t(TM.audit + 0.4)});
      tl.to("#redeem", { opacity: 0.35, duration: 0.5 }, ${t(TM.redeem + 0.3)}); pop("#lb-redeem", ${t(TM.redeem + 0.5)});
      // ===== L15 独立隔离池，不和蓝筹混在一起
      out("#lb-ok, #lb-cust, #lb-split, #lb-audit, #lb-redeem", ${t(LS[15] - 0.2)}); cam(${t(LS[15])}, "isoE", 1.3);
      fadeIn("#fence", ${t(LS[15] + 1.4)}, 0.5); pop("#lb-iso", ${t(LS[15] + 1.8)}); pop("#lb-gold", ${t(TM.gold)});
      // ===== L16 清算人白名单 + 冻结熔断预案；焊缝环 ④ 变绿
      pop("#lb-wl", ${t(TM.wl)}); KIT.toggle(tl, "brk", ${t(TM.brk)}, true); pop("#lb-brk", ${t(TM.brk + 0.4)});
      fadeIn("#ringE-g", ${t(TM.brk + 0.6)}); out("#ringE-r", ${t(TM.brk + 0.6)});
`,
});
