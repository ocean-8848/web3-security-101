// ep19/seg6「⑥ 今天能做的」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.quorumE（BRIEF），L0 右移到 deskF；ends static on CAMS.wide（最后一段，结束卡）。
// 可用镜头（shared/layout.mjs 的 CAMS）：
//   vaultA       ---- A (seg1; seg2 L0)
//   withholdA    
//   hatchA       
//   A            
//   bankB        ---- B (seg2; seg3 L0)
//   metaphorB    
//   routeB       
//   B            
//   withholdC    ---- C (seg3; seg4 L0)
//   blobC        
//   dacC         
//   bridgeC      
//   assessC      
//   C            
//   relayD       ---- D (seg4; seg5 L0)
//   ofaD         
//   pbsD         
//   l2D          
//   protectD     
//   D            
//   ensE         ---- E (seg5; seg6 L0)
//   gatewayE     
//   indexE       
//   quorumE      
//   E            
//   deskF        ---- F (seg6)
//   F            
//   wide         ---- 全景：A–F 整条模块化街区（seg6 L8–L11、L13–L14 + 结束卡）
import { segInit, codeCard, codeRowY, ck, kw, evt, gtag, at, Wp, f } from "../../../kit/segbase.mjs";
import * as O from "../../../kit/objects.mjs";
import * as X from "../../kit-ext/objects-ext.mjs";
import * as E1 from "../../../ep01/kit-ext/objects-ext.mjs";
import * as E2 from "../../../ep02/kit-ext/objects-ext.mjs";
import * as E3 from "../../../ep03/kit-ext/objects-ext.mjs";
import * as E7 from "../../../ep07/kit-ext/objects-ext.mjs";
import * as E12 from "../../../ep12/kit-ext/objects-ext.mjs";
import * as E14 from "../../../ep14/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";

