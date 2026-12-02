// ep28/seg3「③ 排版机出错」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.linesB（BRIEF）。
// 可用镜头（shared/layout.mjs 的 CAMS）：
//   wide         全景：A–F 整条签名之路，两条路线可见（seg6 L9–L11、L14 + 结束卡）
//   A            分区全景
//   poolsA       A 四个池子 + 点阵 + 后方小排版机（seg1 起点 L0–L1）
//   lockA        A 源码 + 审计章 + 两扇门两把同名锁 + 回调臂 + 槽位柜 + 小排版机（seg1 L2–L8）
//   hookA        A 池子 + 源码 + 题卡 + 小硬件钱包（seg1 L9–L12 终点；seg2 起点）
//   chequeB      B 主角支票 + 三层标签（seg2 L0–L4）
//   metaphorB    B 放大镜 → 排版机 → 跑腿员 → 验钞机 + 不成立角（seg2 L5–L12）
//   linesB       B 两条风险线全景（seg2 L13–L17 终点；seg3 起点）
//   vyperC       C Vyper 角：大排版机 + 槽位柜 + 门锁 + 回调臂 + 池子 + CEI 三张纸（seg3 L0–L10）
//   solcC        C solc 排版机 + 拨杆 + 两段字节码 + 天平 + 时钟（seg3 L11–L15）
//   poisonC      C 三个包裹 + CI 笔记本 + 本机文件 + 私钥（seg3 L16–L19）
//   guardC       C Bug 列表 + 版本锁 + 验证机 (+ solc 排版机的版本牌)（seg3 L20–L23 终点；seg4 起点）
//   wcD          D 二维码网页 + 手机 + 中继 + 两封请求 + Verify 路牌（seg4 L0–L5）
//   injectD      D 全局入口 + 三块扩展 + 三块声明牌（seg4 L6–L14）
//   extD         D 翻译插件 + 被伪装的页面（seg4 L15–L18）
//   socialD      D 两部手机 + Action 后端 + 注册表 + 模拟机（seg4 L19–L25 终点；seg5 起点）
//   supplyE      E 快递 + 小硬件钱包 + 预置卡 + 真伪证明 + 助记词板（seg5 L0–L4）
//   chipE        E 两块芯片板 + 探针波形 + 沙漏 + 种子罐 + Passphrase 锁 + 派生树（seg5 L5–L14）
//   screenE      E 大硬件屏幕 + 描述符 + 公章 + 支票（seg5 L15–L23 终点；seg6 起点）
//   deskF        F 签名台 + 用户 + 干净浏览器 + 硬件钱包 + 支票 + 三块角色牌 + 用户三件事（seg6 L0–L8、L12–L13）
import { segInit, codeCard, codeRowY, ck, kw, evt, gtag, at, Wp, f } from "../../../kit/segbase.mjs";
import * as O from "../../../kit/objects.mjs";
import * as X from "../../kit-ext/objects-ext.mjs";
import * as E1 from "../../../ep01/kit-ext/objects-ext.mjs";
import * as E3 from "../../../ep03/kit-ext/objects-ext.mjs";
import * as E4 from "../../../ep04/kit-ext/objects-ext.mjs";
import * as E7 from "../../../ep07/kit-ext/objects-ext.mjs";
import * as E8 from "../../../ep08/kit-ext/objects-ext.mjs";
import * as E9 from "../../../ep09/kit-ext/objects-ext.mjs";
import * as E14 from "../../../ep14/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";
// ends static on CAMS.guardC
// 段内专用镜头：Vyper 角 / 防御角各一版，把场景让到右边、左侧留给代码卡
const MYCAMS = {
  ...L.CAMS,
  vyperK: L.fit(L.R.vyper.slice(0, -1), [720, 270, 1840, 860]),
  guardK: L.fit([...L.R.guard, L.rect(L.C_SOLC, "typesetter"), ...L.R.poison], [720, 270, 1840, 860]),
};

