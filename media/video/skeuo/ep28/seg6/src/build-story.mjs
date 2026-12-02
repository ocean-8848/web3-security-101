// ep28/seg6「⑥ 回到签名那刻」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.screenE（BRIEF）。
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
import * as E9 from "../../../ep09/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";
// ends static on CAMS.wide (+ end card)

// 段内镜头：rolesF 推近三块角色牌（上方留出小签空间），userF 推近签名台 + 用户 + 浏览器 + 硬件钱包
const CAMS = { ...L.CAMS,
  rolesF: L.fit(L.R.roles, [260, 470, 1660, 860], 1.4),
  userF: L.fit(L.R.desk, [260, 360, 1660, 860], 1.4) };
const S = segInit(import.meta.url, { cams: CAMS, ext: [E1, E9, X] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// 不支持 scale 的物件：绕地面点包一层并换算 anchors（SEGBASE 常见坑 1）
const putK = (key, o, r, k = o.scale ?? 1, dy = 0, opts = {}) => {
  const [gx, gy] = at(o);
  const sc = (p) => (Array.isArray(p) && typeof p[0] === "number" ? [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k] : p);
  put(key, o, r, dy, { ...opts, wrap: (svg) => `<g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g>` });
  for (const n of Object.keys(A[key])) A[key][n] = sc(A[key][n]);
};
const nos = (o) => { const { scale, ...q } = o; return q; };   // 去掉 layout 的 scale 字段，交给 putK
const W = (u, v, z = 0) => Wp(u, v, z);

// ---------------------------------------------------------------- 地面路线（全景用，原生 SVG，最先画）
const R = L.ROUTE, UF = L.F_DESK.u - 380;
const routePts = (v) => [W(R.u0, v), W(UF, v), at(L.F_DESK)];
const poly = (pts) => pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
const plen = (pts) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const PB = routePts(R.build), PS = routePts(R.sign), LB = Math.ceil(plen(PB)), LSG = Math.ceil(plen(PS));
add({ u: -9999, v: -9999 },
  `<polyline points="${poly(PB)}" fill="none" stroke="#1c1c1c" stroke-opacity="0.45" stroke-width="22" stroke-dasharray="90 70" stroke-linecap="round"/>` +
  `<polyline points="${poly(PS)}" fill="none" stroke="#2aa3c9" stroke-opacity="0.6" stroke-width="22" stroke-dasharray="90 70" stroke-linecap="round"/>` +
  `<polyline id="rt-hb" points="${poly(PB)}" fill="none" stroke="#1f9d55" stroke-width="48" stroke-linecap="round" stroke-dasharray="${LB} ${LB}" stroke-dashoffset="${LB}"/>` +
  `<polyline id="rt-hs" points="${poly(PS)}" fill="none" stroke="#1f9d55" stroke-width="48" stroke-linecap="round" stroke-dasharray="${LSG} ${LSG}" stroke-dashoffset="${LSG}"/>`);

// ---------------------------------------------------------------- 全景用的关键物件（A 源码、C 排版机、D 连接层、E 硬件屏幕）
put("srcA", L.A_SRC, O.doc(L.A_SRC, { id: "srcA", standing: true, title: "源码", lines: ["nonreentrant('lock')"] }));
putK("sealA", nos(L.A_SEAL), O.seal(nos(L.A_SEAL), { id: "sealA", text: "审计通过" }), 0.5);
put("vyperC", L.C_VYPER, X.typesetter(L.C_VYPER, { id: "vyperC", name: "Vyper", ver: "0.2.15–0.3.0", state: "broken" }));
putK("relayD", nos(L.D_RELAY), O.rpc(nos(L.D_RELAY), { id: "relayD" }), 0.6);
putK("brwD", nos(L.D_BRW_EXT), O.browserWin(nos(L.D_BRW_EXT), { id: "brwD", title: "网页" }), 0.55);
const DX = { u: L.D_BRW_EXT.u, v: L.D_BRW_EXT.v, z: 314, scale: 0.55 };
put("extD", DX, X.extPiece(DX, { id: "extD", label: "翻译", state: "attacker", z: 314, scale: 0.55 }), 2);

// ---------------------------------------------------------------- E 屏幕角（上段段尾 = 本段段首）
put("hwE", L.E_HW, O.hwWallet(L.E_HW, { id: "hwE", screenText: "授权 500 USDC" }));
put("descE", L.E_DESC, O.doc(L.E_DESC, { id: "descE", standing: true, title: "ERC-7730 描述符" }));
putK("sealE", nos(L.E_SEAL), O.seal(nos(L.E_SEAL), { id: "sealE", text: "签名 · 注册表" }), 0.5);
put("chqE", L.E_CHEQUE, E9.cheque(L.E_CHEQUE, { id: "chqE", title: "交易", state: "filled", scale: 0.6 }));

// ---------------------------------------------------------------- F 签名台
putK("deskF", nos(L.F_DESK), O.desk(nos(L.F_DESK), { id: "deskF" }), 0.7);
put("user", L.F_USER, O.person(L.F_USER, { id: "user", scale: 0.5 }));
putK("brwF", nos(L.F_BRW), O.browserWin(nos(L.F_BRW), { id: "brwF", title: "干净配置" }), 0.5);
const EXTS = ["翻译", "截图", "比价", "广告"];
EXTS.forEach((lab, i) => {
  const q = { u: Math.round(L.F_BRW.u + (-150 + i * 100) * 0.5), v: L.F_BRW.v, z: 314, scale: 0.5 };
  put("xf" + i, q, X.extPiece(q, { id: "xf" + i, label: lab, z: 314, scale: 0.5 }), 2);   // 画在 browserWin 之后
});
putK("hwF", nos(L.F_HW), O.hwWallet(nos(L.F_HW), { id: "hwF", screenText: "授权 500 USDC" }), 0.6);
put("chqF", L.F_CHEQUE, E9.cheque(L.F_CHEQUE, { id: "chqF", title: "交易", scale: 0.6 }));
const ROLE = ["做 dApp 的", "写合约的", "做钱包的"];
L.F_ROLES.forEach((q, i) => put("role" + i, q, E1.signBoard(q, { id: "role" + i, style: "plate", text: ROLE[i] }), 0, { grow: true }));
put("user3", L.F_USER3, O.doc(L.F_USER3, { id: "user3", standing: true, title: "用户三件事", lines: ["浏览器", "硬件钱包", "盲签"] }), 0, { grow: true });
put("signF", L.F_SIGN, E1.signBoard(L.F_SIGN, { id: "signF", style: "plate", text: "签名台" }));

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
// 角色牌上方的小签：从牌子顶往上排（按 rolesF 的倍率换算间距）
const KR = CAMS.rolesF.scale, KU = CAMS.userF.scale;
const below = (i, k) => { const p = A["role" + i].top; return [p[0], p[1] - (14 + (2 - k) * 50) / KR]; };
lb("r0a", below(0, 0), "EIP-6963", "lab-cs lab-sm", "b");
lb("r0b", below(0, 1), "WalletConnect Verify", "lab-cs lab-sm", "b");
lb("r0c", below(0, 2), "ERC-7730 描述符", "lab-cs lab-sm", "b");
lb("r1a", below(1, 0), "锁定编译器版本", "lab-cs lab-sm", "b");
lb("r1b", below(1, 1), "对照已知 Bug 列表", "lab-cs lab-sm", "b");
lb("r1c", below(1, 2), "换流水线 → 全部重测", "lab-cs lab-sm", "b");
lb("r2a", below(2, 1), "域名信誉", "lab-cs lab-sm", "b");
lb("r2b", below(2, 2), "交易模拟", "lab-cs lab-sm", "b");
lb("lb-ext", up(A.brwF.top, 40), "翻译 · 截图 · 比价 · 广告", "lab-r lab-sm");
lb("lb-clean", up(A.brwF.top, 40), "干净配置 · 不装插件", "lab-gs lab-sm");
const hwP = at(nos(L.F_HW));
lb("hw0", [hwP[0] + 200 / KU, hwP[1] - 20 / KU], "✓ 官方渠道", "lab-gs lab-sm", "l");
lb("hw1", [hwP[0] + 200 / KU, hwP[1] + 30 / KU], "✓ 固件真伪", "lab-gs lab-sm", "l");
lb("hw2", [hwP[0] + 200 / KU, hwP[1] + 80 / KU], "✓ Passphrase", "lab-gs lab-sm", "l");
lb("bs-on", up(A.deskF.top, 20), "全局盲签 · 开", "lab-rs lab-sm");
lb("bs-off", up(A.deskF.top, 20), "全局盲签 · 关", "lab-gs lab-sm");
lb("bs-big", up(A.deskF.top, 20 + 52 / KU), "大额 → 回官网核对", "lab-cs lab-sm");
// L12–L13 前提
lb("pre0", up(A.deskF.top, 20), "✓ 版本无已知缺陷", "lab-gs lab-sm");
lb("pre1", up(A.deskF.top, 20 + 52 / KU), `✓ 可读意图${gtag("解读")}`, "lab-gs lab-sm");
lb("lb-read", up(A.chqF.top, 10), "读懂每一格", "lab-g lab-sm");
// 全景：区名、绿勾、三处红圈
const ZN = [[L.A_SRC, "资金池现场"], [L.B_CHEQUE, "支票之路"], [L.C_VYPER, "编译车间"], [L.D_RELAY, "连接街"], [L.E_HW, "验钞实验室"], [L.F_DESK, "签名台"]];
ZN.forEach(([o, t], i) => lb("zn" + i, [at(o)[0], at(o)[1] + 900], t, "lab-g lab-sm", "t"));
lb("okA", up(A.srcA.top, 300), "✓ 审过的合约", "lab-gs", "l");
lb("okE", up(A.hwE.top, 2400), "✓ 正版硬件钱包", "lab-gs");
const RED = [[A.vyperC.center, "编译器"], [A.relayD.center, "连接层"], [A.hwE.screen ?? A.hwE.center, "看不懂的屏幕 · 0x…"]];
const rings = RED.map(([p], i) => `<ellipse id="ring${i}" cx="${p[0]}" cy="${p[1]}" rx="900" ry="640" fill="none" stroke="#e0453a" stroke-width="56" stroke-dasharray="170 110" opacity="0"/>`).join("");
add({ u: 99999, v: 99999 }, rings);
RED.forEach(([p, t], i) => lb("rl" + i, [p[0], p[1] - 700], t, "lab-rs", "b"));
lb("lb-user", up(A.user.top, 700), "用户", "lab-ink");
lb("lb-between", [(at(L.A_SRC)[0] + at(L.E_HW)[0]) / 2, at(L.C_VYPER)[1] - 2600], "源码和屏幕之间", "lab-ink");

// ---------------------------------------------------------------- 屏幕层卡片
const html = kw("kw-q", "签名那一刻，为什么还会失守？", { x: 560, y: 150, size: 46 });
const css = "";

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {
  eip: w("EIP-6963", 1), wcv: w("WalletConnect", 1), d7730: w("ERC-7730", 2),
  lock: w("锁定", 3), bug: w("对照", 3), pipe: w("换流水线", 3),
  rep: w("域名信誉", 4), sim: w("交易模拟", 4),
  ext: [w("翻译", 6), w("截图", 6), w("比价", 6), w("广告", 6)],
  off: [w("官方直营", 7), w("固件真伪", 7), w("Passphrase", 7)],
  bs: w("关掉", 8), big: w("回到官网", 8),
  audit: w("审过的合约", 10), hw: w("正版硬件钱包", 10),
  red: [w("编译器", 11), w("连接层", 11), w("看不懂", 11)], btw: w("源码和屏幕之间", 11),
  pre0: w("编译器版本", 12), pre1: w("可读的意图", 12), read: w("真的读了", 13),
};
const t = (x) => f(x);
const ALL_F = "#lb-clean, #hw0, #hw1, #hw2, #bs-off, #bs-big";

S.build({
  cam0: "screenE", sub: "每一环都要能读懂",
  grid: { u0: -2200, u1: 27000, v0: -1800, v1: 1800 }, box: [-3400, -9400, 28400, 11400],   // A–F 全景
  shown: [], css, html,
  terms: [
    // { id: "x", t: "术语", d: "≤24 字定义", at: w("术语", 3) },
  ],
  end: { line: "安全不只在源码里，也在源码变成字节码、请求走到屏幕的每一环", next: "AI 与 Web3 安全", at: LS[14], nextAt: w("下一集", 14) },
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // ===== L0 今天就能做的事，按角色分。
      cam(${t(LS[0])}, "deskF", 1.6);
      [0, 1, 2].forEach((i) => grow("role" + i, ${t(LS[0] + 1.0)} + i * 0.3));
      // ===== L1 做 dApp 的，前端接入 EIP-6963，接上 WalletConnect Verify。
      cam(${t(LS[1] - 0.3)}, "rolesF", 1.2); bump("#role0", ${t(LS[1] + 0.9)}); pop("#r0a", ${t(TM.eip)}, 0.25); pop("#r0b", ${t(TM.wcv)}, 0.25);
      // ===== L2 再给核心合约提交 ERC-7730 描述符。
      pop("#r0c", ${t(TM.d7730)}, 0.25); flash("#r0a, #r0b, #r0c", ${t(TM.d7730 + 2.2)}, 2, 0.4);
      // ===== L3 写合约的，锁定编译器版本，对照已知 Bug 列表，换流水线就全部重测。
      bump("#role1", ${t(LS[3])}); pop("#r1a", ${t(TM.lock)}, 0.25); pop("#r1b", ${t(TM.bug)}, 0.25); pop("#r1c", ${t(TM.pipe)}, 0.25);
      // ===== L4 做钱包的，对 Blinks、Frames 和 WalletConnect 请求，做域名信誉检查和完整的交易模拟。
      bump("#role2", ${t(LS[4])}); pop("#r2a", ${t(TM.rep)}, 0.25); pop("#r2b", ${t(TM.sim)}, 0.25);
      // ===== L5 用户这边，三件事。
      out("#r0a, #r0b, #r0c, #r1a, #r1b, #r1c, #r2a, #r2b", ${t(LS[5] - 0.2)}, 0.2); cam(${t(LS[5])}, "userF", 1.3); grow("user3", ${t(LS[5] + 0.6)}); bump("#user", ${t(LS[5] + 0.8)});
      // ===== L6 给钱包单独建一个干净的浏览器配置，不装翻译、截图、比价和广告插件。
      bump("#brwF", ${t(LS[6] + 0.3)}); pop("#lb-ext", ${t(LS[6] + 1.5)}, 0.25);
      ${JSON.stringify([0, 1, 2, 3])}.forEach((i) => { const tt = ${JSON.stringify(TM.ext.map((x) => +f(x)))}[i];
        X32.extRed(tl, "xf" + i, tt, true);
        tl.to("#xf" + i + "-mv", { y: -60, opacity: 0, duration: 0.5, ease: "power2.in" }, tt + 0.25); });
      out("#lb-ext", ${t(TM.ext[3] + 0.8)}, 0.2); pop("#lb-clean", ${t(TM.ext[3] + 1.0)}, 0.25);
      // ===== L7 硬件钱包只在官方直营渠道买，先验固件真伪，再设一个独立的强 Passphrase。
      bump("#hwF", ${t(LS[7] + 0.2)});
      pop("#hw0", ${t(TM.off[0])}, 0.25); pop("#hw1", ${t(TM.off[1])}, 0.25); pop("#hw2", ${t(TM.off[2])}, 0.25);
      // ===== L8 尽量关掉全局盲签，社交卡片里的大额交互，回到官网核对。
      pop("#bs-on", ${t(LS[8] + 0.2)}, 0.25); out("#bs-on", ${t(TM.bs + 0.3)}, 0.15); pop("#bs-off", ${t(TM.bs + 0.35)}, 0.25);
      pop("#bs-big", ${t(TM.big)}, 0.25);
      // ===== L9 回到开头的问题。
      out("${ALL_F}", ${t(LS[9] - 0.2)}, 0.2);
      cam(${t(LS[9])}, "wide", 1.6);
      [0, 1, 2, 3, 4, 5].forEach((i) => pop("#zn" + i, ${t(LS[9] + 1.2)} + i * 0.06, 0.25));
      pop("#kw-q", ${t(LS[9] + 1.0)}, 0.3);
      // ===== L10 审过的合约，加上正版硬件钱包，为什么还会失守？
      pop("#okA", ${t(TM.audit)}, 0.3); pop("#okE", ${t(TM.hw)}, 0.3);
      // ===== L11 因为源码和屏幕之间，还隔着编译器、连接层，和一块看不懂内容的屏幕。
      out("#kw-q", ${t(LS[11] - 0.1)}, 0.2);
      pop("#lb-between", ${t(TM.btw)}, 0.3); pop("#lb-user", ${t(TM.btw + 0.4)}, 0.25);
      ${JSON.stringify([0, 1, 2])}.forEach((i) => { const tt = ${JSON.stringify(TM.red.map((x) => +f(x)))}[i];
        fadeIn("#ring" + i, tt, 0.3); pop("#rl" + i, tt + 0.1, 0.25); });
      // ===== L12 这个答案有个前提，编译器版本没有已知缺陷，屏幕显示的是可读的意图。
      out("#zn0, #zn1, #zn2, #zn3, #zn4, #zn5, #okA, #okE, #lb-between, #lb-user, #rl0, #rl1, #rl2, #ring0, #ring1, #ring2", ${t(LS[12] - 0.2)}, 0.2);
      cam(${t(LS[12])}, "userF", 1.4);
      pop("#pre0", ${t(TM.pre0)}, 0.25); pop("#pre1", ${t(TM.pre1)}, 0.25);
      // ===== L13 而你真的读了它。
      bump("#user", ${t(LS[13])}); pop("#lb-read", ${t(LS[13] + 0.2)}, 0.25);
      X9.fields(tl, "chqF", ${t(LS[13] + 0.2)}, ["filled", "filled", "filled", "filled", "filled"], 0.22);
      // ===== L14 安全不只在源码里，也在源码变成字节码、请求走到屏幕的每一环。下一集讲 AI 与 Web3 安全。
      out("#pre0, #pre1, #lb-read", ${t(LS[14] - 0.2)}, 0.2);
      cam(${t(LS[14])}, "wide", 1.6);
      tl.to("#rt-hb", { attr: { "stroke-dashoffset": 0 }, duration: 2.6, ease: "power1.inOut" }, ${t(LS[14] + 0.8)});
      tl.to("#rt-hs", { attr: { "stroke-dashoffset": 0 }, duration: 2.6, ease: "power1.inOut" }, ${t(LS[14] + 0.8)});
`,
});
