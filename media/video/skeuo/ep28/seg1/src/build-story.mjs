// ep28/seg1「① 锁写了却没锁」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.poolsA（BRIEF）。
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
import * as E3 from "../../../ep03/kit-ext/objects-ext.mjs";
import * as E4 from "../../../ep04/kit-ext/objects-ext.mjs";
import * as E8 from "../../../ep08/kit-ext/objects-ext.mjs";
import { dashCurve, faceV, faceTop } from "../../../kit/iso.mjs";
import * as L from "../../shared/layout.mjs";
// ends static on CAMS.hookA

// 段内镜头：lockA 的物件整体压到画面下半（y 440–870），上方给代码卡 A 留位
const lockLo = L.fit(L.R.lock, [100, 480, 1820, 880]);
const S = segInit(import.meta.url, { cams: { ...L.CAMS, lockLo }, ext: [X, E3, E4, E8] });
const { A, put, add, lb, pin, up, LS, LE, w, we, items } = S;

// ---------------------------------------------------------------- 世界物件（put(key, 位置, 物件(位置, { id: key }))）
// 包一层缩放（不支持 opts.scale 的物件），dy = 额外屏幕上移/下移
const wrapK = (key, o, k, dy = 0) => {
  const [gx, gy] = at(o);
  const sc = (q) => [gx + (q[0] - gx) * k, gy + (q[1] - gy) * k + dy];
  return {
    wrap: (svg) => `<g transform="translate(0,${dy}) translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g>`,
    fix: () => { for (const [n, v] of Object.entries(A[key])) {
      if (["cellStep", "openVec", "maxOut"].includes(n)) continue;
      if (Array.isArray(v) && typeof v[0] === "number") A[key][n] = sc(v);
      else if (Array.isArray(v) && Array.isArray(v[0])) A[key][n] = v.map(sc);
    } },
  };
};
const putK = (key, o, r, k, dy = 0, opts = {}) => { const W = wrapK(key, o, k, dy); put(key, o, r, 0, { ...opts, wrap: W.wrap }); W.fix(); };

// 两条路线（地面虚线，最底层）
for (const [which, col] of [["build", "#1c1c1c"], ["sign", "#2aa3c9"]]) {
  const P0 = Wp(-1800, L.ROUTE[which]), P1 = Wp(6200, L.ROUTE[which]);
  items.push({ y: -1e9, svg: `<path d="M${P0[0]},${P0[1]}L${P1[0]},${P1[1]}" stroke="${col}" stroke-width="5" stroke-dasharray="22 16" stroke-linecap="round" opacity="0.55" fill="none"/>` });
}
// 区牌
{ const [x, y] = at(L.A_TAG);
  add(L.A_TAG, `<g transform="${faceTop(L.A_TAG, 0, 0, 0)}"><rect x="-120" y="-32" width="240" height="64" rx="12" fill="#fffdf8" stroke="#1d93ba" stroke-width="3"/>
    <text x="0" y="11" text-anchor="middle" font-size="32" font-weight="900" fill="#1d93ba" font-family="Noto Sans SC, sans-serif">资金池现场</text></g>`, -400); }

// 四个池子 + 小签
const POOLN = [["pETH", "ETH"], ["msETH", "ETH"], ["alETH", "ETH"], ["CRV", "ETH"]];
L.A_POOLS.forEach((q, i) => put("pool" + i, q, E8.ammPool(q, { id: "pool" + i, scale: q.scale, labelL: POOLN[i][0], labelR: POOLN[i][1], lvlL: 0.7, lvlR: 0.7 })));
// 后方小排版机 Vyper + 红虚线框（L5）
put("vyper", L.A_VYPER, X.typesetter(L.A_VYPER, { id: "vyper", scale: L.A_VYPER.scale, name: "Vyper", ver: "0.2.15–0.3.0" }));
{ const [x0, y0, x1, y1] = L.rect(L.A_VYPER, "typesetter");
  add(L.A_VYPER, S.hid("vyper-bad", `<rect x="${x0 - 12}" y="${y0 - 12}" width="${x1 - x0 + 24}" height="${y1 - y0 + 24}" rx="10" fill="none" stroke="#e0453a" stroke-width="4" stroke-dasharray="12 8"/>`), 1); }
// 点阵 62 点（1 点 = 100 万美元）
const [dX, dY] = at(L.A_DOTS);
{ const rows = [16, 16, 16, 14];
  rows.forEach((n, r) => { const c = []; for (let k = 0; k < n; k++) c.push(`<circle cx="${dX + 10 + k * 20}" cy="${dY + 14 + r * 24}" r="7" fill="#e0453a"/>`);
    add(L.A_DOTS, S.hid("dots-r" + r, c.join("")), 300); }); }
