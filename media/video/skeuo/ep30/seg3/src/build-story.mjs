// ep30/seg3「③ 密文与证明」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.fixB（BRIEF）。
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
import * as E2 from "../../../ep02/kit-ext/objects-ext.mjs";
import * as E3 from "../../../ep03/kit-ext/objects-ext.mjs";
import * as E5 from "../../../ep05/kit-ext/objects-ext.mjs";
import * as E7 from "../../../ep07/kit-ext/objects-ext.mjs";
import * as E14 from "../../../ep14/kit-ext/objects-ext.mjs";
import * as E16 from "../../../ep16/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";
// ends static on CAMS.proofC

const MIDBOX = [300, 300, 1620, 860];
// 段内镜头：boxC 加上背后的焊缝环 ②（L2 信封沿管子飞进焊缝环时看得到）
const boxC2 = L.fit([...L.R.box, L.rect(L.SEAMS.C, "seam")], MIDBOX);
const S = segInit(import.meta.url, { cams: { ...L.CAMS, boxC2 }, ext: [X, E1, E3, E7, E14, E16] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// ---------------------------------------------------------------- 世界物件（put(key, 位置, 物件(位置, { id: key }))）
/** 不支持 opts.scale 的物件：绕地面点包一层缩放，并换算 anchors */
const wput = (key, o, r, k, dy = 0, pre = "", post = "") => {
  const [gx, gy] = at(o);
  put(key, o, r, dy, { wrap: (svg) => `${pre}<g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g>${post}` });
  for (const n of Object.keys(A[key] || {})) {
    const p = A[key][n];
    if (Array.isArray(p) && p.length === 2 && typeof p[0] === "number") A[key][n] = [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k];
  }
};
// B 修复角（开场 = seg2 末帧）
put("mag", L.B_MAG, O.magnifier(L.B_MAG, { id: "mag" }));
wput("msig", L.B_MSIG, E5.thresholdMeter(L.B_MSIG, { id: "msig", level: 2, th: 2, max: 3 }), 0.5);
wput("tlock", L.B_TLOCK, E1.timeLock(L.B_TLOCK, { id: "tlock" }), 0.5);
wput("sim", L.B_SIM, O.checkpoint(L.B_SIM, { id: "sim", n: "✓" }), 0.5);
// C 背后链段 + 焊缝环 ② + 区牌
wput("chC", L.CHAINS.C, O.chain(L.CHAINS.C, { id: "chC", n: 3, labels: ["#1", "#2", "#3"] }), 0.5);
put("pbox", L.PIPES.C.o, E1.pipe(L.PIPES.C.o, { id: "pbox", pts: L.PIPES.C.pts }));
const SP = Wp(L.SEAMS.C.u, L.SEAMS.C.v, 40);
const ring = (gid, col, dash, op) => `<g id="${gid}"${op ? "" : ' opacity="0"'}><ellipse cx="${SP[0]}" cy="${SP[1]}" rx="34" ry="34" fill="none" stroke="${col}" stroke-width="7"${dash ? ' stroke-dasharray="10 7"' : ""}/></g>`;
add(L.SEAMS.C, ring("seam-n", "#2aa3c9", false, true) + ring("seam-r", "#e0453a", true, false) + ring("seam-g", "#1f9d55", false, false)
  + `<g><rect x="${SP[0] + 44}" y="${SP[1] - 16}" width="56" height="30" rx="6" fill="#fffdf8" stroke="#2aa3c9" stroke-width="2"/><text x="${SP[0] + 72}" y="${SP[1] + 6}" text-anchor="middle" font-size="18" font-weight="800" fill="#1c1c1c">接缝</text></g>`, 6);
{ const [x, y] = Wp(L.C_TAG.u, L.C_TAG.v, 0);
  add(L.C_TAG, `<g><rect x="${x - 110}" y="${y - 24}" width="220" height="50" rx="10" fill="#fffdf8" stroke="#2aa3c9" stroke-width="2.5"/><text x="${x}" y="${y + 10}" text-anchor="middle" font-size="26" font-weight="900" fill="#1c1c1c">C · 暗箱机房</text></g>`, -400); }
// C 手套箱角
put("box", L.C_BOX, X.gloveBox(L.C_BOX, { id: "box" }));
L.C_ENVS.forEach((o, i) => put(`e${i}`, o, O.envelope(o, { id: `e${i}`, scale: 0.6 }), 0, { wrap: (svg) => `<g id="mv-e${i}"${i === 2 ? ' opacity="0"' : ""}>${svg}</g>` }));
put("acl", L.C_ACL, O.doc(L.C_ACL, { id: "acl", standing: true, title: "访问控制列表", lines: [] }));
{ const q = L.rect(L.C_ACL, "docStanding");
  add(L.C_ACL, S.hid("acl-bad", `<rect x="${q[0] - 8}" y="${q[1] - 8}" width="${q[2] - q[0] + 16}" height="${q[3] - q[1] + 16}" rx="6" fill="none" stroke="#e0453a" stroke-width="4" stroke-dasharray="12 8"/>`), 30); }
put("snoop", L.C_SNOOP, O.person(L.C_SNOOP, { id: "snoop", role: "attacker", scale: 0.4 }), 0, { grow: true });
// C 分支角
put("fork", L.C_FORK, E16.forkSwitch(L.C_FORK, { id: "fork", scale: 0.6, labels: ["够", "不够"] }));
put("pp", L.C_PIPE, E1.pipe(L.C_PIPE, { id: "pp", pts: [[0, 0, 30], [160, 0, 30]], flowColor: "#1f9d55" }));
put("gas", L.C_GAS, E3.gasGauge(L.C_GAS, { id: "gas", scale: 0.6, value: 0.5, label: "Gas" }));
// C 解密角
L.C_KMS.forEach((o, i) => wput(`kms${i}`, o, O.rack(o, { id: `kms${i}`, tag: `KMS${i + 1}` }), 0.4));
{ const qs = L.C_KMS.map((o) => L.rect(o, "rack")), x0 = Math.min(...qs.map((q) => q[0])) - 14, y0 = Math.min(...qs.map((q) => q[1])) - 14,
    x1 = Math.max(...qs.map((q) => q[2])) + 14, y1 = Math.max(...qs.map((q) => q[3])) + 14;
  add(L.C_KMS[2], S.hid("kms-bad", `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="10" fill="none" stroke="#e0453a" stroke-width="4" stroke-dasharray="12 8"/>`), 60); }
wput("gate", L.C_GATE, O.checkpoint(L.C_GATE, { id: "gate", n: "网关" }), 0.5);
L.C_TAGS.forEach((o, i) => put(`tg${i}`, o, E7.returnTag(o, { id: `tg${i}`, scale: 0.8, face: "ok" }), 0, { wrap: (svg) => S.hid(`tgw${i}`, svg) }));
// C 证明角
wput("hc", L.C_HCHAIN, O.chain(L.C_HCHAIN, { id: "hc", n: 3, labels: ["高度 100", "200", "300"] }), 0.4);
put("prf", L.C_PROOF, E2.proofCard(L.C_PROOF, { id: "prf" }));
put("gm", L.C_GRADER, E14.gradingMachine(L.C_GRADER, { id: "gm", scale: 0.5, title: "链上验证" }));
wput("m0", L.C_MODELS[0], E3.contractMachine(L.C_MODELS[0], { id: "m0", name: "官方", tone: "light" }), 0.45);
wput("m1", L.C_MODELS[1], E3.contractMachine(L.C_MODELS[1], { id: "m1", name: "假", state: "attacker" }), 0.45);
put("wh", L.C_WHASH, O.doc(L.C_WHASH, { id: "wh", standing: true, title: "权重哈希", lines: ["0x9f3a…c2"], w: 150, h: 160 }));
wput("hg", L.C_HOUR, O.hourglass(L.C_HOUR, { id: "hg" }), 0.5);

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
lb("lb-box", up(A.box.top, 8), "FHE 手套箱", "lab-cs");
lb("lb-ops", up(A.box.top, 60), "+ − ≥（对密文）", "lab-ink lab-sm");
lb("lb-e0", [A.e0.center[0] - 52, A.e0.center[1]], "余额", "lab-cs lab-sm", "r");
lb("lb-e1", [A.e1.center[0] + 52, A.e1.center[1]], "出价", "lab-cs lab-sm", "l");
lb("lb-notsafe", up(A.box.top, 60), "密文 ≠ 安全", "lab-rs");
lb("lb-demo", up(A.box.top, 64), "示例 · 隐私借贷", "lab-ink lab-sm");
lb("lb-aclbad", up(A.acl.top, 14), "未配置", "lab-rs lab-sm");
lb("lb-view", up(A.snoop.top, 6), "视图接口", "lab-r lab-sm");
lb("lb-paper", up(A.box.hatch, 26), "别人的出价", "lab-rs");
lb("lb-r1", up(A.acl.top, 96), "读：本人", "lab-g lab-sm");
lb("lb-r2", up(A.acl.top, 14), "解密：本人 · 合约", "lab-g lab-sm");
lb("lb-fork", up(A.fork.top, 8), "按密文分支", "lab-rs lab-sm");
lb("lb-leak", [A.gas.ground[0], A.gas.ground[1] + 14], "大小泄露", "lab-rs lab-sm", "t");
lb("lb-same2", [A.gas.ground[0], A.gas.ground[1] + 14], "两次一样", "lab-gs lab-sm", "t");
lb("lb-pipe", up(A.pp.mid ?? A.pp.center, 34), "无分支选择", "lab-gs lab-sm");
lb("lb-zero", A.pp.end, "转出 密文 0", "lab-cs lab-sm", "l");
lb("lb-kms", up(A.kms1.top, 10), "门限网络", "lab-cs");
lb("lb-cb", up(A.tg0.top, 6), "异步回调", "lab-cs lab-sm");
lb("lb-used", up(A.tg1.top, 6), "已用", "lab-rs lab-sm");
lb("lb-replay", up(A.gate.top, 8), "重放 · 拦下", "lab-gs lab-sm");
L.C_KMS.forEach((_, i) => lb(`lb-one${i}`, A[`kms${i}`].center, "同一家", "lab-rs lab-sm", "c"));
lb("lb-fake", up(A.kms1.top, 10), "伪隐私", "lab-rs");
lb("lb-vc", up(A.prf.top, 12), "可验证计算 · 同样的接缝", "lab-cs");
lb("lb-hc", up(A.hc.top, 6), "历史区块", "lab-cs lab-sm");
lb("lb-f0", up(A.prf.top, 92), "区块高度 ?", "lab-r lab-sm");
lb("lb-f1", up(A.prf.top, 52), "合约地址 ?", "lab-r lab-sm");
lb("lb-f2", up(A.prf.top, 12), "链 ID ?", "lab-r lab-sm");
lb("lb-old", up(A.hc.top, 6), "旧块冒充最新", "lab-rs lab-sm");
lb("lb-m0", up(A.m0.top, 6), "官方模型", "lab-cs lab-sm");
lb("lb-m1", up(A.m1.top, 6), "假模型", "lab-rs lab-sm");
lb("lb-wh0", up(A.wh.top, 6), "不在公开输入", "lab-rs lab-sm");
lb("lb-wh1", up(A.wh.top, 6), "放进公开输入", "lab-gs lab-sm");
lb("lb-hour", up(A.hg.top, 6), "挑战期", "lab-cs lab-sm");
lb("lb-short", up(A.hg.top, 6), "挑战期太短", "lab-rs lab-sm");
lb("lb-n0", up(A.m0.top, 6), "0.3001", "lab-ink lab-sm");
lb("lb-n1", up(A.m1.top, 6), "0.3002", "lab-ink lab-sm");
lb("lb-inv", up(A.gm.top, 8), "无效挑战", "lab-rs lab-sm");

// ---------------------------------------------------------------- 屏幕层卡片
const CB = { x: 560, y: 110, w: 940 }, CA = { x: 600, y: 116, w: 900 };
const cardB = codeCard("cb", { ...CB, head: "分支 vs 选择", tag: gtag("示意"), mono: true, rows: [
  { html: "require(decrypt(balance &gt;= amount)); <span style=\"color:#8a857a\">// 不够就回滚</span>", chip: "泄露", chipCls: "x" },
  { html: "TFHE.select(ok, amount, 0) <span style=\"color:#8a857a\">// 不够转密文 0</span>", chip: "无分支", chipCls: "ok" }] });
const cardA = codeCard("ca", { ...CA, head: "解密回调", tag: gtag("示意"), mono: true, rows: [
  { html: "require(msg.sender == kmsGateway, \"only gateway\");" },
  { html: "require(!processedRequests[requestId], \"replayed\");" },
  { html: "processedRequests[requestId] = true;" }] });
S.curve("cvB0", [CB.x + CB.w + 4, codeRowY(CB.y, 0)], S.scr("branchC", A.fork.top), { color: "#e0453a" });
S.curve("cvB1", [CB.x + CB.w + 4, codeRowY(CB.y, 1)], S.scr("branchC", A.pp.mid ?? A.pp.center), { color: "#1f9d55" });
S.curve("cvA0", [CA.x + CA.w + 4, codeRowY(CA.y, 0)], S.scr("kmsC", A.gate.top), { color: "#e0453a" });
S.curve("cvA1", [CA.x + CA.w + 4, codeRowY(CA.y, 1)], S.scr("kmsC", A.tg0.top), { color: "#e0453a" });
const html = cardB + cardA;
const css = "";

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const d2 = (a, b) => [Math.round(b[0] - a[0]), Math.round(b[1] - a[1])];
const MV = { in0: d2(at(L.C_ENVS[0]), A.box.center), in1: d2(at(L.C_ENVS[1]), A.box.center), out2: d2(at(L.C_ENVS[2]), A.box.hatch),
  s0: d2(at(L.C_ENVS[0]), SP), s1: d2(at(L.C_ENVS[1]), SP), s2: d2(at(L.C_ENVS[2]), SP) };
const TM = {};
const t = (x) => f(x);

S.build({
  cam0: "fixB", sub: "密文不等于安全",
  grid: { u0: 1600, u1: 8400, v0: -1800, v1: 1800 }, box: [200, -3600, 7900, 4000],   // B 修复角 → C 全区
  shown: [], css, html,
  terms: [
    { id: "t0", t: "全同态加密", d: "不解密也能直接计算密文的技术", at: w("全同态加密", 1) },
    { id: "t1", t: "密文句柄", d: "链上指向某段密文的编号", at: w("密文句柄", 5) },
    { id: "t2", t: "Gas", d: "链上执行计算要付的费用", at: w("Gas", 10) },
    { id: "t3", t: "门限网络", d: "多个节点合作才能完成解密", at: w("门限网络", 13) },
    { id: "t4", t: "协处理器", d: "替合约在链下做重计算的服务", at: w("协处理器", 18) },
    { id: "t5", t: "零知识证明", d: "不暴露内容也能证明计算正确", at: w("零知识证明", 18) },
    { id: "t6", t: "zkML", d: "用零知识证明验证 AI 推理", at: w("zkML", 20) },
    { id: "t7", t: "opML", d: "先交 AI 结果，留期供人挑战", at: w("opML", 22) },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      const mv = (sel, t, x, y, op, d) => tl.to(sel, { x: x, y: y, opacity: op, duration: d || 0.9, ease: "power2.inOut" }, t);
      // ===== L0 再看隐私计算。
      cam(${t(LS[0])}, "boxC2", 2.0); pop("#lb-box", ${t(LS[0] + 1.6)});
      // ===== L1 全同态加密，简称 FHE，能让合约直接对密文做加减和比较。
      out("#lb-box", ${t(LS[1] + 0.5)}); pop("#lb-ops", ${t(LS[1] + 0.8)});
      mv("#mv-e0", ${t(LS[1] + 0.8)}, ${MV.in0[0]}, ${MV.in0[1]}, 0); mv("#mv-e1", ${t(LS[1] + 1.1)}, ${MV.in1[0]}, ${MV.in1[1]}, 0);
      X33.gloves(tl, "box", ${t(LS[1] + 1.8)}, 2.4, 3);
      tl.fromTo("#mv-e2", { x: ${MV.out2[0]}, y: ${MV.out2[1]}, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.9, ease: "power2.out", immediateRender: false }, ${t(LS[1] + 4.4)});
      // ===== L2 余额和出价，都可以加密之后放上链。
      out("#lb-ops", ${t(LS[2] - 0.2)});
      tl.fromTo("#mv-e0, #mv-e1", { x: 0, y: 0, opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, ${t(LS[2])});
      pop("#lb-e0", ${t(LS[2] + 0.2)}); pop("#lb-e1", ${t(LS[2] + 0.5)});
      out("#lb-e0, #lb-e1", ${t(LS[2] + 1.8)});
      mv("#mv-e0", ${t(LS[2] + 2.0)}, ${MV.s0[0]}, ${MV.s0[1]}, 0, 1.2); mv("#mv-e1", ${t(LS[2] + 2.15)}, ${MV.s1[0]}, ${MV.s1[1]}, 0, 1.2);
      mv("#mv-e2", ${t(LS[2] + 2.3)}, ${MV.s2[0]}, ${MV.s2[1]}, 0, 1.2); bump("#seam-n", ${t(LS[2] + 3.2)}, 1.15, 1);
      // ===== L3 可密文，不等于绝对安全。
      pop("#lb-notsafe", ${t(LS[3] + 0.3)}); out("#lb-notsafe", ${t(LS[4] - 0.2)});
      // ===== L4 设想一个隐私借贷协议。
      pop("#lb-demo", ${t(LS[4] + 0.2)});
      // ===== L5 它忘了给中间结果的密文句柄，配一张访问控制列表。
      fadeIn("#acl-bad", ${t(w("访问控制列表", 5))}); pop("#lb-aclbad", ${t(w("访问控制列表", 5) + 0.2)});
      X33.hatch(tl, "box", ${t(LS[6] - 0.9)}, true); X33.hatchBad(tl, "box", ${t(LS[6] - 0.6)}, true);
      // ===== L6 有人调用一次视图接口，解密网络就把别人的出价解了出来。
      grow("snoop", ${t(LS[6] + 0.2)}); pop("#lb-view", ${t(LS[6] + 0.9)});
      X33.lamp(tl, "box", ${t(LS[6] + 2.4)}, "red"); pop("#lb-paper", ${t(LS[6] + 3.2)});
      out("#seam-n", ${t(LS[6] + 3.4)}); fadeIn("#seam-r", ${t(LS[6] + 3.4)}); flash("#seam-r", ${t(LS[6] + 3.7)}, 3);
      // ===== L7 所以每个密文句柄，谁能读，谁能请求解密，都要写明。
      out("#lb-demo, #lb-paper, #lb-view, #lb-aclbad", ${t(LS[7] - 0.2)});
      out("#acl-bad", ${t(LS[7] + 0.8)}); pop("#lb-r1", ${t(LS[7] + 1.6)}); pop("#lb-r2", ${t(LS[7] + 2.6)});
      X33.hatch(tl, "box", ${t(LS[7] + 3.4)}, false); X33.hatchBad(tl, "box", ${t(LS[7] + 3.4)}, false); X33.lamp(tl, "box", ${t(LS[7] + 3.6)}, "green");
      out("#snoop", ${t(LS[7] + 3.6)}, 0.4); out("#seam-r", ${t(LS[7] + 3.9)}); fadeIn("#seam-g", ${t(LS[7] + 3.9)});
      // ===== L8 第二个坑，是分支。
      out("#lb-r1, #lb-r2", ${t(LS[8] - 0.2)});
      cam(${t(LS[8])}, "branchC", 1.6); pop("#lb-fork", ${t(LS[8] + 1.4)});
      // ===== L9 按密文比较的结果走不同分支，或者条件不满足就回滚。
      pop("#cb", ${t(LS[9] + 0.3)}); hot("#cb-r0", ${t(LS[9] + 0.9)}, "#fde6e3"); draw("cvB0", ${t(LS[9] + 1.0)});
      X16.flip(tl, "fork", ${t(LS[9] + 1.6)}, true); X16.flip(tl, "fork", ${t(LS[9] + 3.4)}, false);
      // ===== L10 执行路径和 Gas 消耗，就把密文的大小泄露了出去。
      X3.gauge(tl, "gas", ${t(LS[10] + 0.4)}, 0.2, 0.7); X16.flip(tl, "fork", ${t(LS[10] + 1.4)}, true);
      X3.gauge(tl, "gas", ${t(LS[10] + 2.2)}, 0.8, 0.7); pop("#lb-leak", ${t(LS[10] + 3.0)});
      // ===== L11 修法是用无分支的密文选择，余额不够，就实际转出一个密文的 0。
      out("#lb-leak", ${t(LS[11] - 0.2)}); X16.flip(tl, "fork", ${t(LS[11])}, false);
      hot("#cb-r1", ${t(LS[11] + 0.8)}, "#e3f4ea"); draw("cvB1", ${t(LS[11] + 0.9)}); pop("#lb-pipe", ${t(LS[11] + 1.0)});
      fadeIn("#pp-flow", ${t(LS[11] + 1.2)}); X1.dash(tl, "pp-flow", ${t(LS[11] + 1.2)}, 4.6, -160);
      X3.gauge(tl, "gas", ${t(LS[11] + 2.0)}, 0.5, 0.5); bump("#gas", ${t(LS[11] + 3.0)}, 1.08, 1); pop("#lb-same2", ${t(LS[11] + 3.0)});
      out("#lb-same2", ${t(LS[11] + 4.3)}); pop("#lb-zero", ${t(LS[11] + 4.6)});
      // ===== L12 第三个坑，在解密回调。
      out("#cb, #cvB0, #cvB1, #lb-fork, #lb-pipe, #lb-zero", ${t(LS[12] - 0.2)});
      cam(${t(LS[12])}, "kmsC", 1.6); pop("#lb-kms", ${t(LS[12] + 1.4)});
      // ===== L13 解密由链下的门限网络完成，再异步回调，写回链上。
      [0, 1, 2].forEach((i) => { KIT.led(tl, "kms" + i + "-led-1", ${t(LS[13] + 0.6)} + i * 0.25, "blue"); KIT.led(tl, "kms" + i + "-led-1", ${t(LS[13] + 1.8)} + i * 0.25, "green"); });
      fadeIn("#tgw0", ${t(LS[13] + 2.6)}); X7.tagPop(tl, "tg0", ${t(LS[13] + 2.6)}); pop("#lb-cb", ${t(LS[13] + 3.0)});
      // ===== L14 回调入口要校验，发送方是不是网关，请求编号有没有用过。
      out("#lb-cb, #lb-kms", ${t(LS[14] - 0.2)});
      pop("#ca", ${t(LS[14] + 0.3)}); hot("#ca-r0", ${t(LS[14] + 1.5)}, "#fde6e3"); draw("cvA0", ${t(LS[14] + 1.6)}); bump("#gate", ${t(LS[14] + 2.2)}, 1.06, 1);
      hot("#ca-r1", ${t(LS[14] + 3.5)}, "#fde6e3"); hot("#ca-r2", ${t(LS[14] + 3.9)}, "#fde6e3"); draw("cvA1", ${t(LS[14] + 3.6)});
      // ===== L15 否则旧的解密结果，可以被重放。
      fadeIn("#tgw1", ${t(LS[15] + 0.3)}); X7.tagPop(tl, "tg1", ${t(LS[15] + 0.3)}); pop("#lb-used", ${t(LS[15] + 0.8)});
      X7.tagStamp(tl, "tg1", ${t(LS[15] + 1.8)}, "x"); pop("#lb-replay", ${t(LS[15] + 2.2)});
      // ===== L16 第四个坑，门限节点太少，或者归一家控制，隐私就成了伪隐私。
      out("#ca, #cvA0, #cvA1, #lb-used, #lb-replay", ${t(LS[16] - 0.2)});
      [0, 1, 2].forEach((i) => pop("#lb-one" + i, ${t(LS[16] + 2.6)} + i * 0.2));
      [0, 1, 2].forEach((i) => [0, 1, 2].forEach((j) => KIT.led(tl, "kms" + i + "-led-" + j, ${t(LS[16] + 3.8)}, "red")));
      fadeIn("#kms-bad", ${t(LS[16] + 4.0)}); pop("#lb-fake", ${t(LS[16] + 4.4)});
      // ===== L17 同样的接缝，也出现在可验证计算上。
      out("#lb-one0, #lb-one1, #lb-one2, #lb-fake, #kms-bad", ${t(LS[17] - 0.2)});
      cam(${t(LS[17])}, "proofC", 1.8); pop("#lb-vc", ${t(LS[17] + 1.6)});
      // ===== L18 协处理器把历史区块的查询搬到链下，再用零知识证明交回结果。
      out("#lb-vc", ${t(LS[18] - 0.2)}); pop("#lb-hc", ${t(LS[18] + 1.2)});
      bump("#prf", ${t(LS[18] + 3.8)}, 1.1, 1); X14.grade(tl, "gm", ${t(LS[18] + 4.4)}, "green");
      // ===== L19 证明要是没绑定区块高度，合约地址和链 ID，旧数据就能冒充最新状态。
      out("#lb-hc", ${t(LS[19] - 0.2)});
      pop("#lb-f0", ${t(LS[19] + 1.0)}); pop("#lb-f1", ${t(LS[19] + 1.8)}); pop("#lb-f2", ${t(LS[19] + 2.6)});
      pop("#lb-old", ${t(LS[19] + 4.0)}); bump("#hc", ${t(LS[19] + 4.0)}, 1.06, 1);
      X14.grade(tl, "gm", ${t(LS[19] + 4.8)}, "green"); X14.ring(tl, "gm", ${t(LS[19] + 5.3)}, true);
      // ===== L20 zkML 证明的是，某个模型算出了这个结果。
      out("#lb-f0, #lb-f1, #lb-f2, #lb-old", ${t(LS[20] - 0.2)}); X14.ring(tl, "gm", ${t(LS[20])}, false);
      pop("#lb-m0", ${t(LS[20] + 1.0)}); bump("#m0", ${t(LS[20] + 1.6)}, 1.05, 1); X14.grade(tl, "gm", ${t(LS[20] + 2.6)}, "green");
      // ===== L21 要是官方模型的权重哈希，不在公开输入里，换一个假模型也能通过。
      pop("#lb-wh0", ${t(LS[21] + 0.6)}); pop("#lb-m1", ${t(LS[21] + 1.8)}); bump("#m1", ${t(LS[21] + 2.0)}, 1.05, 1);
      X14.grade(tl, "gm", ${t(LS[21] + 2.4)}, "green"); X14.ring(tl, "gm", ${t(LS[21] + 2.9)}, true);
      out("#lb-wh0", ${t(LS[21] + 4.0)}); X14.ring(tl, "gm", ${t(LS[21] + 4.0)}, false);
      pop("#lb-wh1", ${t(LS[21] + 4.2)}); X14.grade(tl, "gm", ${t(LS[21] + 4.6)}, "red");
      // ===== L22 opML 先提交结果，留一段挑战期给人推翻。
      out("#lb-wh1, #lb-m0, #lb-m1", ${t(LS[22] - 0.2)});
      pop("#lb-hour", ${t(LS[22] + 1.2)}); KIT.sand(tl, "hg", ${t(LS[22] + 1.2)}, 5.8);
      // ===== L23 挑战期太短，验证者来不及复算，硬件间的浮点误差，也可能被拿来发起无效挑战。
      out("#lb-hour", ${t(LS[23] + 0.2)}); pop("#lb-short", ${t(LS[23] + 0.4)});
      pop("#lb-n0", ${t(LS[23] + 3.6)}); pop("#lb-n1", ${t(LS[23] + 3.9)});
      X14.lamp(tl, "gm", ${t(LS[23] + 5.0)}, "red"); pop("#lb-inv", ${t(LS[23] + 5.0)});
`,
});
