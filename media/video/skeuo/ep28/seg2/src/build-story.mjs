// ep28/seg2「② 三道盲区」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.hookA（BRIEF）。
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
import * as E8 from "../../../ep08/kit-ext/objects-ext.mjs";
import * as E9 from "../../../ep09/kit-ext/objects-ext.mjs";
// import * as E1 from "../../../ep01/kit-ext/objects-ext.mjs";   // 其他集的物件：import 后加进 ext 列表
import * as L from "../../shared/layout.mjs";

const S = segInit(import.meta.url, { cams: L.CAMS, ext: [X, E8, E9] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;
// ends static on CAMS.linesB

// ---------------------------------------------------------------- 工具：不支持 scale 的物件绕地面点包一层
const wrapAt = (o, k) => { const [gx, gy] = at(o); return (svg) => `<g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g>`; };
const putW = (key, o, r, k, dy = 0, opts = {}) => {
  const [gx, gy] = at(o); put(key, o, r, dy, { ...opts, wrap: wrapAt(o, k) });
  for (const n of Object.keys(A[key])) { const p = A[key][n]; if (Array.isArray(p) && typeof p[0] === "number") A[key][n] = [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k]; }
};
const RED = "#e0453a", TEAL = "#2aa3c9", INK = "#1c1c1c", GREEN = "#1f9d55";
const FONT = `font-family="Noto Sans SC, sans-serif" font-weight="800"`;
const zoneTag = (o, text) => { const [x, y] = at(o); return `<g><rect x="${x - 110}" y="${y - 24}" width="220" height="54" rx="12" fill="#fff" stroke="${TEAL}" stroke-width="3"/><text x="${x}" y="${y + 12}" text-anchor="middle" ${FONT} font-size="26" fill="${INK}">${text}</text></g>`; };
const back = { u: -99999, v: -99999 };   // 地面层（排在所有物件之前）

// ---------------------------------------------------------------- A 区（seg1 段尾 hookA 的画面，保证开场不空）
const POOLN = [["pETH", "ETH"], ["msETH", "ETH"], ["alETH", "ETH"], ["CRV", "ETH"]];
L.A_POOLS.forEach((q, i) => put("apool" + i, q, E8.ammPool(q, { id: "apool" + i, scale: q.scale, labelL: POOLN[i][0], labelR: POOLN[i][1] })));
put("avy", L.A_VYPER, X.typesetter(L.A_VYPER, { id: "avy", scale: L.A_VYPER.scale, name: "Vyper", ver: "0.2.15–0.3.0", verColor: RED }));
put("asrc", L.A_SRC, O.doc(L.A_SRC, { id: "asrc", title: "源码", standing: true, lines: ["nonreentrant('lock')"] }));
putW("aseal", L.A_SEAL, O.seal(L.A_SEAL, { id: "aseal", text: "审计通过", markText: "审计" }), L.A_SEAL.scale);
putW("ahw", L.A_HW, O.hwWallet(L.A_HW, { id: "ahw", screenText: "正版" }), L.A_HW.scale);
{ const [x, y] = at(L.A_TITLE);
  add(L.A_TITLE, `<g><line x1="${x - 160}" y1="${y}" x2="${x - 160}" y2="${y - 50}" stroke="#7d776b" stroke-width="6"/><line x1="${x + 160}" y1="${y}" x2="${x + 160}" y2="${y - 50}" stroke="#7d776b" stroke-width="6"/>
    <rect x="${x - 220}" y="${y - 140}" width="440" height="96" rx="14" fill="#fff" stroke="${INK}" stroke-width="3"/>
    <text x="${x}" y="${y - 82}" text-anchor="middle" ${FONT} font-size="27" fill="${INK}">签名那一刻</text>
    <text x="${x}" y="${y - 52}" text-anchor="middle" ${FONT} font-size="27" fill="${RED}">为什么还会失守？</text></g>`); }
add(L.A_TAG, zoneTag(L.A_TAG, "资金池现场"));

// ---------------------------------------------------------------- B 区：主角支票 + 三层标签
add(L.B_TAG, zoneTag(L.B_TAG, "支票之路"));
put("hq", L.B_CHEQUE, E9.cheque(L.B_CHEQUE, { id: "hq", scale: L.B_CHEQUE.scale, title: "交易", state: "filled" }), 0, { grow: true });
{ const [x, y] = at(L.B_CHEQUE);
  ["编译器 · 构建工具", "连接层", "硬件钱包"].forEach((tx, i) => {
    const p = [x, y - 132 - i * 50];
    lb("lq-e" + i, p, "第 " + "一二三"[i] + " 层 ?", "lab-grey lab-sm");
    lb("lq-" + i, p, "第 " + "一二三"[i] + " 层 · " + tx, "lab-cs lab-sm");
  }); }

// ---------------------------------------------------------------- B 区：比喻角
put("aud", L.B_AUDITOR, O.person(L.B_AUDITOR, { id: "aud", role: "signer", scale: L.B_AUDITOR.scale }));
{ const r = O.magnifier(L.B_MAG, { id: "mag" }); A.mag = r.anchors; add(L.B_MAG, `<g id="mvM">${r.svg}</g>`, 30); }
const AQ = S.rel(L.B_MAG, 60, 30);
put("aq", AQ, E9.cheque(AQ, { id: "aq", scale: 0.42, title: "条款", state: "normal" }));
put("ts", L.B_TS, X.typesetter(L.B_TS, { id: "ts", scale: L.B_TS.scale, name: "编译器", ver: "0.3.0", tape: 0 }));
const TQ = S.rel(L.B_TS, 60, 110);
put("tq", TQ, E9.cheque(TQ, { id: "tq", scale: 0.42, title: "支票", state: "filled", fields: ["filled", "filled", "warn", "filled", "filled"] }), 0, { grow: true });
{ const rr = O.person(L.B_RUNNER, { id: "run", role: "engineer", scale: L.B_RUNNER.scale });
  const RQ = S.rel(L.B_RUNNER, 40, 50), rq = E9.cheque(RQ, { id: "rq", scale: 0.38, title: "支票", state: "filled" });
  A.run = rr.anchors; A.rq = rq.anchors; add(RQ, `<g id="mvR">${rr.svg}${rq.svg}</g>`); }
putW("hwb", L.B_HW, O.hwWallet(L.B_HW, { id: "hwb", screenText: "核对金额",
  screen2: `<rect x="0" y="0" width="70" height="40" fill="#3a1412"/><text x="35" y="25" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#ff8a80">0x095ea7b3…</text>` }), L.B_HW.scale);
{ const [x0, y0, x1, y1] = L.rect(L.B_HW, "hwWallet"); add(L.B_HW, S.hid("hwb-bad", `<rect x="${x0 - 10}" y="${y0 - 12}" width="${x1 - x0 - 150}" height="${y1 - y0 + 24}" rx="10" fill="none" stroke="${RED}" stroke-width="4" stroke-dasharray="12 8"/>`), 40); }
put("atk", L.B_ATK, O.person(L.B_ATK, { id: "atk", role: "attacker", scale: L.B_ATK.scale }), 0, { grow: true, wrap: (svg) => `<g style="filter:grayscale(1)" opacity="0.75">${svg}</g>` });
{ const [ax, ay] = at(L.B_ATK), [hx, hy] = A.hwb.center;
  add(L.B_ATK, S.hid("atk-hand", `<path d="M${ax - 18} ${ay - 55} Q ${(ax + hx) / 2} ${ay - 120} ${hx + 60} ${hy - 6}" fill="none" stroke="#8f8a80" stroke-width="4" stroke-dasharray="10 7"/>
    <circle cx="${hx + 60}" cy="${hy - 6}" r="9" fill="#8f8a80"/>`), 40); }
lb("lb-meta", up(A.aud.top, 70), "比方", "lab-cs lab-sm");
lb("lb-aud", up(A.mag.top, 4), "审计 · 查条款", "lab-g lab-sm");
lb("lb-ts", up(A.ts.top, 10), "编译器 · 排版机", "lab-ink lab-sm");
lb("lb-tq", A.tq.ground, "少一条限制", "lab-r lab-sm", "t");
lb("lb-run", up(A.run.top, 6), "连接层 · 跑腿员", "lab-ink lab-sm");
lb("lb-rq", up(A.rq.top, -6), "内容被换", "lab-r lab-sm", "t");
lb("lb-hw", up(A.hwb.top, 4), "硬件屏幕 · 验钞机", "lab-ink lab-sm");
lb("lb-hw2", up(A.hwb.top, 4), "只显示乱码", "lab-r lab-sm");
lb("lb-no", up(A.atk.top, 80), "比方不成立", "lab-grey lab-sm");
lb("lb-atk", up(A.atk.top, 6), "物理接触 · 必须拿到设备", "lab-grey lab-sm");

// ---------------------------------------------------------------- B 区：两条风险线
{ const mk = (id, v, color) => { const [x0, y0] = Wp(2700, v), [x1, y1] = Wp(5900, v);
    return `<defs><clipPath id="${id}-c"><rect id="${id}-r" x="${x0 - 20}" y="${y1 - 200}" width="0" height="${y0 - y1 + 400}"/></clipPath></defs>
    <g clip-path="url(#${id}-c)"><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${color}" stroke-width="7" stroke-dasharray="22 14" stroke-linecap="round"/></g>`; };
  add(back, mk("rtb", L.ROUTE.build, INK) + mk("rts", L.ROUTE.sign, TEAL)); }
const RTW = (() => { const [x0] = Wp(2700, 0), [x1] = Wp(5900, 0); return x1 - x0 + 40; })();
put("bsrc", L.B_SRC, O.doc(L.B_SRC, { id: "bsrc", title: "源码", standing: true }), 0, { grow: true });
put("tsl", L.B_TSLINE, X.typesetter(L.B_TSLINE, { id: "tsl", scale: L.B_TSLINE.scale, name: "编译器", tape: 0 }), 0, { grow: true });
putW("bch", L.B_CHAIN, O.chain(L.B_CHAIN, { id: "bch", n: 3, labels: ["#1", "#2", "#3"] }), L.B_CHAIN.scale, 0, { grow: true });
{ const r = O.chain(L.B_CHAIN, { id: "bchr", n: 3, labels: ["#1", "#2", "#3"], blockStates: ["normal", "attacker", "normal"] });
  add(L.B_CHAIN, S.hid("bch-red", wrapAt(L.B_CHAIN, L.B_CHAIN.scale)(r.svg)), 1); }
putW("bbrw", L.B_BRW, O.browserWin(L.B_BRW, { id: "bbrw", title: "dapp.example", heading: "铸造", button: "签名" }), L.B_BRW.scale, 0, { grow: true });
putW("bph", L.B_PHONE, O.phone(L.B_PHONE, { id: "bph" }), L.B_PHONE.scale, 0, { grow: true });
putW("brpc", L.B_RPC, O.rpc(L.B_RPC, { id: "brpc" }), L.B_RPC.scale, 0, { grow: true });
putW("hwl", L.B_HWLINE, O.hwWallet(L.B_HWLINE, { id: "hwl", screenText: "0x…" }), L.B_HWLINE.scale, 0, { grow: true });
{ const [cx, cy] = A.hwl.center; add(L.B_HWLINE, S.hid("hwl-chip", `<circle cx="${cx - 20}" cy="${cy - 6}" r="22" fill="${GREEN}" opacity="0.25"/><circle cx="${cx - 20}" cy="${cy - 6}" r="9" fill="${GREEN}"/>`), 5); }
const USER = S.rel(L.B_HWLINE, 200, 120);
put("usr", USER, O.person(USER, { id: "usr", scale: 0.4 }), 0, { grow: true });
// 沿签名线走的支票（mvQ 整体平移）
const [q0x, q0y] = at(L.B_RUN[0]), [q1x, q1y] = at(L.B_RUN[1]), [q2x, q2y] = at(L.B_RUN[2]);
{ const r = E9.cheque(L.B_RUN[0], { id: "rq2", scale: L.B_RUN[0].scale, title: "交易", state: "filled" }); A.rq2 = r.anchors;
  add(L.B_RUN[0], `<g id="mvQ" opacity="0">${r.svg}</g>`); }
{ const [x0, y0, x1, y1] = L.rect(L.B_RUN[2], "cheque"); add(L.B_RUN[2], S.hid("rq2-bad", `<rect x="${x0 - 12}" y="${y0 - 12}" width="${x1 - x0 + 24}" height="${y1 - y0 + 24}" rx="8" fill="none" stroke="${RED}" stroke-width="4" stroke-dasharray="12 8"/>`), 20); }
lb("lb-build", [at(L.B_SRC)[0] - 90, at(L.B_SRC)[1] - 40], "构建线", "lab-ink lab-sm", "r");
lb("lb-sign", [at(L.B_BRW)[0] - 130, at(L.B_BRW)[1] + 40], "签名线", "lab-cs lab-sm", "r");
lb("lb-bch", up(A.bch.top, 6), "链上字节码", "lab-ink lab-sm");
lb("lb-quiet", [A.bch.center[0] + 150, A.bch.center[1]], "无报错", "lab-grey lab-sm", "l");
lb("lb-brw", up(A.bbrw.top, 6), "网页 / 社交卡片", "lab-cs lab-sm");
lb("lb-rpc", up(A.brpc.top, 6), "连接层", "lab-cs lab-sm");
lb("lb-swap", [q1x, q1y + 18], "参数被换", "lab-r lab-sm", "t");
lb("lb-blind", up(A.hwl.top, 6), "盲签 · 0x…", "lab-r lab-sm");
lb("lb-chip", [A.hwl.center[0] - 40, A.hwl.center[1] - 120], "芯片 ✓", "lab-g lab-sm");
lb("lb-ok", up(A.usr.top, 6), "亲手批准", "lab-r lab-sm");

// ---------------------------------------------------------------- 屏幕层卡片
const html = "";
const css = `.lab-grey { background: #8f8a80; color: #fff; }`;

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {
  ts: w("排版机", 7), limit: w("少一条", 7), runner: w("跑腿员", 8), swap: w("换掉", 8), hw: w("验钞机", 9), garble: w("乱码", 10),
  atk: w("实验室", 12), dev: w("设备", 12), bytes: w("字节码", 14), quiet: w("悄无声息", 14), conn: w("连接层", 15), screen: w("硬件屏幕", 15),
  change: w("改了", 16), blind: w("盲签", 16), approve: w("亲手批准", 17),
};
const t = (x) => f(x);

S.build({
  cam0: "hookA", sub: "从源码到确认，隔着三层",
  grid: { u0: -3600, u1: 7600, v0: -3200, v1: 2800 }, box: [-3200, -2800, 9400, 4800],   // hookA（A 区）→ chequeB / metaphorB / linesB（B 区）
  shown: [], css, html,
  terms: [
    { id: "t0", t: "盲签", d: "看不懂交易内容也只能点确认", at: w("盲签", 16) },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // ===== L0 先给一句准确的说法。镜头右移到 chequeB
      cam(${t(LS[0])}, "chequeB", 1.9);
      // ===== L1 从源码到你按下确认，有三层常被忽略。主角支票立起 + 三个空标签位
      grow("hq", ${t(LS[1] + 0.1)}, 0.6);
      [0, 1, 2].forEach((i) => pop("#lq-e" + i, ${t(LS[1] + 0.8)} + i * 0.2, 0.25));
      // ===== L2 第一层，编译器和构建工具
      out("#lq-e0", ${t(LS[2] + 0.2)}); pop("#lq-0", ${t(LS[2] + 0.3)}); bump("#lq-0", ${t(LS[2] + 2.6)}, 1.08, 1);
      // ===== L3 第二层，通信层
      out("#lq-e1", ${t(LS[3] + 0.2)}); pop("#lq-1", ${t(LS[3] + 0.3)}); bump("#lq-1", ${t(LS[3] + 2.2)}, 1.08, 1);
      // ===== L4 第三层，硬件钱包
      out("#lq-e2", ${t(LS[4] + 0.2)}); pop("#lq-2", ${t(LS[4] + 0.3)});
      // ===== L5 打个比方。镜头到 metaphorB
      out("#lq-0, #lq-1, #lq-2", ${t(LS[5] - 0.25)});
      cam(${t(LS[5] - 0.05)}, "metaphorB", 1.3); pop("#lb-meta", ${t(LS[5] + 0.4)});
      // ===== L6 源码审计，像检查支票上的条款。放大镜扫过，条款逐格变绿
      pop("#lb-aud", ${t(LS[6] + 0.1)});
      tl.fromTo("#mvM", { x: -40, y: 10 }, { x: 40, y: -10, duration: 1.6, ease: "sine.inOut", immediateRender: false }, ${t(LS[6] + 0.3)});
      X9.fields(tl, "aq", ${t(LS[6] + 0.4)}, ["filled", "filled", "filled", "filled", "filled"], 0.3);
      // ===== L7 编译器是排版机，出错就少一条限制
      pop("#lb-ts", ${t(TM.ts)}); X32.feed(tl, "ts", ${t(TM.ts + 0.2)}, 1.4);
      grow("tq", ${t(TM.ts + 1.5)}, 0.5); pop("#lb-tq", ${t(Math.max(TM.limit, TM.ts + 2.1))});
      // ===== L8 连接层是跑腿员，半路被换内容
      pop("#lb-run", ${t(TM.runner)});
      tl.to("#mvR", { x: 46, y: 6, duration: 1.4, ease: "power1.inOut" }, ${t(TM.runner + 0.4)});
      X9.field(tl, "rq", ${t(TM.swap)}, 2, "bad"); pop("#lb-rq", ${t(TM.swap + 0.1)});
      // ===== L9 硬件屏幕是验钞机
      out("#lb-aud, #lb-meta", ${t(LS[9])});
      pop("#lb-hw", ${t(TM.hw)}); bump("#hwb-scr", ${t(TM.hw + 0.2)}, 1.08, 1);
      // ===== L10 只显示乱码，前面全白搭
      out("#hwb-scr, #lb-hw", ${t(TM.garble)}); fadeIn("#hwb-scr2", ${t(TM.garble)}); pop("#lb-hw2", ${t(TM.garble + 0.1)});
      fadeIn("#hwb-bad", ${t(TM.garble + 0.4)}); flash("#hwb-bad", ${t(TM.garble + 0.7)}, 2);
      // ===== L11 这个比方有一处不成立
      pop("#lb-no", ${t(LS[11] + 0.2)});
      // ===== L12 攻击芯片是实验室手段，必须拿到设备
      grow("atk", ${t(TM.atk)}); fadeIn("#atk-hand", ${t(TM.dev - 0.3)}, 0.5); pop("#lb-atk", ${t(TM.dev)});
      // ===== L13 两条线并排走。镜头到 linesB，地面两条路线依次画出
      out("#lb-ts, #lb-tq, #lb-run, #lb-rq, #lb-hw2, #lb-no, #lb-atk, #atk-hand", ${t(LS[13] - 0.25)});
      cam(${t(LS[13] - 0.05)}, "linesB", 1.4);
      tl.to("#rtb-r", { attr: { width: ${RTW} }, duration: 1.2, ease: "power1.inOut" }, ${t(LS[13] + 0.8)}); pop("#lb-build", ${t(LS[13] + 1.0)});
      tl.to("#rts-r", { attr: { width: ${RTW} }, duration: 1.2, ease: "power1.inOut" }, ${t(LS[13] + 1.8)}); pop("#lb-sign", ${t(LS[13] + 2.0)});
      // ===== L14 上面一条，代码变成链上字节码，出错时悄无声息
      grow("bsrc", ${t(LS[14] + 0.1)}); grow("tsl", ${t(LS[14] + 0.4)}); grow("bch", ${t(LS[14] + 0.7)});
      X32.feed(tl, "tsl", ${t(TM.bytes)}, 1.2); pop("#lb-bch", ${t(TM.bytes + 0.3)});
      fadeIn("#bch-red", ${t(TM.quiet)}, 0.4); pop("#lb-quiet", ${t(TM.quiet + 0.3)});
      // ===== L15 下面一条，网页或社交卡片，经过连接层，到达硬件屏幕
      grow("bbrw", ${t(LS[15] + 0.1)}); grow("bph", ${t(LS[15] + 0.35)}); pop("#lb-brw", ${t(LS[15] + 0.6)});
      grow("brpc", ${t(TM.conn)}); pop("#lb-rpc", ${t(TM.conn + 0.2)});
      grow("hwl", ${t(TM.screen)}); grow("usr", ${t(TM.screen + 0.3)});
      fadeIn("#mvQ", ${t(TM.screen + 0.6)}, 0.4);
      // ===== L16 只要有一环改了交易参数，而屏幕又只能盲签（关键画面前半）
      tl.to("#mvQ", { x: ${f(q1x - q0x)}, y: ${f(q1y - q0y)}, duration: 0.9, ease: "power1.inOut" }, ${t(LS[16])});
      X9.field(tl, "rq2", ${t(TM.change)}, 2, "bad"); X9.amt(tl, "rq2", ${t(TM.change)}, "9,999"); pop("#lb-swap", ${t(TM.change + 0.1)});
      tl.to("#mvQ", { x: ${f(q2x - q0x)}, y: ${f(q2y - q0y)}, duration: 0.9, ease: "power1.inOut" }, ${t(TM.change + 0.8)});
      pop("#lb-blind", ${t(TM.blind)}); bump("#hwl-scr", ${t(TM.blind + 0.1)}, 1.1, 1);
      // ===== L17 芯片再安全，也拦不住用户亲手批准（关键画面后半）
      fadeIn("#hwl-chip", ${t(LS[17] + 0.1)}, 0.4); pop("#lb-chip", ${t(LS[17] + 0.3)});
      bump("#hwl-btn-0", ${t(TM.approve - 0.2)}, 1.25, 1); pop("#lb-ok", ${t(TM.approve)});
      fadeIn("#rq2-bad", ${t(TM.approve + 0.3)}, 0.3); flash("#rq2-bad", ${t(TM.approve + 0.6)}, 2);
`,
});