const S = segInit(import.meta.url, { cams: MYCAMS, ext: [X, E1, E3, E4, E7, E8, E9, E14] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// ---------------------------------------------------------------- 包一层缩放（不支持 opts.scale 的物件），anchors 一并换算
const scP = (p, g, k) => !Array.isArray(p) ? p : (p.length === 2 && typeof p[0] === "number") ? [g[0] + (p[0] - g[0]) * k, g[1] + (p[1] - g[1]) * k] : p.map((q) => scP(q, g, k));
function wput(key, o, r, { dy = 0, hide = null } = {}) {
  const k = o.scale ?? 1, g = at(o);
  put(key, o, r, dy, { wrap: (svg) => { const s = `<g transform="translate(${g[0]},${g[1]}) scale(${k}) translate(${-g[0]},${-g[1]})">${svg}</g>`; return hide ? S.hid(hide, s) : s; } });
  for (const n in A[key]) A[key][n] = scP(A[key][n], g, k);
  return A[key];
}
const P = (q, extra = {}) => ({ ...q, ...extra });
// 区牌、门、两条路线（原生 SVG）
const zoneTag = (o, text) => { const [x, y] = at(o); return `<g><rect x="${x - 110}" y="${y - 24}" width="220" height="54" rx="10" fill="#1c1c1c"/><text x="${x}" y="${y + 13}" text-anchor="middle" font-size="27" font-weight="700" fill="#fff" font-family="Noto Sans SC, sans-serif">${text}</text></g>`; };
const door = (o, id) => {
  const q = (du, z) => Wp(o.u + du, o.v, z).map((n) => n.toFixed(1)).join(",");
  return `<g id="${id}"><polygon points="${q(-78, 0)} ${q(78, 0)} ${q(78, 206)} ${q(-78, 206)}" fill="#8a7a62" stroke="#1c1c1c" stroke-width="2.5"/>
    <polygon points="${q(-66, 0)} ${q(66, 0)} ${q(66, 192)} ${q(-66, 192)}" fill="#2e2a25"/>
    <g id="${id}-panel"><polygon points="${q(-66, 0)} ${q(66, 0)} ${q(66, 192)} ${q(-66, 192)}" fill="#c9a46a" stroke="#7a5c30" stroke-width="2"/>
    <polygon points="${q(-52, 110)} ${q(52, 110)} ${q(52, 176)} ${q(-52, 176)}" fill="none" stroke="#9c7a45" stroke-width="2"/>
    <circle cx="${Wp(o.u + 48, o.v, 96)[0]}" cy="${Wp(o.u + 48, o.v, 96)[1]}" r="6" fill="#d9b25a" stroke="#1c1c1c" stroke-width="1.5"/></g></g>`;
};
const routeSvg = (v, color, op) => { const [x0, y0] = Wp(2200, v, 0), [x1, y1] = Wp(11000, v, 0);
  return `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${color}" stroke-width="7" stroke-dasharray="22 16" stroke-linecap="round" opacity="${op}"/>`; };
add({ u: 2200, v: -3000 }, routeSvg(L.ROUTE.build, "#1c1c1c", 0.45) + routeSvg(L.ROUTE.sign, "#2aa3c9", 0.7), -1e5);

// ---------------------------------------------------------------- B 支票之路（开场静止画面 = seg2 末帧 linesB）
add(L.B_TAG, zoneTag(L.B_TAG, "支票之路"));
put("chqB", L.B_CHEQUE, E9.cheque(L.B_CHEQUE, { id: "chqB", title: "交易", scale: L.B_CHEQUE.scale }));
put("audB", L.B_AUDITOR, O.person(L.B_AUDITOR, { id: "audB", role: "signer", scale: L.B_AUDITOR.scale }));
put("magB", L.B_MAG, O.magnifier(L.B_MAG, { id: "magB" }));
put("tsB", L.B_TS, X.typesetter(L.B_TS, { id: "tsB", name: "排版机", ver: "编译器", scale: L.B_TS.scale }));
put("runB", L.B_RUNNER, O.person(L.B_RUNNER, { id: "runB", role: "engineer", scale: L.B_RUNNER.scale }));
wput("hwB", L.B_HW, O.hwWallet(L.B_HW, { id: "hwB", screenText: "核对金额" }));
put("atkB", L.B_ATK, O.person(L.B_ATK, { id: "atkB", role: "attacker", color: "#a09a90", scale: L.B_ATK.scale }));
put("srcB", L.B_SRC, O.doc(L.B_SRC, { id: "srcB", title: "源码", standing: true }));
put("tslB", L.B_TSLINE, X.typesetter(L.B_TSLINE, { id: "tslB", name: "编译器", scale: L.B_TSLINE.scale }));
wput("chainB", L.B_CHAIN, O.chain(L.B_CHAIN, { id: "chainB", n: 3 }));
wput("brwB", L.B_BRW, O.browserWin(L.B_BRW, { id: "brwB", title: "网页" }));
wput("phB", L.B_PHONE, O.phone(L.B_PHONE, { id: "phB" }));
wput("rpcB", L.B_RPC, O.rpc(L.B_RPC, { id: "rpcB" }));
wput("hwlB", L.B_HWLINE, O.hwWallet(L.B_HWLINE, { id: "hwlB", screenText: "0x…" }));
put("runChq", L.B_RUN[2], E9.cheque(L.B_RUN[2], { id: "runChq", title: "交易", scale: L.B_RUN[2].scale }));

// ---------------------------------------------------------------- C 编译车间
add(L.C_TAG, zoneTag(L.C_TAG, "编译车间"));
// Vyper 角
put("vyper", L.C_VYPER, X.typesetter(L.C_VYPER, { id: "vyper", name: "Vyper", ver: "0.2.15–0.3.0" }));
wput("slots", L.C_SLOTS, E3.slotCabinet(L.C_SLOTS, { id: "slots", n: 4, title: "存储槽位" }));
L.C_DOORS.forEach((q, i) => add(q, door(q, "door" + i)));
wput("lk0", L.C_LOCKS[0], O.padlock(L.C_LOCKS[0], { id: "lk0" }));
wput("lk1", L.C_LOCKS[1], O.padlock(L.C_LOCKS[1], { id: "lk1" }), { hide: "lk1w" });
put("pool", L.C_POOL, E8.ammPool(L.C_POOL, { id: "pool", scale: L.C_POOL.scale }));
const DOOR1 = Wp(L.C_DOORS[1].u - 10, L.C_DOORS[1].v + 10, 90);
put("cb", L.C_CALLBACK, E4.callbackArm(L.C_CALLBACK, { id: "cb", scale: L.C_CALLBACK.scale, target: DOOR1, s: 0, coin: true }));
["检查", "改状态", "交互"].forEach((tt, i) => put("cei" + i, L.C_CEI[i], O.doc(L.C_CEI[i], { id: "cei" + i, title: tt, standing: true })));
{ // 池子出料口飞出的币 + 未更新红框
  const [x, y] = A.pool.outR ?? A.pool.center;
  add(L.C_POOL, S.hid("coinfly", `<circle cx="${x}" cy="${y}" r="11" fill="#e8b84a" stroke="#a8781e" stroke-width="2"/>`), 600);
  const [x0, y0, x1, y1] = L.rect(L.C_POOL, "ammPool");
  add(L.C_POOL, S.hid("poolbad", `<rect x="${x0 - 14}" y="${y0 - 14}" width="${x1 - x0 + 28}" height="${y1 - y0 + 28}" rx="10" fill="none" stroke="#e0453a" stroke-width="4" stroke-dasharray="14 10"/>`), 650);
}
// Solidity 角（两段字节码段内挪到天平左侧，避开 Bug 列表）
const cz = (X, Y) => ({ u: Math.round(L.U_C + 0.8192 * X - 1.1472 * Y), v: Math.round(0.5736 * X + 1.6383 * Y) });
const BYTES = [cz(220, -120), cz(220, -50)];
put("solc", L.C_SOLC, X.typesetter(L.C_SOLC, { id: "solc", name: "solc", ver: "0.8.x", lever: "via IR", scale: L.C_SOLC.scale }));
put("bb0", BYTES[0], E3.byteBlock(BYTES[0], { id: "bb0", bytes: 12, text: "旧流水线" }), 0, { wrap: (s) => S.hid("bb0w", s) });
put("bb1", BYTES[1], E3.byteBlock(BYTES[1], { id: "bb1", bytes: 12, over: 3, text: "via IR" }), 0, { wrap: (s) => S.hid("bb1w", s) });
wput("bal", L.C_BAL, E1.balance(L.C_BAL, { id: "bal", tilt: 0 }));
wput("clk", L.C_CLOCK, O.clock(L.C_CLOCK, { id: "clk" }));
// 投毒角
["Hardhat 插件", "Foundry 依赖", "测试脚本"].forEach((_, i) => put("pc" + i, L.C_PARCELS[i], E7.parcel(L.C_PARCELS[i], { id: "pc" + i, scale: L.C_PARCELS[i].scale })));
wput("ci", L.C_LAPTOP, O.laptop(L.C_LAPTOP, { id: "ci" }));
put("local", L.C_LOCAL, O.doc(L.C_LOCAL, { id: "local", title: "本机文件" }));
wput("pk", L.C_KEY, O.key(L.C_KEY, { id: "pk" }), { hide: "pkw" });
{ const [x0, y0] = A.local.center, [x1, y1] = A.pk.center;
  add(L.C_KEY, S.hid("pkline", `<path d="M${x0} ${y0} Q ${(x0 + x1) / 2 + 40} ${Math.min(y0, y1) - 60} ${x1} ${y1}" fill="none" stroke="#e0453a" stroke-width="4" stroke-dasharray="12 9"/>`), -5); }
// 防御角
put("bugs", L.C_BUGS, O.doc(L.C_BUGS, { id: "bugs", title: "已知 Bug 列表", standing: true }));
wput("vlock", L.C_VLOCK, O.padlock(L.C_VLOCK, { id: "vlock" }), { hide: "vlockw" });
put("grader", L.C_GRADER, E14.gradingMachine(L.C_GRADER, { id: "grader", title: "Sourcify / Etherscan", scale: L.C_GRADER.scale }));

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
lb("lb-vyper", up(A.vyper.top, 6), "Vyper · 编译器", "lab-ink");
lb("lb-slot", up(A.slots.top, 6), "存储槽位", "lab-cs lab-sm");
lb("lb-d0", up(Wp(L.C_DOORS[0].u, L.C_DOORS[0].v, 206), 6), "移除流动性", "lab-ink lab-sm");
lb("lb-d1", up(Wp(L.C_DOORS[1].u, L.C_DOORS[1].v, 206), 6), "添加流动性", "lab-ink lab-sm");
lb("lb-busy", A.slots.drawers[1], "占用", "lab-rs lab-sm", "r");
lb("lb-lk1", up(A.lk1.top, 4), "锁上", "lab-gs lab-sm");
lb("lb-ver-bad", A.vyper.ver, "0.2.15–0.3.0", "lab-rs lab-sm", "r");
lb("lb-ver-ok", A.vyper.ver, "≥0.3.1", "lab-gs lab-sm", "r");
lb("lb-pool", up(A.pool.top, 6), "池子", "lab-cs lab-sm");
lb("lb-st-old", up(A.pool.top, 6), "状态 · 还是旧值", "lab-sm lab-grey");
lb("lb-st-new", up(A.pool.top, 6), "状态 · 已更新", "lab-gs lab-sm");
lb("lb-bad", up(A.pool.ground, -40), "未更新就被读取", "lab-rs lab-sm", "t");
lb("lb-cb", A.cb.ground, "外部回调", "lab-rs lab-sm", "t");
["检查", "改状态", "交互"].forEach((tt, i) => lb("lb-cei" + i, A["cei" + i].ground, `${i + 1} ${tt}`, "lab-gs lab-sm", "t"));
lb("lb-ceiT", A.cei0.center, "CEI", "lab-ink", "r");
lb("lb-cei-int", up(A.pool.top, 62), `损失可避免 / 大幅降低${gtag("解读")}`, "lab-g lab-sm");
lb("lb-solc", up(A.solc.top, 6), "solc · Solidity 编译器", "lab-ink");
lb("lb-ir", A.solc.lever, "栈太深 ✓ · Gas ↓", "lab-gs lab-sm", "l");
lb("lb-bb0", A.bb0.left, "旧流水线", "lab-cs lab-sm", "r");
lb("lb-bb1", A.bb1.left, "via IR", "lab-cs lab-sm", "r");
lb("lb-bal-bad", up(A.bal.top, 6), "优化结果不一致", "lab-rs lab-sm");
lb("lb-bal-ok", up(A.bal.top, 6), "核对最终字节码 ✓", "lab-gs lab-sm");
lb("lb-clk", up(A.clk.top, 6), "发布不到 1 个月", "lab-r lab-sm");
lb("lb-main", A.clk.ground, "<s>直接上主网</s>", "lab-rs lab-sm", "t");
lb("lb-inv", A.bb1.right, "不变量测试 · 全部重跑 ✓", "lab-gs lab-sm", "l");
lb("lb-pc0", up(A.pc0.top, 4), "Hardhat 插件", "lab-rs lab-sm");
lb("lb-pc1", up(A.pc1.top, 96), "Foundry 依赖", "lab-rs lab-sm");
lb("lb-pc2", A.pc2.ground, "测试脚本", "lab-rs lab-sm", "t");
lb("lb-ci", up(A.ci.top, 6), "CI · FFI", "lab-rs lab-sm");
lb("lb-local", A.local.ground, "本机文件", "lab-ink lab-sm", "t");
lb("lb-pk", up(A.pk.top, 6), "部署私钥", "lab-rs lab-sm");
lb("lb-art", A.ci.ground, "编译产物 · 被篡改", "lab-rs lab-sm", "t");
lb("lb-hash", up(A.pc1.top, 50), "哈希锁定 ✓", "lab-gs lab-sm");
lb("lb-bugs", up(A.bugs.top, 6), "已知 Bug 列表", "lab-ink lab-sm");
lb("lb-vlock", A.vlock.ground, "版本锁定", "lab-gs lab-sm", "t");
lb("lb-grader", up(A.grader.top, 6), "字节码验证", "lab-cs lab-sm");
lb("lb-repro", A.grader.ground, "可复现 ✓", "lab-gs lab-sm", "t");

// ---------------------------------------------------------------- 屏幕层卡片 + 连线（卡片在左，镜头用段内 vyperK / guardK 把场景让到右边）
const CA = { x: 60, y: 300, w: 620 }, CB = { x: 62, y: 302, w: 620 }, CC = { x: 64, y: 304, w: 620 };
const cardA = codeCard("cA", { ...CA, head: "同名重入锁", tag: "示意", mono: true, rows: [
  "@nonreentrant('lock')", "def remove_liquidity(): ...", "@nonreentrant('lock')", "def add_liquidity(): ..."] });
const cardB = codeCard("cB", { ...CB, head: "CEI 顺序", tag: "示意", mono: true, rows: [
  "self.balances[u] = 0  # 先改状态", "raw_call(u, b\"\", value=amt)  # 再外部调用"] });
const cardC = codeCard("cC", { ...CC, head: "构建配置", tag: "示意", mono: true, rows: [
  "solc_version = \"0.8.x\"  # 锁定", "ffi = false  # CI 里禁用"] });
const GRN = "#1f9d55", REDC = "#e0453a", eA = (i) => [CA.x + CA.w + 4, codeRowY(CA.y, i)];
S.curve("gA0", eA(0), S.scr("vyperK", A.slots.drawers[1]), { color: GRN });
S.curve("gA2", eA(2), S.scr("vyperK", A.slots.drawers[1]), { color: GRN });
S.curve("rA0", eA(0), S.scr("vyperK", A.slots.drawers[1]), { color: REDC });
S.curve("rA2", eA(2), S.scr("vyperK", A.slots.drawers[2]), { color: REDC });
S.curve("cvB0", [CB.x + CB.w + 4, codeRowY(CB.y, 0)], S.scr("vyperK", A.cei1.top), { color: REDC });
S.curve("cvB1", [CB.x + CB.w + 4, codeRowY(CB.y, 1)], S.scr("vyperK", A.cb.mount), { color: REDC });
S.curve("cvC0", [CC.x + CC.w + 4, codeRowY(CC.y, 0)], S.scr("guardK", A.vlock.center), { color: REDC });
S.curve("cvC1", [CC.x + CC.w + 4, codeRowY(CC.y, 1)], S.scr("guardK", A.ci.center), { color: REDC });
const html = cardA + cardB + cardC;
const css = `.lab-grey { background: #8a857c; border-color: #8a857c; color: #ffffff; }`;

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const [coX, coY] = A.pool.outR ?? A.pool.center, [paX, paY] = A.cb.pan;
const TM = { coinDx: paX - coX, coinDy: paY - coY };
const D1 = JSON.stringify(DOOR1);
const t = (x) => f(x);

S.build({
  cam0: "linesB", sub: "源码再对也没用",
  grid: { u0: 2200, u1: 11000, v0: -1500, v1: 1400 }, box: [700, -4300, 9300, 4500],   // B + C 两区
  shown: [], css, html,
  terms: [
    { id: "t0", t: "存储槽位", d: "合约存放状态的固定位置", at: w("存储槽位", 1) },
    { id: "t1", t: "CEI", d: "先检查、再改状态、最后外部交互", at: w("CEI", 9) },
    { id: "t2", t: "via IR", d: "先转成中间表示再优化的编译方式", at: w("via IR", 12) },
    { id: "t3", t: "FFI", d: "让测试脚本调用本机命令的选项", at: w("FFI", 18) },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      tl.set("#cb-coin", { opacity: 0 }, 0);
      // ===== L0 先看排版机。
      cam(${t(LS[0])}, "vyperK", 1.5); pop("#lb-vyper", ${t(LS[0] + 0.9)}); bump("#vyper", ${t(LS[0] + 1.2)}, 1.05);
      // ===== L1 重入锁的原理，是所有带同名锁的函数，共用一个存储槽位。
      pop("#cA", ${t(LS[1] + 0.3)}); pop("#lb-slot", ${t(LS[1] + 0.6)}); pop("#lb-d0", ${t(LS[1] + 0.9)}); pop("#lb-d1", ${t(LS[1] + 1.1)});
      draw("gA0", ${t(LS[1] + 2.8)}); draw("gA2", ${t(LS[1] + 3.2)}); X3.mark(tl, "slots", 1, ${t(LS[1] + 3.8)}, "green");
      // ===== L2 进了一个函数，槽位就标成占用，其他函数都进不来。
      X3.mark(tl, "slots", 1, ${t(LS[2] + 0.3)}, "red"); pop("#lb-busy", ${t(LS[2] + 0.5)});
      fadeIn("#lk1w", ${t(LS[2] + 2.2)}, 0.3); pop("#lb-lk1", ${t(LS[2] + 2.4)}); bump("#lk1", ${t(LS[2] + 2.6)}, 1.1);
      // ===== L3 受影响的 Vyper 版本，却给每个函数各分了一个槽位。
      X32.ver(tl, "vyper", ${t(LS[3] + 0.4)}, null, "red"); pop("#lb-ver-bad", ${t(LS[3] + 0.4)});
      out("#gA0, #gA2, #lb-busy, #lb-lk1, #lk1w", ${t(LS[3] + 1.8)}); X3.mark(tl, "slots", 1, ${t(LS[3] + 1.8)}, "off");
      draw("rA0", ${t(LS[3] + 2.2)}); draw("rA2", ${t(LS[3] + 2.6)});
      X3.mark(tl, "slots", 1, ${t(LS[3] + 2.8)}, "red"); X3.mark(tl, "slots", 2, ${t(LS[3] + 3.0)}, "red");
      // ===== L4 移除流动性时，合约先向外转账。
      out("#cA, #rA0, #rA2", ${t(LS[4] - 0.2)}); X3.mark(tl, "slots", 1, ${t(LS[4])}, "off"); X3.mark(tl, "slots", 2, ${t(LS[4])}, "off");
      pop("#lb-pool", ${t(LS[4] + 0.2)}); X8.poolSwap(tl, "pool", ${t(LS[4] + 0.4)}, "L"); pop("#lb-cb", ${t(LS[4] + 1.2)});
      fadeIn("#coinfly", ${t(LS[4] + 1.4)}, 0.15); tl.to("#coinfly", { x: ${f(TM.coinDx)}, y: ${f(TM.coinDy)}, duration: 0.8, ease: "power1.inOut" }, ${t(LS[4] + 1.5)});
      out("#coinfly", ${t(LS[4] + 2.3)}, 0.1); fadeIn("#cb-coin", ${t(LS[4] + 2.3)}, 0.1);
      // ===== L5 外部回调的时候，可以再次进入添加流动性或兑换。
      bump("#lk0", ${t(LS[5] + 0.3)}, 1.12); X4.callArm(tl, "cb", ${t(LS[5] + 0.6)}, 1, 1.0, { target: ${D1} });
      out("#door1-panel", ${t(LS[5] + 1.7)}, 0.4);
      // ===== L6 这时池子的状态还没更新，就被再次读取。
      out("#lb-pool", ${t(LS[6])}); pop("#lb-st-old", ${t(LS[6] + 0.2)}); fadeIn("#poolbad", ${t(LS[6] + 1.2)}, 0.3); pop("#lb-bad", ${t(LS[6] + 1.4)});
      // ===== L7 修复有两层，一是升级到修复后的编译器版本。
      out("#lb-st-old, #poolbad, #lb-bad", ${t(LS[7] - 0.2)}); X4.callArm(tl, "cb", ${t(LS[7])}, 0, 0.6); fadeIn("#door1-panel", ${t(LS[7] + 0.3)}, 0.3);
      out("#lb-ver-bad", ${t(LS[7] + 1.8)}); X32.ver(tl, "vyper", ${t(LS[7] + 2.0)}, "≥0.3.1", "green"); pop("#lb-ver-ok", ${t(LS[7] + 2.0)});
      fadeIn("#cA", ${t(LS[7] + 2.6)}, 0.3); fadeIn("#gA0, #gA2", ${t(LS[7] + 3.0)}, 0.3); X3.mark(tl, "slots", 1, ${t(LS[7] + 3.0)}, "green");
      // ===== L8 二是先改状态，再做外部调用。
      out("#cA, #gA0, #gA2", ${t(LS[8] - 0.2)}); X3.mark(tl, "slots", 1, ${t(LS[8])}, "off");
      pop("#cB", ${t(LS[8] + 0.2)}); draw("cvB0", ${t(LS[8] + 0.9)}); hot("#cB-r0", ${t(LS[8] + 0.9)}, "#e3f4ea"); draw("cvB1", ${t(LS[8] + 2.0)});
      // ===== L9 这叫 CEI 模式，先检查，再改状态，最后才和外部交互。
      pop("#lb-ceiT", ${t(LS[9] + 0.3)}); pop("#lb-cei0", ${t(LS[9] + 1.8)}); bump("#cei0", ${t(LS[9] + 1.8)}, 1.08);
      pop("#lb-cei1", ${t(LS[9] + 2.9)}); bump("#cei1", ${t(LS[9] + 2.9)}, 1.08); pop("#lb-cei2", ${t(LS[9] + 4.1)}); bump("#cei2", ${t(LS[9] + 4.1)}, 1.08);
      // ===== L10 严格遵守 CEI 的池子，就算编译器有缺陷，也能避免或大幅降低损失。
      out("#cB, #cvB0, #cvB1", ${t(LS[10] - 0.2)}); pop("#lb-st-new", ${t(LS[10] + 0.4)});
      X4.armPress(tl, "cb", ${t(LS[10] + 1.4)}, { target: ${D1}, reach: 0.86 }); pop("#lb-cei-int", ${t(LS[10] + 3.0)});
      // ===== L11 Solidity 也有类似的风险。
      out("#lb-vyper, #lb-slot, #lb-d0, #lb-d1, #lb-ver-ok, #lb-st-new, #lb-cb, #lb-cei0, #lb-cei1, #lb-cei2, #lb-ceiT, #lb-cei-int", ${t(LS[11] - 0.2)});
      cam(${t(LS[11])}, "solcC", 1.4); pop("#lb-solc", ${t(LS[11] + 1.3)});
      // ===== L12 打开 via IR 这条编译流水线，能解决栈太深，还能省 Gas。
      X32.lever(tl, "solc", ${t(LS[12] + 0.9)}, true); pop("#lb-ir", ${t(LS[12] + 2.4)});
      // ===== L13 但它出现过和旧流水线不一致的优化器缺陷。
      fadeIn("#bb0w", ${t(LS[13] + 0.1)}, 0.3); pop("#lb-bb0", ${t(LS[13] + 0.3)}); fadeIn("#bb1w", ${t(LS[13] + 0.5)}, 0.3); pop("#lb-bb1", ${t(LS[13] + 0.7)});
      X1.tilt(tl, "bal", ${t(LS[13] + 1.6)}, -14); pop("#lb-bal-bad", ${t(LS[13] + 2.0)}); flash("#bb1-over", ${t(LS[13] + 2.2)}, 3); bump("#lb-bal-bad", ${t(LS[13] + 3.4)}, 1.08);
      // ===== L14 所以，刚发布不到 1 个月的编译器版本，别直接上主网。
      pop("#lb-clk", ${t(LS[14] + 0.6)}); bump("#lb-clk", ${t(LS[14] + 1.6)}, 1.08); KIT.clock(tl, "clk", ${t(LS[14] + 1.0)}, 1.2, 600); pop("#lb-main", ${t(LS[14] + 2.4)}); bump("#lb-main", ${t(LS[14] + 3.6)}, 1.08);
      // ===== L15 切换流水线以后，全部不变量测试要重跑，再核对最终字节码。
      out("#lb-bal-bad, #lb-main", ${t(LS[15] - 0.2)}); pop("#lb-inv", ${t(LS[15] + 1.4)});
      X1.tilt(tl, "bal", ${t(LS[15] + 3.0)}, 0); pop("#lb-bal-ok", ${t(LS[15] + 3.3)});
      // ===== L16 构建工具本身，也会被投毒。
      out("#lb-solc, #lb-ir, #lb-bb0, #lb-bb1, #lb-bal-ok, #lb-clk, #lb-inv", ${t(LS[16] - 0.2)}); cam(${t(LS[16])}, "poisonC", 1.4);
      // ===== L17 伪造的 Hardhat 插件，恶意的 Foundry 依赖库。
      X7.parcelLabel(tl, "pc0", ${t(LS[17] + 0.4)}, "red"); pop("#lb-pc0", ${t(LS[17] + 0.4)});
      X7.parcelLabel(tl, "pc1", ${t(LS[17] + 2.0)}, "red"); pop("#lb-pc1", ${t(LS[17] + 2.0)});
      // ===== L18 或者在 CI 里，诱导执行带 FFI 选项的测试脚本。
      pop("#lb-ci", ${t(LS[18] + 0.8)}); X7.parcelLabel(tl, "pc2", ${t(LS[18] + 3.2)}, "red"); pop("#lb-pc2", ${t(LS[18] + 3.2)});
      // ===== L19 都能偷走开发者本机文件里的部署私钥，或者篡改编译产物。
      pop("#lb-local", ${t(LS[19] + 0.4)}); fadeIn("#pkline", ${t(LS[19] + 1.4)}, 0.4); fadeIn("#pkw", ${t(LS[19] + 1.8)}, 0.3); pop("#lb-pk", ${t(LS[19] + 2.0)});
      pop("#lb-art", ${t(LS[19] + 4.0)});
      // ===== L20 防御是三件事。
      out("#lb-pc0, #lb-pc1, #lb-pc2, #lb-ci, #lb-local, #lb-pk, #lb-art, #pkline", ${t(LS[20] - 0.2)}); cam(${t(LS[20])}, "guardK", 1.3);
      // ===== L21 锁定验证过的编译器版本，对照官方的已知 Bug 列表。
      pop("#cC", ${t(LS[21] + 0.2)}); pop("#lb-bugs", ${t(LS[21] + 0.6)}); bump("#bugs", ${t(LS[21] + 3.0)}, 1.08);
      fadeIn("#vlockw", ${t(LS[21] + 1.0)}, 0.3); pop("#lb-vlock", ${t(LS[21] + 1.2)}); draw("cvC0", ${t(LS[21] + 1.3)}); hot("#cC-r0", ${t(LS[21] + 1.3)}, "#e3f4ea");
      // ===== L22 CI 里禁用不必要的 FFI，锁死依赖的哈希。
      draw("cvC1", ${t(LS[22] + 0.3)}); hot("#cC-r1", ${t(LS[22] + 0.3)}, "#e3f4ea");
      [0, 1, 2].forEach((i) => X7.parcelLabel(tl, "pc" + i, ${t(LS[22] + 2.6)} + i * 0.15, "normal")); pop("#lb-hash", ${t(LS[22] + 2.8)});
      // ===== L23 发布后在 Sourcify 或 Etherscan 做字节码验证，让别人能复现同样的结果。
      out("#cC, #cvC0, #cvC1, #lb-hash", ${t(LS[23] - 0.2)}); cam(${t(LS[23])}, "guardC", 1.3); pop("#lb-grader", ${t(LS[23] + 1.0)});
      X14.card(tl, "grader", ${t(LS[23] + 1.6)}, true); X14.grade(tl, "grader", ${t(LS[23] + 2.4)}, "green", "通过"); pop("#lb-repro", ${t(LS[23] + 3.4)});
`,
});
