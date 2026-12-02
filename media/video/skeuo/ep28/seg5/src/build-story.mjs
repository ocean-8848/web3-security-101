// ep28/seg5「⑤ 验钞机屏幕」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.socialD（BRIEF）。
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
import * as E2 from "../../../ep02/kit-ext/objects-ext.mjs";
import * as E7 from "../../../ep07/kit-ext/objects-ext.mjs";
import * as E9 from "../../../ep09/kit-ext/objects-ext.mjs";
import * as E14 from "../../../ep14/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";
// starts on CAMS.socialD (seg4 end) → L0 supplyE → L5 chipE → L15 screenE; ends static on CAMS.screenE

const S = segInit(import.meta.url, { cams: L.CAMS, ext: [E2, E7, E9, E14, X] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// segment-local extra spots (E zone, screen corner; same SCREEN-offset convention as layout.mjs)
const eZ = (Xs, Ys, extra = {}) => ({ u: Math.round(L.U_E + 0.8192 * Xs - 1.1472 * Ys), v: Math.round(0.5736 * Xs + 1.6383 * Ys), ...extra });
const E_IFACE = eZ(340, 100);                       // stack of kit doc "接口定义" (doesn't fit into the device)
const E_FAKE = eZ(1200, -40, { scale: 0.35 });      // small red kit browserWin "被劫持的前端" (wrap 0.35)

// wrap helper for objects without opts.scale (SEGBASE 常见坑 1)
const scaleAnchors = (key, gx, gy, k) => {
  const sc = (p) => [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k];
  for (const [n, p] of Object.entries(A[key])) if (Array.isArray(p) && typeof p[0] === "number") A[key][n] = sc(p);
};
const wput = (key, o, r, { k = o.scale ?? 1, dy = 0, hide = false, grow = false } = {}) => {
  const [gx, gy] = at(o);
  put(key, o, r, dy, { grow, wrap: (svg) => `<g id="${key}-w"${hide ? ` opacity="0"` : ""}><g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g></g>` });
  scaleAnchors(key, gx, gy, k);
};

// ---------------------------------------------------------------- 世界物件
// D social corner (seg4 end frame, visible during the first 2 s)
L.D_PHONES.forEach((q, i) => wput("sph" + i, q, O.phone(q, { id: "sph" + i })));
wput("act", L.D_ACTION, O.rack(L.D_ACTION, { id: "act", tag: "Action 后端" }));
put("reg", L.D_REGISTRY, O.doc(L.D_REGISTRY, { id: "reg", title: "白名单注册表", standing: true }));
put("sim", L.D_SIM, E14.gradingMachine(L.D_SIM, { id: "sim", scale: L.D_SIM.scale, title: "交易模拟", lamp: "red", screen: "清空钱包" }));

// E zone tag (native ground plate)
{
  const o = L.E_TAG, c = (du, dv) => at({ u: o.u + du, v: o.v + dv }).join(",");
  add(o, `<polygon points="${c(-150, -45)} ${c(150, -45)} ${c(150, 45)} ${c(-150, 45)}" fill="#e6dfd2" stroke="#b9ae9c" stroke-width="2"/>`, -40);
}

// supply corner
put("hwchip", L.E_HW_SUP, X.chipBoard(L.E_HW_SUP, { id: "hwchip", kind: "mcu", scale: 0.45 }), -2);
wput("hws", L.E_HW_SUP, O.hwWallet(L.E_HW_SUP, { id: "hws", screenText: "OK",
  screen2: `<rect x="0" y="0" width="70" height="40" fill="#3a0f0f"/><text x="35" y="27" font-size="16" text-anchor="middle" fill="#ff8a80">固件</text>` }));
{
  const [gx, gy] = at(L.E_PARCEL);
  put("pcl", L.E_PARCEL, E7.parcel(L.E_PARCEL, { id: "pcl", scale: L.E_PARCEL.scale }), 0, { wrap: (svg) => `<g id="pcl-mv" opacity="0">${svg}</g>` });
}
put("pre", L.E_PRESEED, O.doc(L.E_PRESEED, { id: "pre", title: "助记词", lines: ["预置"], w: 90, h: 60 }), 0, { wrap: (svg) => `<g id="pre-g" opacity="0">${svg}</g>` });
{
  const [x, y] = A.pre.center;
  add(L.E_PRESEED, S.hid("pre-x", `<path d="M${x - 34},${y - 24} L${x + 34},${y + 24} M${x + 34},${y - 24} L${x - 34},${y + 24}" stroke="#e0453a" stroke-width="7" stroke-linecap="round"/>`), 5);
}
put("prf", L.E_PROOF, E2.proofCard(L.E_PROOF, { id: "prf", text: "真伪证明" }), 0, { grow: true });
wput("mn", L.E_MNEMONIC, E2.mnemonicPlate(L.E_MNEMONIC, { id: "mn", filled: false, title: "助记词" }));

// chip corner
put("mcu", L.E_MCU, X.chipBoard(L.E_MCU, { id: "mcu", kind: "mcu", probe: true, label: "MCU" }));
put("se", L.E_SE, X.chipBoard(L.E_SE, { id: "se", kind: "se", label: "SE" }));
wput("hg", L.E_HOUR, O.hourglass(L.E_HOUR, { id: "hg" }));
wput("jar", L.E_JAR, E2.seedJar(L.E_JAR, { id: "jar", label: "种子" }));
// power trace overlay on the scope (L11) + flat trace (L12) + leaked bits
{
  const [sx, sy] = A.mcu.screen;
  let d = `M${sx - 24},${sy}`; for (let i = 1; i <= 16; i++) d += ` L${sx - 24 + i * 3},${sy + (i % 2 ? -9 : 7) * (0.5 + (i * 7 % 5) / 5)}`;
  add(L.E_MCU, S.hid("pw", `<rect x="${sx - 28}" y="${sy - 16}" width="56" height="32" fill="#10232a"/><path d="${d}" fill="none" stroke="#e0453a" stroke-width="2.2"/>`), 300);
  add(L.E_MCU, S.hid("pw-flat", `<rect x="${sx - 28}" y="${sy - 16}" width="56" height="32" fill="#10232a"/><path d="M${sx - 24},${sy} L${sx + 24},${sy}" stroke="#1f9d55" stroke-width="2.4"/>`), 301);
  for (let i = 0; i < 6; i++) add(L.E_MCU, S.hid("bit" + i, `<rect x="${sx - 33 + i * 11}" y="${sy + 26}" width="8" height="8" rx="1.5" fill="${i % 2 ? "#1c1c1c" : "#e0453a"}"/>`), 302);
}
{
  const [cx, cy] = A.se.chip;
  add(L.E_SE, S.hid("se-glow", `<ellipse cx="${cx}" cy="${cy}" rx="46" ry="26" fill="#1f9d55" fill-opacity="0.18" stroke="#1f9d55" stroke-width="3" stroke-dasharray="7 5"/>`), 200);
}

// passphrase corner
put("tree", L.E_TREE, E2.deriveTree(L.E_TREE, { id: "tree", n: 3, scale: L.E_TREE.scale }));
wput("pass", L.E_PASS, O.padlock(L.E_PASS, { id: "pass" }), { hide: true });
{
  const [px, py] = A.pass.center, [rx, ry] = A.tree.root, [jx, jy] = A.jar.seed;
  add(L.E_TREE, S.hid("pass-ln", `<path d="M${px},${py} L${rx},${ry}" stroke="#1f9d55" stroke-width="4" stroke-dasharray="10 7" fill="none"/>`), 50);
  add(L.E_TREE, S.hid("seed-ln", `<path d="M${jx},${jy} Q${(jx + rx) / 2},${Math.min(jy, ry) - 60} ${rx},${ry}" stroke="#e0453a" stroke-width="4" stroke-dasharray="10 7" fill="none"/>`), 51);
}

// screen corner
const hexScr = `<rect x="0" y="0" width="70" height="40" fill="#0f2a33"/><text x="35" y="25" font-size="11" text-anchor="middle" fill="#9ad9ee" font-family="monospace">0x095e…</text>`;
const readScr = `<rect x="0" y="0" width="70" height="40" fill="#0f2a33"/><text x="35" y="12" font-size="9" text-anchor="middle" fill="#8ee6b0">授权</text><text x="35" y="23" font-size="9" text-anchor="middle" fill="#8ee6b0">500 USDC</text><text x="35" y="34" font-size="8" text-anchor="middle" fill="#8ee6b0">Router</text>`;
put("hw", L.E_HW, O.hwWallet(L.E_HW, { id: "hw", screen: hexScr, screen2: readScr }));
put("desc", L.E_DESC, O.doc(L.E_DESC, { id: "desc", title: "ERC-7730", lines: ["JSON", "描述符"], standing: true }), 0, { grow: true });
wput("seal", L.E_SEAL, O.seal(L.E_SEAL, { id: "seal", text: "注册表", markText: "签名", stamped: false }), { grow: true });
put("chq", L.E_CHEQUE, E9.cheque(L.E_CHEQUE, { id: "chq", scale: L.E_CHEQUE.scale, title: "交易", amount: "500",
  labels: ["动作", "数量", "对象", "链 ID", "nonce"], vals: ["授权", "500", "Router", "1", "#7"], fields: ["blank", "blank", "blank", "filled", "filled"] }));
put("ifc", E_IFACE, O.doc(E_IFACE, { id: "ifc", title: "接口定义", lines: ["approve", "swap", "permit"], w: 110, h: 70 }), 0,
  { wrap: (svg) => `<g id="ifc-g" opacity="0"><g transform="translate(-14,10)" opacity="0.6">${svg.replaceAll('id="', 'id="ifb-')}</g>${svg}</g>` });
wput("fk", E_FAKE, O.browserWin(E_FAKE, { id: "fk", title: "前端", state: "attacker" }), { hide: true });
{
  const [x, y] = A.hw.screen;
  add(L.E_HW, S.hid("hex-box", `<rect x="${x - 70}" y="${y - 42}" width="140" height="84" rx="8" fill="none" stroke="#e0453a" stroke-width="4" stroke-dasharray="10 7"/>`), 80);
}

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
lb("lb-tag", up(A.prf.top, 90), "验钞实验室", "lab-ink");
lb("lb-chip", up(A.hwchip.top, 70), "内部芯片", "lab-cs lab-sm");
lb("lb-pcl", up(A.pcl.top, 14), "快递", "lab-ink lab-sm");
lb("lb-open", up(A.pcl.top, 14), "被拆封", "lab-rs lab-sm");
lb("lb-pre", up(A.pre.top, 30), "预置助记词卡", "lab-r lab-sm");
lb("lb-prf", up(A.prf.top, 8), "真伪证明", "lab-gs lab-sm");
lb("lb-mn", up(A.mn.top, 8), "现场生成", "lab-gs lab-sm");
lb("lb-mcu", up(A.mcu.top, 40), "普通微控制器", "lab-ink lab-sm");
lb("lb-se", [A.se.ground[0], A.se.ground[1] + 30], "安全芯片", "lab-cs lab-sm", "t");
lb("lb-flash", up(A.mcu.chip, 30), "私钥 · 闪存", "lab-rs lab-sm", "r");
lb("lb-pin", up(A.jar.top, 8), "弱 PIN → 离线破解", "lab-r lab-sm");
lb("lb-hg", up(A.hg.top, 8), "15 分钟", "lab-r lab-sm");
lb("lb-side", up(A.mcu.screen, 60), "侧信道", "lab-rs lab-sm");
lb("lb-m0", [A.se.ground[0] + 90, A.se.ground[1] - 70], "随机掩码", "lab-gs lab-sm", "l");
lb("lb-m1", [A.se.ground[0] + 90, A.se.ground[1] - 20], "恒定时间", "lab-gs lab-sm", "l");
lb("lb-m2", [A.se.ground[0] + 90, A.se.ground[1] + 30], "防护网格", "lab-gs lab-sm", "l");
lb("lb-pass", [A.pass.ground[0], A.pass.ground[1] + 20], "Passphrase · 第 25 个词", "lab-gs lab-sm", "t");
lb("lb-addr", up(A.tree.top, 8), "真实地址 ✕", "lab-ink lab-sm");
lb("lb-ifc", [A.ifc.ground[0], A.ifc.ground[1] + 30], "装不下", "lab-ink lab-sm", "t");
lb("lb-hex", up(A.hw.screen, 60), "Data: 0x095ea7b3…", "lab-rs lab-sm");
lb("lb-desc", up(A.desc.top, 8), "ERC-7730 描述符", "lab-cs lab-sm");
lb("lb-seal", up(A.seal.top, 8), "签名 · 注册表", "lab-ink lab-sm");
lb("lb-f0", up(A.hw.screen, 150), "授权", "lab-gs lab-sm");
lb("lb-f1", up(A.hw.screen, 105), "500 USDC", "lab-gs lab-sm");
lb("lb-f2", up(A.hw.screen, 60), "Uniswap Router", "lab-gs lab-sm");
lb("lb-fk", up(A.fk.top, 8), "被劫持的前端", "lab-rs lab-sm");
lb("lb-nomatch", up(A.hw.screen, 60), "字段对不上 ✕", "lab-rs lab-sm", "r");

// ---------------------------------------------------------------- 屏幕层卡片
const C = { x: 60, y: 300, w: 560 };
const card = codeCard("cd", { ...C, head: "ERC-7730 描述符", tag: "示意", mono: true, rows: [
  { html: `"function": "approve(address,uint256)"` },
  { html: `"intent":   "授权"` },
  { html: `"spender"→"授权给" "amount"→"数量"` },
] });
S.curve("cv1", [C.x + C.w + 4, codeRowY(C.y, 1)], S.scr("screenE", up(A.hw.screen, 165)), { color: "#1f9d55" });
S.curve("cv2", [C.x + C.w + 4, codeRowY(C.y, 2)], S.scr("screenE", up(A.hw.screen, 75)), { color: "#1f9d55" });
S.curve("cv-desc", S.scr("screenE", A.desc.center), S.scr("screenE", A.hw.screen), { color: "#1f9d55" });
S.curve("cv-fk", S.scr("screenE", A.fk.center), S.scr("screenE", A.hw.screen), { color: "#e0453a" });
const html = card + evt("ev-kr", `Kraken Security Labs 等 · 研究演示`, { color: "#e0453a" });
const css = "";
if (process.env.SEGDBG) console.log("scr", { hw: S.scr("screenE", A.hw.screen), desc: S.scr("screenE", A.desc.center), fk: S.scr("screenE", A.fk.center), ifc: S.scr("screenE", A.ifc.center), chq: S.scr("screenE", A.chq.center), tree: S.scr("screenE", A.tree.top) });

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {
  base: w("底层", 1), road: w("路上", 2), open: w("拆封", 3), fw: w("恶意固件", 3), pre: w("预置助记词", 3),
  off: w("官方渠道", 4), prf: w("真伪证明", 4), here: w("现场", 4),
  flash: w("闪存", 6), low: w("拉低", 7), skip: w("跳过读保护", 8), exp: w("导出", 8), brute: w("暴力破解", 8),
  demo: w("演示", 9), min: w("分钟", 9), side: w("侧信道", 10), pow: w("功耗", 11), key: w("推出私钥", 11),
  m0: w("随机掩码", 12), m1: w("恒定时间", 12), m2: w("主动防护网格", 12), pass: w("Passphrase", 13),
  ext: w("被提取", 14), noaddr: w("派生不出", 14), ifc: w("接口定义", 16), blind: w("盲签", 17), hex: w("十六进制", 17),
  desc: w("描述符", 18), reg: w("注册表", 19), map: w("映射", 20), amt: w("500", 21), uni: w("Uniswap", 21),
  ver: w("离线验过", 22), each: w("逐个字段", 22), fe: w("前端", 23), fool: w("骗不过", 23),
};
const t = (x) => f(x);

S.build({
  cam0: "socialD", sub: "芯片守私钥，屏幕守意图",
  grid: { u0: 13800, u1: 22000, v0: -1500, v1: 1500 }, box: [10200, -7200, 9200, 4400],   // 按本段镜头覆盖的范围调
  shown: [], css, html,
  terms: [
    { id: "t0", t: "安全芯片", d: "专门防物理提取私钥的独立芯片", at: w("安全芯片", 6) },
    { id: "t1", t: "电压故障注入", d: "瞬间拉低供电让芯片跳过检查", at: w("拉低", 7) },
    { id: "t2", t: "侧信道", d: "从功耗、辐射或耗时推出密钥", at: w("侧信道", 10) },
    { id: "t3", t: "Passphrase", d: "助记词之外另设的密码，派生不同地址", at: w("Passphrase", 13) },
    { id: "t4", t: "ERC-7730", d: "把交易数据显示成可读字段的标准", at: w("ERC-7730", 18) },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // ===== L0 最后是验钞机，硬件钱包。
      cam(${t(LS[0] + 0.1)}, "supplyE", 1.6); pop("#lb-tag", ${t(LS[0] + 1.3)});
      // ===== L1 先说它自己的底层。
      tl.to("#hws-w", { opacity: 0.25, duration: 0.6 }, ${t(TM.base)}); pop("#lb-chip", ${t(TM.base + 0.4)});
      // ===== L2 第一种风险在路上。
      out("#lb-chip", ${t(LS[2] - 0.2)}); tl.to("#hws-w", { opacity: 1, duration: 0.4 }, ${t(LS[2] - 0.2)});
      tl.fromTo("#pcl-mv", { x: -164, y: 57, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 1.0, ease: "power2.out" }, ${t(TM.road - 0.4)}); pop("#lb-pcl", ${t(TM.road + 0.6)});
      // ===== L3 被拆封，刷恶意固件，塞预置助记词卡
      out("#lb-pcl", ${t(TM.open - 0.1)}); X7.parcelLabel(tl, "pcl", ${t(TM.open)}, "red"); pop("#lb-open", ${t(TM.open)});
      fadeIn("#hws-scr2", ${t(TM.fw)}, 0.2); flash("#hws-scr2", ${t(TM.fw + 0.2)}, 3);
      fadeIn("#pre-g", ${t(TM.pre)}, 0.4); pop("#lb-pre", ${t(TM.pre + 0.3)}); pop("#pre-x", ${t(TM.pre + 0.9)});
      // ===== L4 官方渠道，真伪证明，现场生成
      out("#lb-open, #hws-scr2", ${t(TM.off)}); grow("prf", ${t(TM.prf - 0.3)}); pop("#lb-prf", ${t(TM.prf + 0.3)});
      for (let i = 0; i < 12; i++) fadeIn("#mn-w-" + i, ${t(TM.here)} + i * 0.12, 0.15); pop("#lb-mn", ${t(TM.here + 0.4)});
      // ===== L5 第二种风险在芯片里
      out("#lb-tag, #lb-pcl, #lb-pre, #lb-prf, #lb-mn", ${t(LS[5] - 0.2)}); cam(${t(LS[5])}, "chipE", 1.4);
      pop("#lb-mcu", ${t(LS[5] + 1.2)}); pop("#lb-se", ${t(LS[5] + 1.5)});
      // ===== L6 私钥放在闪存里
      pop("#lb-flash", ${t(TM.flash)}); bump("#lb-flash", ${t(TM.flash + 0.5)});
      // ===== L7 拉低供电电压
      out("#lb-flash", ${t(TM.low - 0.3)}); X32.dip(tl, "mcu", ${t(TM.low)});
      // ===== L8 跳过读保护，导出种子，离线破解弱 PIN
      X32.lamp(tl, "mcu", ${t(TM.skip)}, false); X32.leak(tl, "mcu", ${t(TM.exp)});
      KIT.swap(tl, "#jar-seed", "#jar-seed-atk", ${t(TM.exp + 0.9)}, 0.3); pop("#lb-pin", ${t(TM.brute)});
      // ===== L9 Kraken Security Labs 等演示，15 分钟内
      pop("#ev-kr", ${t(TM.demo - 0.6)}); KIT.sand(tl, "hg", ${t(TM.min - 0.4)}, 2.2); pop("#lb-hg", ${t(TM.min - 0.3)});
      // ===== L10 还有侧信道
      out("#ev-kr, #lb-pin, #lb-hg", ${t(LS[10] - 0.1)}); X32.dip(tl, "mcu", ${t(LS[10])}, false); pop("#lb-side", ${t(TM.side)});
      // ===== L11 功耗或电磁辐射推出私钥
      fadeIn("#pw", ${t(TM.pow)}, 0.3); for (let i = 0; i < 6; i++) pop("#bit" + i, ${t(TM.pow + 0.8)} + i * 0.35, 0.2);
      // ===== L12 随机掩码、恒定时间、防护网格
      fadeIn("#se-glow", ${t(LS[12] + 0.3)}, 0.4); pop("#lb-m0", ${t(TM.m0)}); pop("#lb-m1", ${t(TM.m1)}); pop("#lb-m2", ${t(TM.m2)});
      fadeIn("#pw-flat", ${t(TM.m1)}, 0.4); out("#bit0, #bit1, #bit2, #bit3, #bit4, #bit5", ${t(TM.m1)}, 0.4);
      // ===== L13 Passphrase 第 25 个词
      out("#lb-side, #lb-m0, #lb-m1, #lb-m2", ${t(LS[13] - 0.1)});
      tl.fromTo("#pass-w", { y: -50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "back.out(1.6)" }, ${t(TM.pass - 0.3)});
      pop("#lb-pass", ${t(TM.pass + 0.3)}); fadeIn("#pass-ln", ${t(TM.pass + 0.6)}, 0.4);
      // ===== L14 没有它派生不出真实地址
      fadeIn("#seed-ln", ${t(TM.ext)}, 0.5); out("#pass-ln", ${t(TM.ext)}, 0.3);
      [0, 1, 2].forEach((i) => tl.to("#tree-key-" + i, { opacity: 0.2, duration: 0.4 }, ${t(TM.noaddr)} + i * 0.15)); pop("#lb-addr", ${t(TM.noaddr + 0.4)});
      // ===== L15 再说屏幕
      out("#lb-mcu, #lb-se, #lb-pass, #lb-addr, #seed-ln", ${t(LS[15] - 0.2)}); cam(${t(LS[15])}, "screenE", 1.4);
      // ===== L16 装不下接口定义
      fadeIn("#ifc-g", ${t(TM.ifc - 0.6)}, 0.4); tl.to("#ifc-g", { x: 40, y: -14, duration: 0.4, ease: "power2.out" }, ${t(TM.ifc + 0.2)});
      tl.to("#ifc-g", { x: 0, y: 0, opacity: 0.45, duration: 0.4, ease: "power2.in" }, ${t(TM.ifc + 0.7)}); pop("#lb-ifc", ${t(TM.ifc + 0.8)});
      // ===== L17 盲签，十六进制
      out("#lb-ifc", ${t(TM.blind - 0.2)}); pop("#lb-hex", ${t(TM.hex - 0.3)}); fadeIn("#hex-box", ${t(TM.hex - 0.3)}, 0.3); bump("#hw-scr", ${t(TM.hex + 0.2)}, 1.08, 2);
      // ===== L18 ERC-7730 JSON 描述符；代码卡 D
      grow("desc", ${t(LS[18] + 0.2)}); pop("#lb-desc", ${t(LS[18] + 0.7)}); pop("#cd", ${t(TM.desc - 0.4)});
      // ===== L19 协议方发布，签名或注册表审核
      grow("seal", ${t(LS[19] + 0.2)}); KIT.stamp(tl, "seal", ${t(TM.reg - 0.4)}); pop("#lb-seal", ${t(TM.reg)});
      // ===== L20 函数和字段映射成可读意图
      hot("#cd-r1", ${t(TM.map - 0.4)}, "#d8f3e2"); draw("cv1", ${t(TM.map)}); hot("#cd-r2", ${t(TM.map + 0.5)}, "#d8f3e2"); draw("cv2", ${t(TM.map + 0.6)});
      // ===== L21 授权 500 USDC 给 Uniswap Router（关键画面前半）
      out("#lb-hex, #hex-box", ${t(LS[21] + 0.2)}); KIT.swap(tl, "#hw-scr", "#hw-scr2", ${t(LS[21] + 0.3)}, 0.4);
      pop("#lb-f0", ${t(LS[21] + 0.4)}); pop("#lb-f1", ${t(TM.amt)}); pop("#lb-f2", ${t(TM.uni)});
      // ===== L22 离线验签，逐个字段显示，支票同步（关键画面后半）
      out("#cd, #cv1, #cv2", ${t(LS[22] - 0.2)}); draw("cv-desc", ${t(TM.ver)});
      ["#lb-f0", "#lb-f1", "#lb-f2"].forEach((s, i) => bump(s, ${t(TM.each)} + i * 0.45, 1.12, 1));
      X9.fields(tl, "chq", ${t(TM.each)}, ["filled", "filled", "filled", null, null], 0.45);
      // ===== L23 被劫持的前端骗不过这块屏幕
      out("#cv-desc", ${t(LS[23] - 0.1)}); fadeIn("#fk-w", ${t(TM.fe - 0.3)}, 0.4); pop("#lb-fk", ${t(TM.fe)}); draw("cv-fk", ${t(TM.fe + 0.3)}, 0.5);
      out("#lb-f2", ${t(TM.fool - 0.1)}, 0.2); pop("#lb-nomatch", ${t(TM.fool)}); out("#cv-fk", ${t(TM.fool + 0.7)}, 0.3);
`,
});