const S = segInit(import.meta.url, { cams: L.CAMS, ext: [E1, E2, E3, E7, E12, E14, X] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// ---------------------------------------------------------------- 世界物件（put(key, 位置, 物件(位置, { id: key }))）
// 不支持 opts.scale 的物件：绕地面点包一层并换算 anchors（SEGBASE 常见坑 1）
const wput = (key, o, r, dy = 0) => {
  const k = o.scale ?? 1;
  if (k === 1) return put(key, o, r, dy);
  const [gx, gy] = at(o), sc = (q) => [gx + (q[0] - gx) * k, gy + (q[1] - gy) * k];
  put(key, o, r, dy, { wrap: (svg) => `<g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g>` });
  for (const n of Object.keys(A[key])) { const v = A[key][n]; if (Array.isArray(v) && v.length === 2 && typeof v[0] === "number") A[key][n] = sc(v); }
};
// 青蓝"交易路线"（地面虚线，压在最底层）
const RP = L.ROUTE.map((q) => at(q).map((x) => Math.round(x)).join(",")).join(" ");
add(L.ROUTE[0], `<polyline points="${RP}" fill="none" stroke="#2aa3c9" stroke-width="10" stroke-dasharray="34 22" stroke-linecap="round" opacity="0.7"/>`, -6000);
// A · Validium 金库
wput("safeA", L.SAFE_A, O.safe(L.SAFE_A, { id: "safeA" }));
wput("sealA", L.SEAL_A, O.seal(L.SEAL_A, { id: "sealA", text: "5 轮审计" }));
put("graderA", L.GRADER_A, E14.gradingMachine(L.GRADER_A, { id: "graderA", scale: 0.6 }));
put("proofA", L.PROOF_A, E2.proofCard(L.PROOF_A, { id: "proofA" }));
wput("sorterA", L.SORTER_A, E1.sorter(L.SORTER_A, { id: "sorterA", blockLabel: "状态根" }));
wput("cabA", L.CAB_A, E3.slotCabinet(L.CAB_A, { id: "cabA" }));
L.SIGNERS_A.forEach((q, i) => put("sgA" + i, q, O.person(q, { id: "sgA" + i, role: "signer", scale: q.scale })));
put("merkA", L.MERKLE_A, E12.merkleTree(L.MERKLE_A, { id: "merkA", scale: 0.6 }));
put("hatchA", L.HATCH_A, X.escapeHatch(L.HATCH_A, { id: "hatchA", label: "L1 强制退出", stuck: true, scale: 1.3 }));
L.USERS_A.forEach((q, i) => put("usA" + i, q, O.person(q, { id: "usA" + i, scale: q.scale })));
wput("phoneA", L.PHONE_A, O.phone(L.PHONE_A, { id: "phoneA" }));
wput("chainA", L.CHAIN_A, O.chain(L.CHAIN_A, { id: "chainA", n: 3 }));
// B · 信任路线
wput("safeB", L.SAFE_B, O.safe(L.SAFE_B, { id: "safeB" }));
put("boardB", L.BOARD_B, X.noticeBoard(L.BOARD_B, { id: "boardB", title: "大堂公告牌" }));
wput("browserB", L.BROWSER_B, O.browserWin(L.BROWSER_B, { id: "browserB" }));
wput("mempoolB", L.MEMPOOL_B, E1.mempool(L.MEMPOOL_B, { id: "mempoolB" }));
wput("builderB", L.BUILDER_B, E1.sorter(L.BUILDER_B, { id: "builderB" }));
wput("daB", L.DA_B, E3.slotCabinet(L.DA_B, { id: "daB" }));
wput("rpcB", L.RPC_B, O.rpc(L.RPC_B, { id: "rpcB" }));
wput("chainB", L.CHAIN_B, O.chain(L.CHAIN_B, { id: "chainB", n: 3 }));
// C · 数据档案馆
wput("sorterC", L.SORTER_C, E1.sorter(L.SORTER_C, { id: "sorterC" }));
wput("cabC", L.CAB_C, E3.slotCabinet(L.CAB_C, { id: "cabC", title: "Blob" }));
wput("pbrC", L.PBRIDGE_C, E1.bridge(L.PBRIDGE_C, { id: "pbrC" }));
L.PLATES_C.forEach((q, i) => put("plC" + i, q, E1.signBoard(q, { id: "plC" + i, style: "plate", text: ["L1 Blob", "外部数据层", "委员会"][i] })));
put("hatchC", L.HATCH_C, X.escapeHatch(L.HATCH_C, { id: "hatchC", scale: 0.7 }));
// D · 叫号大厅
wput("sorterD", L.SORTER_D, E1.sorter(L.SORTER_D, { id: "sorterD" }));
wput("mempoolD", L.MEMPOOL_D, E1.mempool(L.MEMPOOL_D, { id: "mempoolD" }));
put("pipeD", L.PIPE_D.o, E1.pipe(L.PIPE_D.o, { id: "pipeD", pts: L.PIPE_D.pts }));
wput("safeD", L.SAFE_D, O.safe(L.SAFE_D, { id: "safeD" }));
wput("sealD", L.SEAL_D, O.seal(L.SEAL_D, { id: "sealD" }));
// E · 公告牌与网关（seg6 起点 quorumE：签名发布包 + 两套节点 + 自建索引 + 台秤）
wput("browserE", L.BROWSER_E, O.browserWin(L.BROWSER_E, { id: "browserE" }));
put("boardE", L.BOARD_E, X.noticeBoard(L.BOARD_E, { id: "boardE", title: "索引器读数" }));
wput("rpcE", L.RPC_E, O.rpc(L.RPC_E, { id: "rpcE" }));
wput("deskE", L.DESK_E, O.desk(L.DESK_E, { id: "deskE" }));
wput("sigE", L.SIG_E, E2.sigPaper(L.SIG_E, { id: "sigE", title: "发布包" }));
L.RACKS_E.forEach((q, i) => wput("rkE" + i, q, O.rack(q, { id: "rkE" + i })));
wput("rpcE2", L.RPC_E2, O.rpc(L.RPC_E2, { id: "rpcE2" }));
put("scaleE", L.SCALE_E, E7.scale(L.SCALE_E, { id: "scaleE", scale: 0.6 }));
// F · 服务台
wput("deskF", L.DESK_F, O.desk(L.DESK_F, { id: "deskF" }));
const DOCT = ["数据可用性模式", "Blob 归档", "ENS 多签", "读数对账"];
L.DOCS_F.forEach((q, i) => put("docF" + i, q, O.doc(q, { id: "docF" + i, standing: true, w: 120, h: 156, title: "" })));
put("userF", L.USER_F, O.person(L.USER_F, { id: "userF", scale: 0.5 }));
const SCR2 = `<rect x="0" y="0" width="76" height="150" fill="#e6f5ec"/><rect x="8" y="22" width="60" height="30" rx="8" fill="#1f9d55"/><text x="38" y="43" font-size="15" font-weight="900" text-anchor="middle" fill="#fff">MEV</text><rect x="8" y="70" width="60" height="8" rx="4" fill="#1f9d55"/><rect x="8" y="88" width="24" height="8" rx="4" fill="#1f9d55"/>`;
wput("phoneF", L.PHONE_F, O.phone(L.PHONE_F, { id: "phoneF", screen2: SCR2 }));
put("bookF", L.BOOKMARK_F, E1.signBoard(L.BOOKMARK_F, { id: "bookF", style: "plate", text: "书签" }));
put("hatchF", L.HATCH_F, X.escapeHatch(L.HATCH_F, { id: "hatchF", label: "无许可退出", scale: 0.7 }));
put("signF", L.SIGN_F, E1.signBoard(L.SIGN_F, { id: "signF", style: "plate", text: "服务台" }));
// 主角信封：起在 A 金库前，L11 沿路线走到 E，L13 回到服务台
put("hero", L.LETTER.A, E1.letter(L.LETTER.A, { id: "hero" }));

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
// F 近景：四份文件标题（两排错开，避免互相压住）
const ROW = (i) => (i % 2 ? 0 : 74);
DOCT.forEach((tx, i) => lb("lb-doc" + i, up(A["docF" + i].top, ROW(i)), tx, "lab-cs lab-sm"));
DOCT.forEach((_, i) => lb("ok-doc" + i, A["docF" + i].center, `<span class="okm">✓</span>`, "", "c"));
DOCT.forEach((_, i) => lb("lb-own" + i, up(A["docF" + i].top, i % 2 ? 0 : 96), "谁掌握 · 退路", "lab-g lab-sm"));
lb("lb-signF", up(A.signF.top, 6), "今天就能做", "lab-ink lab-sm");
lb("lb-18", up(A.docF1.center, -70), "超过 18 天", "lab-g lab-sm", "t");
const CAL = `<svg width="26" height="24" viewBox="0 0 26 24" style="vertical-align:-4px;margin-right:6px"><rect x="1" y="4" width="24" height="19" rx="3" fill="#fff" stroke="#1d93ba" stroke-width="2"/><rect x="1" y="4" width="24" height="6" fill="#1d93ba"/><rect x="6" y="0" width="3" height="7" fill="#1c1c1c"/><rect x="17" y="0" width="3" height="7" fill="#1c1c1c"/><rect x="15" y="14" width="6" height="5" fill="#e0453a"/></svg>`;
lb("lb-cal", up(A.docF2.center, -70), `${CAL}到期日`, "lab-cs lab-sm", "t");
lb("lb-phone", up(A.phoneF.top, 8), "MEV 保护 开 · 滑点 低", "lab-g lab-sm");
lb("lb-book", up(A.bookF.top, 8), "书签 ✓", "lab-g lab-sm");
lb("lb-ad", [A.bookF.ground[0] + 40, A.bookF.ground[1] + 24], "<s>搜索广告</s>", "lab-rs lab-sm", "t");
lb("lb-gw", [A.bookF.ground[0] + 40, A.bookF.ground[1] + 86], "<s>陌生网关链接</s>", "lab-rs lab-sm", "t");
lb("lb-hatchF", up(A.hatchF.top, 40), "无许可退出 ✓", "lab-g lab-sm");
// 全景：六个区名
const ZN = { A: "A 金库", B: "B 信任路线", C: "C 数据档案馆", D: "D 叫号大厅", E: "E 公告牌与网关", F: "F 服务台" };
for (const z of "ABCDEF") lb("zn-" + z, at(L.ZONE_TAGS[z]), ZN[z], "lab-ink lab-sm", "t");

// ---------------------------------------------------------------- 屏幕层卡片
// 全景下 C / D / E 三圈青蓝虚线框（按 CAMS.wide 换算的屏幕坐标）
const zb = (z) => {
  const R = L.ZONE_RECTS[z];
  const p0 = S.scr("wide", [Math.min(...R.map((q) => q[0])), Math.min(...R.map((q) => q[1]))]);
  const p1 = S.scr("wide", [Math.max(...R.map((q) => q[2])), Math.max(...R.map((q) => q[3]))]);
  return [Math.round(p0[0]) - 8, Math.round(p0[1]) - 30, Math.round(p1[0]) + 8, Math.round(p1[1]) + 44];
};
const BX = { C: "交易原文", D: "排队顺序", E: "页面和余额" };
let boxes = "";
for (const [z, tx] of Object.entries(BX)) {
  const [x0, y0, x1, y1] = zb(z);
  boxes += `<div id="bx-${z}" class="zbx hide" style="left:${x0}px;top:${y0}px;width:${x1 - x0}px;height:${y1 - y0}px"></div>`;
  boxes += `<div id="bxl-${z}" class="zbxl hide" style="left:${(x0 + x1) / 2 - 110}px;top:${y0 - 66}px">${tx}</div>`;
}
// 主角信封的屏幕小签（全景里信封只有几像素，跟着它走）
const CP = Object.fromEntries(["A", "C", "D", "E", "F"].map((z) => [z, S.scr("wide", at(L.LETTER[z])).map(Math.round)]));
const CHW = 124, CHH = 52;
const chip = `<div id="chip" class="chip hide" style="left:${CP.A[0] - CHW / 2}px;top:${CP.A[1] - CHH - 14}px"><svg width="26" height="18" viewBox="0 0 26 18" style="margin-right:6px"><rect x="1" y="1" width="24" height="16" rx="3" fill="#fff" stroke="#1d93ba" stroke-width="2"/><path d="M2 2L13 10L24 2" fill="none" stroke="#1d93ba" stroke-width="2"/></svg>交易</div>`;
const dxy = (z) => `x: ${CP[z][0] - CP.A[0]}, y: ${CP[z][1] - CP.A[1]}`;
// 每句一张角色卡（同位置会被 check 报错，所以每张错开几像素）
const ROLE = [
  ["r0", "今天就能做的事"],
  ["r1", "接入 L2：写下 <b>数据可用性模式</b> + <b>退出路径</b>"],
  ["r2", "用 Blob：建 <b>超过 18 天</b> 的独立归档"],
  ["r3", "运营前端：ENS 进 <b>多签 + 时间锁</b> · 盯到期日"],
  ["r4", "风控：索引器读数 <b>对全节点</b>"],
  ["r5", "用户：开 <b>MEV 保护</b> · 调低滑点"],
  ["r6", "从 <b>书签</b> 打开 · 不点广告和陌生网关"],
  ["r7", "跨进 Validium 前：查 <b>无许可强制退出</b>"],
];
let roles = ROLE.map(([id, h], i) => kw(id, h, { x: 330 + i * 4, y: 140 + (i % 2) * 3, size: 38 })).join("");
roles += kw("r1b", "L1 Blob · 外部 · 委员会", { x: 520, y: 226, size: 28, accent: "#2aa3c9" });
const html = roles + boxes + chip
  + kw("q8", "合约之外 · 还有哪里？", { x: 700, y: 150, size: 44, accent: "#e0453a" })
  + ck("ck-c", "合约", { x: 64, y: 250, w: 200 }) + ck("ck-n", "节点", { x: 64, y: 322, w: 200 }) + ck("ck-k", "密钥", { x: 64, y: 394, w: 200 })
  + ck("ck-p", "证明：算对", { x: 64, y: 640, w: 300 }) + ck("ck-d", "数据：不在手里", { x: 64, y: 712, w: 300, kind: "r" })
  + kw("k10", `证明只保证 <b>算对</b>${gtag("解读")}`, { x: 420, y: 676, size: 36 })
  + kw("k11", `三条边界 · <b>都在合约之外</b>${gtag("解读")}`, { x: 640, y: 740, size: 40, accent: "#2aa3c9" })
  + kw("k12", `看清 <b>每层由谁掌握</b> · 留好 <b>退路</b>${gtag("解读")}`, { x: 420, y: 150, size: 38 });
const css = `
  .zbx { position: absolute; border: 5px dashed #2aa3c9; border-radius: 18px; background: rgba(42,163,201,0.06); }
  .zbxl { position: absolute; width: 220px; text-align: center; font-size: 30px; font-weight: 900; color: #1d93ba; background: #fffdf8;
    border: 3px solid #2aa3c9; border-radius: 12px; padding: 6px 0; box-shadow: 0 6px 16px rgba(70,60,40,0.12); white-space: nowrap; }
  .chip { position: absolute; width: ${CHW}px; height: ${CHH}px; box-sizing: border-box; display: flex; align-items: center; justify-content: center;
    font-size: 28px; font-weight: 900; color: #1d93ba; background: #fffdf8; border: 3px solid #2aa3c9; border-radius: 22px; box-shadow: 0 6px 14px rgba(70,60,40,0.14); }
  .okm { display: inline-block; width: 46px; height: 46px; line-height: 46px; text-align: center; border-radius: 50%; background: #1f9d55; color: #fff; font-size: 30px; font-weight: 900; }
`;

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {
  da: w("数据可用性模式", 1), exit: w("退出路径", 1), blob: w("独立归档", 2), msig: w("多签", 3), due: w("到期日", 3), chk: w("对一对", 4),
  mev: w("MEV", 5), slip: w("调低", 5), book: w("书签", 6), noad: w("不点", 6), hatch: w("强制退出", 7),
  c9: w("合约", 9), n9: w("节点", 9), k9: w("密钥", 9), ok10: w("算对", 10), dat10: w("数据", 10),
  bc: w("交易原文", 11), bd: w("排队顺序", 11), be: w("页面和余额", 11), out11: w("合约之外", 11),
  own: w("由谁掌握", 12), back: w("退路", 12),
};
const t = (x) => f(x);
const WK = (z) => JSON.stringify([at(L.LETTER[z])]);

S.build({
  cam0: "quorumE", sub: "每一层，由谁掌握",
  grid: { u0: -8600, u1: 24000, v0: -11100, v1: 22200 }, box: [-1600, -6200, 22200, 12500],   // 盖住 quorumE / deskF / wide
  shown: [], css, html,
  terms: [
    // { id: "x", t: "术语", d: "≤24 字定义", at: w("术语", 3) },
  ],
  end: { line: "模块化把系统拆开，也把信任分给了更多的人", next: "钱包与密钥管理", title: "模块化安全", at: LS[14], nextAt: w("下一集", 14) },
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // ===== L0 最后，今天就能做的事。（quorumE → deskF）
      cam(${t(LS[0])}, "deskF", 1.6); pop("#lb-signF", ${t(LS[0] + 1.5)}); bump("#lb-signF", ${t(LS[0] + 1.9)}, 1.1, 1);
      pop("#r0", ${t(LS[0] + 0.6)}); out("#r0, #lb-signF", ${t(LS[1] - 0.2)});
      // ===== L1 接入 L2 的团队，写下它的数据可用性模式，和数据被扣留时的退出路径。
      pop("#r1", ${t(LS[1])}); pop("#lb-doc0", ${t(TM.da)}); bump("#docF0", ${t(TM.da)}, 1.06, 1);
      pop("#r1b", ${t(TM.da + 0.6)}); pop("#ok-doc0", ${t(TM.exit + 0.3)});
      out("#r1, #r1b", ${t(LS[2] - 0.2)});
      // ===== L2 用了 Blob 的，建好超过 18 天的独立归档。
      pop("#r2", ${t(LS[2])}); pop("#lb-doc1", ${t(LS[2] + 0.2)}); pop("#lb-18", ${t(LS[2] + 1.0)}); pop("#ok-doc1", ${t(TM.blob + 0.2)});
      out("#r2, #lb-18", ${t(LS[3] - 0.2)});
      // ===== L3 运营前端的人，把 ENS 记录放进多签和时间锁，再盯住域名到期日。
      pop("#r3", ${t(LS[3])}); pop("#lb-doc2", ${t(LS[3] + 0.3)}); pop("#ok-doc2", ${t(TM.msig + 0.4)}); pop("#lb-cal", ${t(TM.due)});
      out("#r3, #lb-cal", ${t(LS[4] - 0.2)});
      // ===== L4 做风控的人，把索引器的读数，定期和全节点直接查询的结果对一对。
      pop("#r4", ${t(LS[4])}); pop("#lb-doc3", ${t(LS[4] + 0.3)}); bump("#docF3", ${t(LS[4] + 2.4)}, 1.06, 1); bump("#r4", ${t(LS[4] + 2.6)}, 1.05, 1); pop("#ok-doc3", ${t(TM.chk)});
      out("#r4", ${t(LS[5] - 0.2)});
      // ===== L5 作为用户，大额兑换先打开钱包的 MEV 保护，并调低滑点容忍度。
      pop("#r5", ${t(LS[5])}); bump("#userF", ${t(LS[5] + 0.3)}, 1.08, 1);
      fadeIn("#phoneF-scr2", ${t(TM.mev)}, 0.4); bump("#phoneF", ${t(TM.mev + 1.4)}, 1.06, 1); bump("#r5", ${t(TM.mev + 1.6)}, 1.05, 1); pop("#lb-phone", ${t(TM.slip)}); bump("#lb-phone", ${t(TM.slip + 1.2)}, 1.08, 1);
      out("#r5, #lb-phone", ${t(LS[6] - 0.2)});
      // ===== L6 常用协议从书签打开，不点搜索广告，也不点陌生的网关链接。
      pop("#r6", ${t(LS[6])}); pop("#lb-book", ${t(TM.book)}); bump("#bookF", ${t(TM.book)}, 1.06, 1);
      pop("#lb-ad", ${t(TM.noad)}); pop("#lb-gw", ${t(TM.noad + 1.4)});
      out("#r6, #lb-ad, #lb-gw", ${t(LS[7] - 0.2)});
      // ===== L7 大额资产跨进 Validium 之前，先查明它有没有无许可的强制退出。
      pop("#r7", ${t(LS[7])});
      X31.hatchSpin(tl, "hatchF", ${t(LS[7] + 1.0)}, 2, 1.0); X31.hatchOpen(tl, "hatchF", ${t(LS[7] + 2.0)}, true, 0.8);
      pop("#lb-hatchF", ${t(LS[7] + 2.9)}); bump("#lb-hatchF", ${t(TM.hatch)}, 1.1, 1);
      out("#r7, #lb-doc0, #lb-doc1, #lb-doc2, #lb-doc3, #ok-doc0, #ok-doc1, #ok-doc2, #ok-doc3, #lb-book, #lb-hatchF", ${t(LS[8] - 0.2)});
      // ===== L8 回到开头的问题。（deskF → wide）
      cam(${t(LS[8])}, "wide", 1.4);
      ["A", "B", "C", "D", "E", "F"].forEach((z, i) => pop("#zn-" + z, ${t(LS[8] + 1.0)} + i * 0.08, 0.2));
      pop("#q8", ${t(LS[8] + 0.4)}); pop("#chip", ${t(LS[8] + 1.3)});
      // ===== L9 合约，节点，密钥都完好，钱为什么还是取不出来？
      pop("#ck-c", ${t(TM.c9)}); pop("#ck-n", ${t(TM.n9)}); pop("#ck-k", ${t(TM.k9)});
      flash("#ck-c, #ck-n, #ck-k", ${t(TM.k9 + 0.8)}, 2, 0.4); bump("#chip", ${t(LE[9] - 1.2)}, 1.15, 2);
      // ===== L10 因为证明只保证状态算对了，不保证数据还在你手里。
      out("#ck-n, #ck-k", ${t(LS[10] - 0.2)});
      pop("#ck-p", ${t(TM.ok10)}); pop("#k10", ${t(TM.ok10 + 0.2)}); pop("#ck-d", ${t(TM.dat10)});
      out("#ck-p, #ck-d, #k10", ${t(LS[11] - 0.2)});
      // ===== L11 交易原文，排队顺序，页面和余额，各有一条信任边界，都在合约之外。（关键画面）
      X1.walk(tl, "hero", ${t(LS[11])}, ${t(TM.bc + 0.2 - LS[11])}, ${WK("C")});
      tl.to("#chip", { ${dxy("C")}, duration: ${t(TM.bc + 0.2 - LS[11])}, ease: "none" }, ${t(LS[11])});
      pop("#bx-C", ${t(TM.bc)}); pop("#bxl-C", ${t(TM.bc + 0.1)});
      X1.walk(tl, "hero", ${t(TM.bc + 0.2)}, ${t(TM.bd - TM.bc)}, ${WK("D")});
      tl.to("#chip", { ${dxy("D")}, duration: ${t(TM.bd - TM.bc)}, ease: "none" }, ${t(TM.bc + 0.2)});
      pop("#bx-D", ${t(TM.bd)}); pop("#bxl-D", ${t(TM.bd + 0.1)});
      X1.walk(tl, "hero", ${t(TM.bd + 0.2)}, ${t(TM.be - TM.bd)}, ${WK("E")});
      tl.to("#chip", { ${dxy("E")}, duration: ${t(TM.be - TM.bd)}, ease: "none" }, ${t(TM.bd + 0.2)});
      pop("#bx-E", ${t(TM.be)}); pop("#bxl-E", ${t(TM.be + 0.1)});
      pop("#k11", ${t(Math.min(TM.out11, TM.be + 0.5))}); bump("#ck-c", ${t(TM.out11 + 0.2)}, 1.12, 1);
      out("#k11, #q8, #ck-c, #chip, #bx-C, #bx-D, #bx-E, #bxl-C, #bxl-D, #bxl-E, #zn-A, #zn-B, #zn-C, #zn-D, #zn-E, #zn-F", ${t(LS[12] - 0.2)});
      // ===== L12 这个答案成立的前提，是你看清了每一层由谁掌握，并且留好了不依赖单一方的退路。（wide → deskF）
      cam(${t(LS[12])}, "deskF", 1.4);
      pop("#k12", ${t(TM.own - 0.3)});
      [0, 1, 2, 3].forEach((i) => pop("#lb-own" + i, ${t(TM.own + 0.2)} + i * 0.45, 0.25));
      [0, 1, 2, 3].forEach((i) => bump("#lb-own" + i, ${t(TM.back + 0.3)}, 1.1, 1));
      out("#k12, #lb-own0, #lb-own1, #lb-own2, #lb-own3", ${t(LS[13] - 0.2)});
      // ===== L13 模块化把系统拆开，也把信任分给了更多的人。（deskF → wide；信封回到服务台）
      cam(${t(LS[13])}, "wide", 1.4);
      ["A", "B", "C", "D", "E", "F"].forEach((z, i) => pop("#zn-" + z, ${t(LS[13] + 1.2)} + i * 0.08, 0.2));
      pop("#chip", ${t(LS[13] + 1.3)});
      X1.walk(tl, "hero", ${t(LS[13] + 1.5)}, 2.0, ${WK("F")});
      tl.to("#chip", { ${dxy("F")}, duration: 2.0, ease: "none" }, ${t(LS[13] + 1.5)});
      out("#chip, #zn-A, #zn-B, #zn-C, #zn-D, #zn-E, #zn-F", ${t(LS[14] - 0.4)});
      // ===== L14 下一集讲 dApp 连接层、编译器和硬件钱包的底层安全。（结束卡，CAMS.wide 静止）
`,
});