// 源码 + 审计章
put("src", L.A_SRC, O.doc(L.A_SRC, { id: "src", standing: true, title: "源码", lines: ["nonreentrant('lock')"] }));
putK("seal", L.A_SEAL, O.seal(L.A_SEAL, { id: "seal", text: "审计通过", markText: "通过", stamped: false }), 0.5);
// 两扇门（原生 SVG）
L.A_DOORS.forEach((q, i) => add(q, `<g transform="${faceV(q, 0, 0, 0)}">
  <rect x="-104" y="-190" width="208" height="190" fill="#7a5a3c" stroke="#3d2b1c" stroke-width="3"/>
  <rect x="-88" y="-176" width="176" height="176" fill="#b08a5e" stroke="#5c4128" stroke-width="2"/>
  <rect x="-74" y="-162" width="148" height="66" fill="none" stroke="#8d6b47" stroke-width="2"/>
  <circle cx="62" cy="-82" r="7" fill="#d8b45a" stroke="#5c4128" stroke-width="2"/></g>`));
// 两把同名锁（抬到门上）
L.A_LOCKS.forEach((q, i) => putK("lk" + i, q, O.padlock(q, { id: "lk" + i }), q.scale, -100, { grow: true }));
// 回调臂（L7 一闪）：指向第二扇门
const DOOR2 = Wp(L.A_DOORS[1].u, L.A_DOORS[1].v, 110);
put("cb", L.A_CALLBACK, E4.callbackArm(L.A_CALLBACK, { id: "cb", scale: L.A_CALLBACK.scale, state: "attacker", target: DOOR2 }), 0, { grow: true });
// 槽位柜
putK("slots", L.A_SLOTS, E3.slotCabinet(L.A_SLOTS, { id: "slots", n: 4, title: "存储槽位" }), L.A_SLOTS.scale);
// 小硬件钱包（L10）
putK("hw", L.A_HW, O.hwWallet(L.A_HW, { id: "hw", screenText: "正版" }), L.A_HW.scale, 0, { grow: true });
// 题卡（原生 SVG，L11）
{ const [x, y] = at(L.A_TITLE);
  add(L.A_TITLE, S.hid("title", `<g transform="translate(${x},${y})">
    <rect x="-150" y="-30" width="8" height="40" fill="#5c4128"/><rect x="142" y="-30" width="8" height="40" fill="#5c4128"/>
    <rect x="-220" y="-140" width="440" height="112" rx="16" fill="#fffdf8" stroke="#1c1c1c" stroke-width="4"/>
    <text x="0" y="-98" text-anchor="middle" font-size="30" font-weight="900" fill="#1c1c1c" font-family="Noto Sans SC, sans-serif">签名那一刻</text>
    <text x="0" y="-52" text-anchor="middle" font-size="30" font-weight="900" fill="#e0453a" font-family="Noto Sans SC, sans-serif">为什么还会失守？</text></g>`)); }

// 世界虚线：两把锁之间"同名"（绿），锁 → 槽位柜两格（红）
const LK = [0, 1].map((i) => A["lk" + i].center ?? A["lk" + i].top);
const D1 = A.slots.drawers[1], D2 = A.slots.drawers[2];
items.push({ y: 1e9, svg: dashCurve("ln-same", up(LK[0], -30), up(LK[1], -30), { color: "#1f9d55", c1: [LK[0][0] + 50, LK[0][1] + 110], c2: [LK[1][0] - 50, LK[1][1] + 110] }).svg });
items.push({ y: 1e9, svg: dashCurve("ln-s1", LK[0], D1, { c1: [LK[0][0] + 200, LK[0][1] + 140], c2: [D1[0] - 160, D1[1] + 80] }).svg });
items.push({ y: 1e9, svg: dashCurve("ln-s2", LK[1], D2, { c1: [LK[1][0] + 120, LK[1][1] - 120], c2: [D2[0] - 140, D2[1] - 60] }).svg });

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
L.A_POOLS.forEach((q, i) => lb("lb-pool" + i, up(A["pool" + i].top, 6), `池 ${i + 1}`, "lab-cs lab-sm"));
lb("lb-dots", [dX + 160, dY - 6], "约 6200 万美元", "lab-r");
lb("lb-dots2", [dX + 160, dY + 110], "1 点 = 100 万美元 · 事发时估值 · 后部分追回", "lab-ink lab-sm", "t");
lb("lb-src", up(A.src.top, 6), "源码", "lab-ink lab-sm");
lb("lb-seal", up(A.seal.top, 6), "审计通过 ✓", "lab-g");
L.A_DOORS.forEach((q, i) => lb("lb-door" + i, up(Wp(q.u, q.v, 220), 0), ["移除流动性", "添加流动性"][i], "lab-ink lab-sm"));
[0, 1].forEach((i) => lb("lb-lk" + i, LK[i], "lock", "lab-cs lab-sm", "t"));
lb("lb-same", [(LK[0][0] + LK[1][0]) / 2, LK[0][1] + 116], "同名", "lab-g lab-sm", "t");
lb("lb-vyper", up(A.vyper.top, 6), "Vyper 编译器", "lab-rs");
lb("lb-ver", A.vyper.ver, "0.2.15–0.3.0", "lab-r lab-sm", "t");
lb("lb-d1", [A.slots.drawers[1][0] - 112, A.slots.drawers[1][1]], "槽位 1", "lab-r lab-sm", "r");
lb("lb-d2", [A.slots.drawers[2][0] + 112, A.slots.drawers[2][1]], "槽位 2", "lab-r lab-sm", "l");
lb("lb-in0", up(Wp(L.A_DOORS[0].u, L.A_DOORS[0].v, 250), 40), "锁住 ✓", "lab-g lab-sm");
lb("lb-in1", up(Wp(L.A_DOORS[1].u, L.A_DOORS[1].v, 250), 40), "照样能进 ✕", "lab-r lab-sm");
lb("lb-hw", up(A.hw.top, 6), "正版 ✓", "lab-g");

