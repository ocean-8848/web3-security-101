// ep28/seg4「④ 递支票的人」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.guardC（BRIEF），L0 右移到 wcD；ends static on CAMS.socialD。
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
import * as E7 from "../../../ep07/kit-ext/objects-ext.mjs";
import * as E14 from "../../../ep14/kit-ext/objects-ext.mjs";
import * as E20 from "../../../ep22/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";

const S = segInit(import.meta.url, { cams: L.CAMS, ext: [X, E1, E3, E7, E14, E20] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// ---------------------------------------------------------------- 世界物件（put(key, 位置, 物件(位置, { id: key }))）
const FT = `font-family="Inter, 'Noto Sans SC', sans-serif" font-weight="800"`;
const P = (u, v, z = 0) => Wp(u, v, z).map(f);
/** 不支持 scale 的物件：绕地面点包一层并换算 anchors（hide: 外面再包一层透明 <g id=key-h>） */
const wput = (key, q, r, dy = 0, { hide = false, grow = false } = {}) => {
  const [gx, gy] = at(q), k = q.scale ?? 1;
  const wrap = (svg) => { const g = `<g transform="translate(${f(gx)},${f(gy)}) scale(${k}) translate(${f(-gx)},${f(-gy)})">${svg}</g>`; return hide ? S.hid(key + "-h", g) : g; };
  put(key, q, r, dy, { wrap, grow });
  for (const n in A[key]) { const p = A[key][n]; if (Array.isArray(p) && p.length === 2 && typeof p[0] === "number") A[key][n] = [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k]; }
};
const hput = (key, q, r, dy = 0) => put(key, q, r, dy, { wrap: (svg) => S.hid(key + "-h", svg) });

// 地面两条路线 + 区牌（原生 SVG）
const route = (v, col, dash) => `<path d="M${P(8000, v)}L${P(16200, v)}" stroke="${col}" stroke-width="5" stroke-dasharray="${dash}" fill="none" opacity="0.55"/>`;
add({ u: 8000, v: -1800 }, route(L.ROUTE.build, "#1c1c1c", "18 14") + route(L.ROUTE.sign, "#2aa3c9", "18 14"), -20000);
{ const [x, y] = at(L.D_TAG).map(f);
  add(L.D_TAG, `<g><rect x="${x - 110}" y="${y - 24}" width="220" height="54" rx="12" fill="#fffdf8" stroke="#1c1c1c" stroke-width="3"/><text x="${x}" y="${y + 13}" text-anchor="middle" ${FT} font-size="30" fill="#1c1c1c">连接街</text></g>`, -400); }

// C 编译车间（上段末镜 guardC 里看得到的物件）
put("solc", L.C_SOLC, X.typesetter(L.C_SOLC, { id: "solc", name: "solc", ver: "", lever: "via IR", leverOn: true, scale: L.C_SOLC.scale }));
put("bb0", L.C_BYTES[0], E3.byteBlock(L.C_BYTES[0], { id: "bb0", text: "旧流水线" }));
put("bb1", L.C_BYTES[1], E3.byteBlock(L.C_BYTES[1], { id: "bb1", text: "via IR" }));
wput("bal", L.C_BAL, E1.balance(L.C_BAL, { id: "bal" }));
wput("clk", L.C_CLOCK, O.clock(L.C_CLOCK, { id: "clk" }));
L.C_PARCELS.forEach((q, i) => put("pc" + i, q, E7.parcel(q, { id: "pc" + i, scale: q.scale })));
wput("ci", L.C_LAPTOP, O.laptop(L.C_LAPTOP, { id: "ci" }));
put("bugs", L.C_BUGS, O.doc(L.C_BUGS, { id: "bugs", title: "已知 Bug 列表", standing: true }));
wput("vlock", L.C_VLOCK, O.padlock(L.C_VLOCK, { id: "vlock" }));
put("grader", L.C_GRADER, E14.gradingMachine(L.C_GRADER, { id: "grader", title: "Sourcify / Etherscan", lamp: "green", scale: L.C_GRADER.scale }));

// D · WalletConnect 角
let qr = "";
for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
  const fin = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
  if (fin || ((r * 7 + c * 5 + r * c) % 3 === 0)) qr += `<rect x="${130 + c * 13}" y="${62 + r * 13}" width="12" height="12" fill="#1c1c1c"/>`;
}
const qrPage = `<rect x="110" y="50" width="160" height="160" rx="10" fill="#ffffff" stroke="#ddd6c9" stroke-width="2"/>${qr}
  <g id="qrred" opacity="0"><rect x="208" y="140" width="56" height="56" rx="6" fill="#e0453a" opacity="0.85"/></g>
  <text x="190" y="252" text-anchor="middle" ${FT} font-size="26" fill="#1c1c1c">扫码连接钱包</text>`;
wput("brwWC", L.D_BRW_WC, O.browserWin(L.D_BRW_WC, { id: "brwWC", title: "dapp · 连接钱包", page: qrPage }));
wput("phWC", L.D_PHONE_WC, O.phone(L.D_PHONE_WC, { id: "phWC" }));
wput("relay", L.D_RELAY, O.rpc(L.D_RELAY, { id: "relay" }));
put("verify", L.D_VERIFY, E20.dnsSignpost(L.D_VERIFY, { id: "verify", domain: "官网？", label: "Verify", scale: L.D_VERIFY.scale }));
// 会话线：中继 ↔ 手机（青蓝常亮）
add(L.D_PHONE_WC, S.hid("sess", `<path d="M${A.relay.center.map(f)}L${A.phWC.screen.map(f)}" stroke="#2aa3c9" stroke-width="5" stroke-dasharray="12 8" fill="none"/>
  <circle cx="${f(A.relay.center[0])}" cy="${f(A.relay.center[1])}" r="7" fill="#2aa3c9"/><circle cx="${f(A.phWC.screen[0])}" cy="${f(A.phWC.screen[1])}" r="7" fill="#2aa3c9"/>`), 400);
hput("lt2", L.D_RELAY, E1.letter(L.D_RELAY, { id: "lt2", state: "attacker" }), 450);
const sessMid = [(A.relay.center[0] + A.phWC.screen[0]) / 2, (A.relay.center[1] + A.phWC.screen[1]) / 2];

// D · 全局钱包入口角
wput("brwInj", L.D_BRW_INJ, O.browserWin(L.D_BRW_INJ, { id: "brwInj", title: "dapp",
  page2: `<rect x="90" y="50" width="282" height="230" rx="10" fill="#e0453a" fill-opacity="0.1" stroke="#e0453a" stroke-width="5" stroke-dasharray="14 9"/>` }));
{ const q = L.D_BRW_INJ, k = q.scale, z = 314 * k;
  const pts = [[-200, -16], [200, -16], [200, 16], [-200, 16]].map(([du, dv]) => P(q.u + du * k, q.v + dv * k, z));
  add(q, `<g id="slotInj"><path d="M${pts.join("L")}Z" fill="#1c1c1c" stroke="#2aa3c9" stroke-width="3"/></g>`, 1); }
const EXT0 = L.D_INJ_EXT[1];                                    // 插槽中心（三块都放这里，靠 ID-mv 平移到左 / 右）
const [dX, dY] = [at(L.D_INJ_EXT[2])[0] - at(EXT0)[0], at(L.D_INJ_EXT[2])[1] - at(EXT0)[1]];
[["extA", "钱包 A", "normal"], ["extB", "钱包 B", "normal"], ["extM", "恶意扩展", "attacker"]].forEach(([id, label, state], i) =>
  hput(id, EXT0, X.extPiece(EXT0, { id, label, state, z: EXT0.z, scale: EXT0.scale }), 2 + i));
L.D_6963.forEach((q, i) => put("pl" + i, q, E1.signBoard(q, { id: "pl" + i, style: "plate", text: "我是钱包 " + "ABC"[i] }), 0, { grow: true }));
add(L.D_6963[0], S.hid("ann", L.D_6963.map((q, i) => `<path d="M${A["pl" + i].top.map(f)}L${A.brwInj.center.map(f)}" stroke="#2aa3c9" stroke-width="4" stroke-dasharray="10 7" fill="none"/>`).join("")), -300);
hput("lt3", L.D_BRW_INJ, E1.letter(L.D_BRW_INJ, { id: "lt3" }), 600);
hput("lt3r", L.D_BRW_INJ, E1.letter(L.D_BRW_INJ, { id: "lt3r", state: "attacker" }), 601);

// D · 扩展角
const extPage = `<text x="24" y="84" ${FT} font-size="24" fill="#6d685e">合约地址</text>
  <rect x="24" y="96" width="330" height="44" rx="10" fill="#e9f6ee" stroke="#1f9d55" stroke-width="2"/><text x="40" y="126" font-family="monospace" font-weight="700" font-size="22" fill="#1f9d55">0x7a…c3 ✓ 官方</text>
  <rect x="24" y="160" width="330" height="56" rx="12" fill="#1f9d55"/><text x="189" y="197" text-anchor="middle" ${FT} font-size="26" fill="#ffffff">安全检查 ✓</text>`;
const extPage2 = `<rect x="14" y="88" width="352" height="136" rx="12" fill="none" stroke="#e0453a" stroke-width="5" stroke-dasharray="14 9"/>
  <rect x="24" y="234" width="330" height="48" rx="10" fill="#fde6e3" stroke="#e0453a" stroke-width="2"/><text x="189" y="266" text-anchor="middle" ${FT} font-size="22" fill="#e0453a">真实：未知合约 · 高风险</text>`;
wput("brwExt", L.D_BRW_EXT, O.browserWin(L.D_BRW_EXT, { id: "brwExt", title: "dapp", page: extPage, page2: extPage2 }));
hput("extTr", L.D_EXT_TR, X.extPiece(L.D_EXT_TR, { id: "extTr", label: "翻译插件", z: L.D_EXT_TR.z, scale: L.D_EXT_TR.scale }), 2);

// D · 社交角
const feed = (name, dot) => `<rect x="0" y="0" width="76" height="24" fill="#ece7dd"/><text x="38" y="17" text-anchor="middle" ${FT} font-size="11" fill="#1c1c1c">${name}</text>
  <rect x="6" y="32" width="64" height="94" rx="7" fill="#faf8f4" stroke="#ddd6c9" stroke-width="1.5"/><rect x="12" y="38" width="52" height="34" rx="4" fill="#c9e6f0"/>
  <rect x="12" y="78" width="40" height="5" rx="2.5" fill="#ddd6c9"/><rect x="12" y="102" width="52" height="18" rx="5" fill="#1d93ba"/>
  <text x="38" y="115.5" text-anchor="middle" ${FT} font-size="11" fill="#ffffff">铸造</text>
  <rect x="6" y="132" width="64" height="12" rx="4" fill="#ece7dd"/>${dot ? `<circle id="${dot}" cx="64" cy="38" r="7" fill="#e0453a" opacity="0"/>` : ""}`;
const popup = `<rect x="0" y="0" width="76" height="150" fill="#1c1c1c" opacity="0.45"/><rect x="6" y="40" width="64" height="76" rx="8" fill="#ffffff"/>
  <text x="38" y="58" text-anchor="middle" ${FT} font-size="11" fill="#1c1c1c">钱包</text><text x="38" y="76" text-anchor="middle" ${FT} font-size="10" fill="#6d685e">签名请求</text>
  <rect x="14" y="88" width="48" height="18" rx="5" fill="#1d93ba"/><text x="38" y="101.5" text-anchor="middle" ${FT} font-size="10" fill="#ffffff">确认</text>
  <g id="phA-block" opacity="0"><rect x="6" y="40" width="64" height="76" rx="8" fill="#fde6e3" stroke="#e0453a" stroke-width="2"/>
  <text x="38" y="72" text-anchor="middle" ${FT} font-size="12" fill="#e0453a">已拦截</text><text x="38" y="92" text-anchor="middle" ${FT} font-size="9" fill="#e0453a">模拟：清空钱包</text></g>`;
wput("phA", L.D_PHONES[0], O.phone(L.D_PHONES[0], { id: "phA", screen: feed("Blinks") + `<circle id="phA-tap" cx="38" cy="111" r="12" fill="none" stroke="#1c1c1c" stroke-width="3" opacity="0"/>`, screen2: popup }));
wput("phB", L.D_PHONES[1], O.phone(L.D_PHONES[1], { id: "phB", screen: feed("Frames", "phB-dot") }));
wput("rack", L.D_ACTION, O.rack(L.D_ACTION, { id: "rack", tag: "Action" }));
wput("rackBad", L.D_ACTION, O.rack(L.D_ACTION, { id: "rackBad", tag: "Action", state: "attacker", leds: ["red", "red", "red"] }), 1, { hide: true });
put("reg", L.D_REGISTRY, O.doc(L.D_REGISTRY, { id: "reg", title: "白名单注册表", standing: true, lines: ["mint.proj-a.xyz", "app.proj-b.xyz", "…"] }));
put("sim", L.D_SIM, E14.gradingMachine(L.D_SIM, { id: "sim", title: "交易模拟", scale: L.D_SIM.scale }));
hput("lt4", L.D_ACTION, E1.letter(L.D_ACTION, { id: "lt4" }), 600);
hput("lt4r", L.D_ACTION, E1.letter(L.D_ACTION, { id: "lt4r", state: "attacker" }), 601);

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
lb("lb-relay", up(A.relay.top, 10), "中继 · 连接层", "lab-cs");
lb("lb-wc", up(A.brwWC.top, 10), "WalletConnect", "lab-cs");
lb("lb-ph", up(A.phWC.top, 8), "钱包", "lab-ink lab-sm");
lb("lb-sess", sessMid, "会话 · 一直挂着", "lab-cs lab-sm", "c");
lb("lb-permit", up(A.phWC.top, 44), "Permit2 授权", "lab-r");
lb("lb-noverify", up(A.verify.top, 8), "未接入 Verify · 无域名警告", "lab-ink lab-sm");
lb("lb-off", up(A.verify.tip, 26), "官网", "lab-g lab-sm");
lb("lb-fake", up(A.verify.tipFlip, 26), "仿冒域名", "lab-r lab-sm");
lb("lb-q", up(A.phWC.top, 96), "?", "lab-r");
lb("lb-warn", up(A.verify.top, 8), "Verify：域名不符 ⚠", "lab-r lab-sm");
const slotTop = P(L.D_BRW_INJ.u, L.D_BRW_INJ.v, 314 * L.D_BRW_INJ.scale);
lb("lb-slot", up(slotTop, 70), "全局钱包入口", "lab-ink");
lb("lb-weth", A.brwInj.center, "window.ethereum", "lab-cs lab-sm", "c");
lb("lb-occA", up(slotTop, 70), "钱包 A 挂上", "lab-cs lab-sm");
lb("lb-occB", up(slotTop, 70), "钱包 B 覆盖 A", "lab-cs lab-sm");
lb("lb-occM", up(slotTop, 70), "恶意扩展 抢先接管", "lab-r");
lb("lb-ovr", [slotTop[0] - 230, slotTop[1] - 30], "互相覆盖", "lab-r lab-sm");
lb("lb-ovr2", [slotTop[0] - 230, slotTop[1] - 30], "<s>互相覆盖</s> 竞态消失", "lab-g lab-sm");
const dest3 = up(at(L.D_INJ_LETTER), 0);
lb("lb-swap", up(dest3, 70), "收款地址被换", "lab-r");
lb("lb-6963", [A.brwInj.center[0] - 260, A.brwInj.center[1]], "EIP-6963", "lab-cs", "c");
lb("lb-pagex", A.brwInj.center, "页面内容 ✕", "lab-r", "c");
lb("lb-tr", [A.extTr.top[0] + 70, A.extTr.top[1] - 20], "翻译插件", "lab-ink lab-sm", "l");
lb("lb-rw", [A.extTr.top[0] + 70, A.extTr.top[1] + 26], "所有网站 · 读写", "lab-r lab-sm", "l");
lb("lb-sold", [A.extTr.top[0] - 60, A.extTr.top[1] - 10], "已转手", "lab-r lab-sm", "r");
const rpcP = [A.brwExt.center[0] + 160, A.brwExt.center[1] + 10];
lb("lb-rpc", rpcP, "RPC 响应", "lab-cs lab-sm", "l");
lb("lb-rpc2", rpcP, "RPC 响应 · 被改", "lab-r lab-sm", "l");
lb("lb-look", [A.brwExt.center[0] - 160, A.brwExt.center[1] - 30], "看起来正常", "lab-g lab-sm", "r");
lb("lb-bl", up(A.phA.top, 8), "Blinks", "lab-cs lab-sm");
lb("lb-fr", up(A.phB.top, 8), "Frames", "lab-cs lab-sm");
lb("lb-act", [A.phB.screen[0] + 50, A.phB.screen[1] - 40], "Action 链接", "lab-r lab-sm", "l");
lb("lb-rack", up(A.rack.top, 8), "Action 后端", "lab-ink lab-sm");
lb("lb-rackx", up(A.rack.top, 8), "Action 后端 · 被劫持", "lab-r lab-sm");
lb("lb-mint", [A.rack.center[0] + 70, A.rack.center[1] + 40], "铸造", "lab-cs lab-sm", "l");
lb("lb-drain", up(A.phA.top, 50), "清空钱包", "lab-r");
lb("lb-dom", [A.reg.center[0] + 60, A.reg.center[1] - 30], "未登记域名 ✕", "lab-r lab-sm", "l");
lb("lb-simres", up(A.sim.top, 8), "结果：清空钱包", "lab-r");

// ---------------------------------------------------------------- 屏幕层卡片
const html = "";
const css = "";

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {};
const t = (x) => f(x);
const P3 = { ctr: A.brwInj.center, mTop: A.extM.top, dest: dest3 };
const P4 = { mid: [(A.rack.center[0] + A.phA.ground[0]) / 2, (A.rack.center[1] + A.phA.ground[1]) / 2 - 30], end: [A.phA.ground[0] + 50, A.phA.ground[1] + 10] };

const W = (term, line, nth) => S.w(term, line, nth);
S.build({
  cam0: "guardC", sub: "跑腿路上内容被换",
  grid: { u0: 8000, u1: 16200, v0: -1800, v1: 1800 }, box: [5300, -5600, 9300, 4400],
  shown: [], css, html,
  terms: [
    { id: "t0", t: "WalletConnect", d: "让手机钱包连接网页的中继协议", at: w("WalletConnect", 1) },
    { id: "t1", t: "Verify API", d: "WalletConnect 校验请求域名的服务", at: w("Verify API", 4) },
    { id: "t2", t: "EIP-6963", d: "多个钱包各自声明身份、互不覆盖的标准", at: w("EIP-6963", 11) },
    { id: "t3", t: "RPC 响应", d: "节点返回给网页的链上数据", at: w("RPC 响应", 17) },
    { id: "t4", t: "Action", d: "社交卡片背后生成交易的接口", at: w("Action", 22) },
  ],
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      tl.set("#verify", { opacity: 0.4 }, 0);
      // ===== L0 再看跑腿员，也就是连接层。
      cam(${f(LS[0])}, "wcD", 2.2); pop("#lb-relay", ${f(LS[0] + 2.3)});
      // ===== L1 第一处，WalletConnect 会话。
      pop("#lb-wc", ${f(W("WalletConnect", 1))}); pop("#lb-ph", ${f(W("会话", 1))}); bump("#lb-ph", ${f(W("会话", 1) + 0.4)}, 1.12);
      // ===== L2 用户扫了一个恶意的配对码，会话就一直挂着。
      fadeIn("#qrred", ${f(W("恶意", 2))}, 0.3); fadeIn("#sess", ${f(W("会话", 2))}, 0.4); pop("#lb-sess", ${f(W("一直挂着", 2))});
      // ===== L3 之后某个时刻，对方推来一个签名请求，比如 Permit2 授权。
      fadeIn("#lt2-h", ${f(W("签名请求", 3) - 0.2)}, 0.2); X1.walk(tl, "lt2", ${f(W("签名请求", 3))}, 1.6, [${JSON.stringify(sessMid.map(f))}, ${JSON.stringify([f(A.phWC.ground[0] + 30), f(A.phWC.ground[1] + 30)])}]);
      pop("#lb-permit", ${f(W("Permit2", 3))});
      // ===== L4 如果钱包没有接入 Verify API，没有强制显示域名校验的警告。
      pop("#lb-noverify", ${f(W("Verify API", 4))});
      // ===== L5 用户就分不清，这个请求来自官网，还是仿冒域名。
      out("#lb-noverify", ${f(W("分不清", 5) - 0.2)}); pop("#lb-q", ${f(W("分不清", 5))}); pop("#lb-off", ${f(W("官网", 5))}); pop("#lb-fake", ${f(W("仿冒域名", 5))});
      tl.to("#verify", { opacity: 1, duration: 0.3 }, ${f(W("仿冒域名", 5) + 0.7)}); X20.lit(tl, "verify", ${f(W("仿冒域名", 5) + 0.7)});
      pop("#lb-warn", ${f(W("仿冒域名", 5) + 1.0)}); out("#lb-q", ${f(W("仿冒域名", 5) + 1.0)});
      // ===== L6 第二处，网页里的全局钱包入口。
      out("#lb-relay, #lb-wc, #lb-ph, #lb-sess, #lb-permit, #lb-off, #lb-fake, #lb-warn", ${f(LS[6] - 0.2)});
      cam(${f(LS[6])}, "injectD", 1.4); pop("#lb-slot", ${f(W("全局钱包入口", 6))}); 
      // ===== L7 传统做法，是钱包往网页的一个全局变量上挂对象。
      pop("#lb-weth", ${f(W("全局变量", 7))}); flash("#slotInj", ${f(W("全局变量", 7) + 0.3)}, 2, 0.4); out("#lb-slot", ${f(W("挂对象", 7) - 0.4)});
      fadeIn("#extA-h", ${f(W("挂对象", 7) - 0.3)}, 0.2); tl.fromTo("#extA-mv", { y: -70 }, { y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ${f(W("挂对象", 7) - 0.3)});
      pop("#lb-occA", ${f(W("挂对象", 7) + 0.3)}); bump("#lb-occA", ${f(W("挂对象", 7) + 1.8)}, 1.1);
      // ===== L8 好几个扩展同时注入，会互相覆盖。
      fadeIn("#extB-h", ${f(LS[8] + 0.2)}, 0.2); tl.fromTo("#extB-mv", { x: ${f(-dX)}, y: ${f(-dY - 70)} }, { x: ${f(-dX)}, y: ${f(-dY)}, duration: 0.5, ease: "power2.out", immediateRender: false }, ${f(LS[8] + 0.2)});
      out("#lb-occA", ${f(W("覆盖", 8) - 0.3)});
      tl.to("#extB-mv", { x: 0, y: 0, duration: 0.4, ease: "power2.inOut" }, ${f(W("覆盖", 8) - 0.2)}); tl.to("#extA-mv", { x: ${f(dX)}, y: ${f(dY)}, duration: 0.4, ease: "power2.inOut" }, ${f(W("覆盖", 8) - 0.2)});
      tl.to("#extA-h", { opacity: 0.35, duration: 0.3 }, ${f(W("覆盖", 8) + 0.1)});
      pop("#lb-occB", ${f(W("覆盖", 8) + 0.2)}); pop("#lb-ovr", ${f(W("覆盖", 8) + 0.3)});
      // ===== L9 恶意扩展可以抢先接管这个入口。
      out("#lb-occB", ${f(LS[9])});
      fadeIn("#extM-h", ${f(LS[9])}, 0.2); tl.fromTo("#extM-mv", { y: -90 }, { y: -60, duration: 0.4, ease: "power2.out", immediateRender: false }, ${f(LS[9])});
      tl.to("#extM-mv", { y: 0, duration: 0.35, ease: "power3.in" }, ${f(W("抢先", 9))}); tl.to("#extB-mv", { x: ${f(-dX)}, y: ${f(-dY)}, duration: 0.35, ease: "power2.out" }, ${f(W("抢先", 9) + 0.2)});
      tl.to("#extB-h", { opacity: 0.35, duration: 0.3 }, ${f(W("抢先", 9) + 0.2)}); pop("#lb-occM", ${f(W("接管", 9))});
      // ===== L10 在请求发到真钱包之前，换掉收款地址。
      X1.walk(tl, "lt3", ${f(LS[10] - 0.1)}, 0.01, [${JSON.stringify(P3.ctr.map(f))}]); X1.walk(tl, "lt3r", ${f(LS[10] - 0.1)}, 0.01, [${JSON.stringify(P3.ctr.map(f))}]);
      fadeIn("#lt3-h", ${f(LS[10])}, 0.2);
      out("#lb-occM", ${f(W("换掉", 10) - 0.2)}); X1.walk(tl, "lt3", ${f(LS[10] + 0.1)}, 2.0, [${JSON.stringify(P3.mTop.map(f))}, ${JSON.stringify(P3.dest.map(f))}]); X1.walk(tl, "lt3r", ${f(LS[10] + 0.1)}, 2.0, [${JSON.stringify(P3.mTop.map(f))}, ${JSON.stringify(P3.dest.map(f))}]);
      out("#lt3-h", ${f(LS[10] + 1.0)}, 0.15); fadeIn("#lt3r-h", ${f(LS[10] + 1.0)}, 0.15); pop("#lb-swap", ${f(W("换掉", 10))});
      // ===== L11 EIP-6963 换了思路。
      out("#lb-swap", ${f(LS[11] - 0.2)}); pop("#lb-6963", ${f(W("EIP-6963", 11))});
      // ===== L12 每个钱包通过浏览器事件，用独立的对象声明自己。
      out("#slotInj, #lb-weth, #lt3r-h", ${f(LS[12])}); tl.to("#extA-h, #extB-h", { opacity: 1, duration: 0.3 }, ${f(LS[12])});
      [0, 1, 2].forEach((i) => grow("pl" + i, ${f(W("声明", 12) - 0.6)} + i * 0.25)); fadeIn("#ann", ${f(W("声明", 12) + 0.4)}, 0.4);
      // ===== L13 不再争抢同一个全局位置，覆盖竞态就消失了。
      out("#lb-ovr", ${f(W("覆盖", 13) - 0.1)}); pop("#lb-ovr2", ${f(W("覆盖", 13) + 0.1)});
      // ===== L14 可它拦不住另一种情况，恶意扩展直接篡改页面内容。
      out("#lb-6963", ${f(W("恶意扩展", 14) - 0.2)}); X32.tendril(tl, "extM", ${f(W("恶意扩展", 14))}); fadeIn("#brwInj-page2", ${f(W("篡改", 14))}, 0.3); pop("#lb-pagex", ${f(W("页面内容", 14))});
      // ===== L15 这就是第三处，浏览器扩展本身。
      out("#lb-ovr2, #lb-pagex", ${f(LS[15] - 0.2)}); cam(${f(LS[15])}, "extD", 1.4);
      // ===== L16 一个能读写所有网站的翻译或比价插件，可能本来就是恶意的，也可能被人收购。
      fadeIn("#extTr-h", ${f(LS[16])}, 0.2); tl.fromTo("#extTr-mv", { y: -70 }, { y: 0, duration: 0.5, ease: "power2.out", immediateRender: false }, ${f(LS[16])});
      pop("#lb-tr", ${f(LS[16] + 0.6)}); pop("#lb-rw", ${f(W("读写", 16))}); flash("#extTr-h", ${f(W("翻译", 16))}, 2, 0.5); X32.extRed(tl, "extTr", ${f(W("恶意", 16))}); pop("#lb-sold", ${f(W("收购", 16))});
      // ===== L17 它往页面里注入脚本，劫持 RPC 响应。
      X32.tendril(tl, "extTr", ${f(W("注入脚本", 17))}); pop("#lb-rpc", ${f(W("RPC 响应", 17) - 0.6)});
      out("#lb-rpc", ${f(W("劫持", 17))}); pop("#lb-rpc2", ${f(W("劫持", 17) + 0.1)});
      // ===== L18 把显示的合约地址和安全检查结果，伪装成正常。
      pop("#lb-look", ${f(W("伪装", 18))}); fadeIn("#brwExt-page2", ${f(W("伪装", 18) + 0.5)}, 0.4); flash("#brwExt-page2", ${f(W("伪装", 18) + 1.0)}, 2, 0.4);
      // ===== L19 第四处，社交平台里的签名卡片。
      out("#lb-tr, #lb-rw, #lb-sold, #lb-rpc2, #lb-look", ${f(LS[19] - 0.2)}); cam(${f(LS[19])}, "socialD", 1.4);
      // ===== L20 Solana 的 Blinks，Farcaster 的 Frames。
      pop("#lb-bl", ${f(W("Blinks", 20))}); pop("#lb-fr", ${f(W("Frames", 20))});
      // ===== L21 用户在信息流里点一下卡片，就能拉起钱包签名。
      tl.fromTo("#phA-tap", { opacity: 1, scale: 0.4, svgOrigin: "38 111" }, { opacity: 0, scale: 1.6, duration: 0.5, immediateRender: false }, ${f(W("点一下", 21))});
      fadeIn("#phA-scr2", ${f(W("拉起", 21))}, 0.3);
      // ===== L22 攻击者可以在看似正常的帖子里，嵌入恶意的 Action 链接。
      fadeIn("#phB-dot", ${f(W("嵌入", 22))}, 0.2); pop("#lb-act", ${f(W("Action", 22))});
      // ===== L23 或者劫持项目方的 Action 后端，把正常的铸造请求，换成清空钱包的交易。
      pop("#lb-rack", ${f(LS[23])}); fadeIn("#rackBad-h", ${f(W("劫持", 23))}, 0.3); out("#lb-rack", ${f(W("劫持", 23))}); pop("#lb-rackx", ${f(W("劫持", 23) + 0.1)});
      fadeIn("#lt4-h", ${f(W("铸造", 23) - 0.2)}, 0.2); pop("#lb-mint", ${f(W("铸造", 23))});
      X1.walk(tl, "lt4", ${f(W("铸造", 23))}, 1.8, [${JSON.stringify(P4.mid.map(f))}, ${JSON.stringify(P4.end.map(f))}]); X1.walk(tl, "lt4r", ${f(W("铸造", 23))}, 1.8, [${JSON.stringify(P4.mid.map(f))}, ${JSON.stringify(P4.end.map(f))}]);
      out("#lt4-h", ${f(W("铸造", 23) + 0.9)}, 0.15); fadeIn("#lt4r-h", ${f(W("铸造", 23) + 0.9)}, 0.15); pop("#lb-drain", ${f(W("清空钱包", 23))});
      // ===== L24 防御落在钱包这边，Action 域名对照白名单注册表。
      out("#lb-act, #lb-mint", ${f(LS[24] - 0.2)}); bump("#lb-dom", ${f(W("白名单注册表", 24) + 0.6)}, 1.1); pop("#lb-dom", ${f(W("白名单注册表", 24))});
      // ===== L25 再强制模拟交易，先让用户看到结果。
      X14.grade(tl, "sim", ${f(W("模拟", 25))}, "red", "清空钱包"); pop("#lb-simres", ${f(W("模拟", 25) + 0.5)});
      out("#lb-drain", ${f(W("看到结果", 25) - 0.3)}); fadeIn("#phA-block", ${f(W("看到结果", 25))}, 0.3);
`,
});