// ---------------------------------------------------------------- 屏幕层卡片
const CA = { x: 1230, y: 104, w: 620 };
const html = codeCard("ca", { ...CA, head: "同名重入锁", tag: "示意", mono: true, rows: [
    "@nonreentrant('lock')", "def remove_liquidity(): ...", "@nonreentrant('lock')", "def add_liquidity(): ..."] })
  + evt("ev0", "<b>Curve Finance</b> · 2023 年 7 月")
  + evt("ev1", "来源 · <b>Vyper 官方公告</b> · <b>BlockSec 复盘</b>");
{ const q1 = S.scr("lockLo", D1), q2 = S.scr("lockLo", D2), y0 = codeRowY(CA.y, 0), y2 = codeRowY(CA.y, 2);
  S.curve("cv0", [CA.x - 4, y0], q1, { color: "#e0453a", c1: [CA.x - 140, y0], c2: [q1[0] - 160, q1[1] - 40] });
  S.curve("cv2", [CA.x - 4, y2], q2, { color: "#e0453a", c1: [CA.x - 90, y2], c2: [q2[0] - 120, q2[1] - 30] }); }
const css = "";

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = { audit: w("审计", 2), lock: w("重入锁", 3), same: w("同一把锁", 4), comp: w("编译器", 5),
  diff: w("不同的存储位置", 6), one: w("锁住一个", 7), other: w("另一个", 7), hw: w("硬件钱包", 10), cheque: w("支票", 12) };
const t = (x) => f(x);

S.build({
  cam0: "poolsA", sub: "源码没错 锁却没锁上",
  grid: { u0: -3600, u1: 4200, v0: -2600, v1: 2600 }, box: [-3200, -1800, 8400, 3800],   // 按本段镜头覆盖的范围调
  shown: [], css, html,
  terms: [
    { id: "t0", t: "重入锁", d: "防止函数执行中被再次进入的锁", at: w("重入锁", 3) },
    { id: "t1", t: "字节码", d: "编译后真正部署在链上的机器指令", at: w("字节码", 5) },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // ===== L0 2023 年 7 月，Curve Finance 的几个资金池，几小时内被抽走。
      [0, 1, 2, 3].forEach((i) => pop("#lb-pool" + i, 1.7 + i * 0.12, 0.25));
      pop("#ev0", 1.9, 0.3);
      [0, 1, 2, 3].forEach((i) => X8.poolLevel(tl, "pool" + i, ${f(LS[0] + 2.2)} + i * 0.55, 0.12, 0.15, 1.4));
      // ===== L1 损失约 6200 万美元，按事发时估值，后来部分追回。
      [0, 1, 2, 3].forEach((r) => fadeIn("#dots-r" + r, ${f(LS[1] + 0.2)} + r * 0.25, 0.3));
      pop("#lb-dots", ${f(LS[1] + 0.6)}, 0.3); pop("#lb-dots2", ${f(LS[1] + 1.6)}, 0.3);
      // ===== L2 奇怪的是，这些合约都审计过。
      out("#ev0, #lb-dots, #lb-dots2, [id^=lb-pool]", ${f(LS[2] - 0.2)}, 0.2);
      cam(${f(LS[2])}, "lockLo", 1.3);
      pop("#lb-src", ${f(LS[2] + 0.9)}, 0.25);
      KIT.stamp(tl, "seal", ${f(TM.audit)}); pop("#lb-seal", ${f(TM.audit + 1.0)}, 0.3);
      // ===== L3 源码里，关键函数都加了重入锁。
      pop("#lb-door0, #lb-door1", ${f(LS[3])}, 0.25);
      grow("lk0", ${f(TM.lock)}); grow("lk1", ${f(TM.lock + 0.2)});
      pop("#lb-lk0, #lb-lk1", ${f(TM.lock + 0.6)}, 0.25);
      pop("#ca", ${f(LS[3] + 0.4)}, 0.35);
      // ===== L4 锁的名字一样，本该是同一把锁。
      draw("ln-same", ${f(LS[4] + 0.2)}, 0.7); pop("#lb-same", ${f(LS[4] + 0.8)}, 0.25);
      X3.mark(tl, "slots", 1, ${f(TM.same)}, "green");
      // ===== L5 问题不在源码，而在把源码变成字节码的编译器。
      fadeIn("#vyper-bad", ${f(TM.comp)}, 0.3); pop("#lb-vyper", ${f(TM.comp + 0.2)}, 0.3);
      X32.ver(tl, "vyper", ${f(TM.comp + 0.3)}, null, "red");
      // ===== L6 Vyper 的几个旧版本，给同名的锁，分配了不同的存储位置。
      out("#ln-same, #lb-same", ${f(LS[6] - 0.2)}, 0.2);
      pop("#lb-ver", ${f(LS[6] + 0.3)}, 0.25);
      X3.mark(tl, "slots", 1, ${f(TM.diff)}, "red"); X3.mark(tl, "slots", 2, ${f(TM.diff + 0.3)}, "red");
      draw("ln-s1", ${f(TM.diff)}, 0.7); draw("ln-s2", ${f(TM.diff + 0.3)}, 0.7);
      pop("#lb-d1", ${f(TM.diff + 0.6)}, 0.25); pop("#lb-d2", ${f(TM.diff + 0.9)}, 0.25);
      draw("cv0", ${f(TM.diff + 0.4)}, 0.7); draw("cv2", ${f(TM.diff + 0.7)}, 0.7);
      hot("#ca-r0", ${f(TM.diff + 0.4)}, "#fde3df"); hot("#ca-r2", ${f(TM.diff + 0.7)}, "#fde3df");
      // ===== L7 每个函数各锁各的，锁住一个，另一个照样能进。
      pop("#lb-in0", ${f(TM.one)}, 0.25);
      grow("cb", ${f(TM.other - 0.5)});
      X4.armPress(tl, "cb", ${f(TM.other)}, { target: ${JSON.stringify(DOOR2)} });
      pop("#lb-in1", ${f(TM.other + 0.3)}, 0.25);
      X8.poolLevel(tl, "pool3", ${f(TM.other + 0.4)}, 0.04, 0.06, 1.2);
      // ===== L8 Vyper 官方公告和 BlockSec 复盘，都指向这一点。
      out("#ca, #cv0, #cv2", ${f(LS[8] - 0.1)}, 0.25);
      pop("#ev1", ${f(LS[8] + 0.2)}, 0.3);
      // ===== L9 再往下想一步。
      out("#ev1, #lb-src, #lb-door0, #lb-door1, #lb-lk0, #lb-lk1, #lb-vyper, #lb-ver, #lb-d1, #lb-d2, #lb-in0, #lb-in1, #ln-s1, #ln-s2, #lb-seal, #vyper-bad", ${f(LS[9] - 0.2)}, 0.2);
      cam(${f(LS[9])}, "hookA", 1.3);
      // ===== L10 合约审过了，硬件钱包也是正版。
      pop("#lb-seal", ${f(LS[10] + 0.2)}, 0.25);
      grow("hw", ${f(TM.hw)}); pop("#lb-hw", ${f(TM.hw + 0.6)}, 0.3);
      // ===== L11 可用户点下签名的那一刻，为什么还是会失守？
      fadeIn("#title", ${f(LS[11] + 0.3)}, 0.4); bump("#title", ${f(LS[11] + 2.6)}, 1.04, 1);
      // ===== L12 我们从一张支票说起。
      out("#lb-seal, #lb-hw", ${f(LS[12] - 0.1)}, 0.25);
      bump("#title", ${f(TM.cheque)}, 1.05, 1);
`,
});
