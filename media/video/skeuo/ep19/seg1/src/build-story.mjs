// ep19/seg1「① 取不出的钱」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.vaultA（BRIEF）。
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
import * as E12 from "../../../ep12/kit-ext/objects-ext.mjs";
import * as E14 from "../../../ep14/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";
// ends static on CAMS.hatchA

// 段内镜头：L3–L5 排序器 + 委员会仓库 + Merkle 架 + L1 链 + 逃生舱 + 证明卡
const midA = L.fit([...L.CORNER_RECTS.withholdA, L.rect(L.CHAIN_A, "chain3"), L.rect(L.HATCH_A, "escapeHatch"), L.rect(L.PROOF_A, "proofCard")],
  [300, 300, 1620, 860]);
const S = segInit(import.meta.url, { cams: { ...L.CAMS, midA }, ext: [E1, E2, E3, E12, E14, X] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// ---------------------------------------------------------------- 世界物件（put(key, 位置, 物件(位置, { id: key }))）
// wrap 缩放（物件不认 opts.scale）：绕地面点包一层，并换算 anchors
const wput = (key, o, obj, opt = {}) => {
  const k = o.scale, [gx, gy] = at(o);
  put(key, o, obj, 0, { ...opt, wrap: (svg) => `<g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g>` });
  const sc = (p) => [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k];
  const fix = (v) => (Array.isArray(v) && v.length === 2 && typeof v[0] === "number" && typeof v[1] === "number" ? sc(v)
    : Array.isArray(v) && Array.isArray(v[0]) ? v.map(fix) : v);
  for (const n in A[key]) if (!/UV/.test(n)) A[key][n] = fix(A[key][n]);
};
// 地面：交易路线（青蓝虚线）+ A 区牌
const RP = L.ROUTE.map((q) => Wp(q.u, q.v));
add({ u: -6000, v: -6000 }, `<polyline points="${RP.map((p) => p.map(f).join(",")).join(" ")}" fill="none" stroke="#2aa3c9" stroke-width="4" stroke-dasharray="14 10" stroke-linecap="round" opacity="0.8"/>`);
{ const z = L.ZONE_TAGS.A, c = [[-120, -40], [120, -40], [120, 40], [-120, 40]].map(([du, dv]) => Wp(z.u + du, z.v + dv));
  add({ u: -5999, v: -5999 }, `<polygon points="${c.map((p) => p.map(f).join(",")).join(" ")}" fill="#fbf9f4" stroke="#1d93ba" stroke-width="3"/>`); }

wput("safe", L.SAFE_A, O.safe(L.SAFE_A, { id: "safe", open: 75 }));
wput("seal", L.SEAL_A, O.seal(L.SEAL_A, { id: "seal", stamped: false, text: "合约代码", markText: "审计" }));
put("zk", L.GRADER_A, E14.gradingMachine(L.GRADER_A, { id: "zk", title: "ZK 验证器", scale: L.GRADER_A.scale }));
const pc = E2.proofCard(L.PROOF_A, { id: "pc" });
add(L.PROOF_A, S.hid("pc-g", pc.svg));
wput("sorter", L.SORTER_A, E1.sorter(L.SORTER_A, { id: "sorter", letters: 2, blockLabel: "状态根" }));
wput("cab", L.CAB_A, E3.slotCabinet(L.CAB_A, { id: "cab", title: "DAC", tags: { 0: "private", 1: "private", 2: "private", 3: "private", 4: "private", 5: "private" } }));
L.SIGNERS_A.forEach((o, i) => put("sg" + i, o, O.person(o, { id: "sg" + i, role: "signer", scale: o.scale })));
put("mt", L.MERKLE_A, E12.merkleTree(L.MERKLE_A, { id: "mt", rootText: "状态根", scale: L.MERKLE_A.scale }), 0, { grow: true });
put("hatch", L.HATCH_A, X.escapeHatch(L.HATCH_A, { id: "hatch", label: "强制退出", scale: L.HATCH_A.scale }), 0, { grow: true });
{ const u0 = O.person(L.USERS_A[0], { id: "u0", scale: L.USERS_A[0].scale }); add(L.USERS_A[0], `<g id="u0w">${u0.svg}</g>`); A.u0 = u0.anchors; }
L.USERS_A.slice(1).forEach((o, i) => put("u" + (i + 1), o, O.person(o, { id: "u" + (i + 1), scale: o.scale })));
wput("phone", L.PHONE_A, O.phone(L.PHONE_A, { id: "phone" }));
wput("l1", L.CHAIN_A, O.chain(L.CHAIN_A, { id: "l1", n: 3, labels: ["#1", "#2", "#3"] }));
// L3 三封交易信封（流向委员会仓库）+ L14 主角信封
[0, 1, 2].forEach((i) => { const o = S.rel(L.SORTER_A, -260 - i * 50, 150);
  add(o, S.hid("env" + i + "-g", E1.letter(o, { id: "env" + i }).svg)); });
const HERO0 = L.USERS_A[1];
add(HERO0, S.hid("hero-g", E1.letter(HERO0, { id: "hero", z: 60 }).svg));

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
const P = (o, dx = 0, dy = 0) => { const [x, y] = at(o); return [x + dx, y + dy]; };
lb("lb-zone", [-260, -330], "A · Validium 金库", "lab-cs");
lb("lb-ztag", P(L.ZONE_TAGS.A), "Validium 金库", "lab-ink lab-sm", "c");
lb("lb-safe", up(A.safe.top, 8), "用户资金", "lab-ink");
lb("lb-audit", up(A.seal.top, 8), `5 轮审计 ${[0, 1, 2, 3, 4].map((i) => `<span class="adot" id="ad${i}"></span>`).join("")}`, "lab-gs");
lb("lb-zk", up(A.zk.top, 8), "ZK 验证器", "lab-ink");
lb("lb-cab", up(A.cab.top, 8), "委员会仓库", "lab-ink");
lb("lb-sg", up(A.sg1.top, 6), "委员会", "lab-cs lab-sm");
lb("lb-l1", up(A.l1.top, 8), "L1", "lab-ink");
lb("lb-nol1", P(L.CHAIN_A, -60, 70), "✗ 不发到 L1", "lab-r lab-sm", "t");
lb("lb-sorter", up(A.sorter.top, 8), "排序器", "lab-ink");
lb("lb-root", up(A.l1.top, 80), "新状态根 ✓", "lab-g");
lb("lb-pc", P(L.PROOF_A, 0, -170), "证明 ✓", "lab-g");
lb("lb-hold", up(A.cab.top, 46), "原文扣留", "lab-r");
lb("lb-hatch", up(A.hatch.top, 30), "L1 强制退出", "lab-cs");
lb("lb-mt", up(A.mt.top, 8), "余额 Merkle 证明", "lab-ink");
lb("lb-miss", P(L.MERKLE_A, 0, 34), "原文缺失", "lab-r lab-sm", "t");
const U0DST = [930, 110], U0 = at(L.USERS_A[0]);
lb("lb-blank", [U0DST[0], U0DST[1] - 100], "证明：算不出 ?", "lab-r lab-sm");
lb("lb-lock", up(A.safe.top, 8), "锁死", "lab-r");
lb("lb-ransom", up(A.sorter.top, 50), "赎金", "lab-r");
lb("lb-fail", up(A.phone.top, 8), "提现失败", "lab-r");
lb("lb-q", P(L.TITLE_A, 0, -90), `<div class="qt">合约之外，还有哪里？</div><div class="qs"><span>取不出</span><span>被抢先</span></div>`, "lab-ink qcard");
lb("lb-tx", P(L.USERS_A[1], 40, -150), "交易", "lab-cs lab-sm");

// ---------------------------------------------------------------- 屏幕层卡片
const html = `<div id="ex-tag" style="position:absolute;left:60px;top:850px">${gtag("示例")}</div>` +
  ck("ck-c", "合约 ✓", { x: 60, y: 300, w: 250, kind: "c" }) +
  ck("ck-n", "节点 ✓", { x: 60, y: 380, w: 250, kind: "c" }) +
  ck("ck-k", `密钥 ✓ ${gtag("解读")}`, { x: 60, y: 460, w: 250, kind: "c" }) +
  ck("ck-p", "证明：算得对 ✓", { x: 60, y: 560, w: 250, kind: "g" }) +
  ck("ck-b", `每人余额 ? ${gtag("解读")}`, { x: 60, y: 640, w: 250, kind: "r" }) +
  evt("ev-q", "合约之外，还有哪里？");
const css = `.adot{display:inline-block;width:12px;height:12px;border-radius:50%;background:#1f9d55;margin-left:4px;opacity:0}
.qcard{padding:22px 34px}.qcard .qt{font-size:54px;font-weight:700}.qcard .qs{display:flex;gap:18px;justify-content:center;margin-top:14px;font-size:38px;color:#c3352b}
.qcard .qs span{border:2px dashed #e0453a;border-radius:8px;padding:2px 12px}`;

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {};
const t = (x) => f(x);

S.build({
  cam0: "vaultA", sub: "证明没错，钱照样取不出",
  grid: { u0: -3600, u1: 4200, v0: -2600, v1: 2600 }, box: [-3200, -1800, 8400, 3800],   // 按本段镜头覆盖的范围调
  shown: [], css, html,
  terms: [
    { id: "t0", t: "Validium", d: "证明上 L1、数据放链外的扩容方案", at: w("Validium", 0) },
    { id: "t1", t: "数据可用性委员会", d: "签名担保已保存数据的一组成员", at: w("数据可用性委员会", 3) },
    { id: "t2", t: "状态根", d: "概括全部账户余额的一个哈希", at: w("状态根", 4) },
    { id: "t3", t: "Merkle 证明", d: "证明某条数据属于某个根的路径", at: w("Merkle 证明", 7) },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // ===== L0 假设有一条 Validium 链。
      pop("#lb-zone", ${t(LS[0] + 0.3)}); pop("#lb-safe", ${t(LS[0] + 0.6)});
      // ===== L1 合约代码过了 5 轮审计。
      pop("#lb-audit", ${t(LS[1] + 0.1)}); KIT.stamp(tl, "seal", ${t(LS[1] + 0.1)});
      [0, 1, 2, 3, 4].forEach((i) => tl.to("#ad" + i, { opacity: 1, duration: 0.12 }, ${t(LS[1] + 0.45)} + i * 0.28));
      // ===== L2 零知识证明的验证器，也没有漏洞。
      pop("#lb-zk", ${t(LS[2] + 0.1)}); X14.grade(tl, "zk", ${t(LS[2] + 0.6)}, "green");
      // ===== L3 它的交易数据不发到 L1，只交给一个数据可用性委员会保管。
      out("#lb-zone, #lb-safe, #lb-audit, #lb-zk", ${t(LS[3] - 0.2)});
      cam(${t(LS[3])}, "midA", 1.4);
      pop("#lb-l1", ${t(LS[3] + 1.2)}); pop("#lb-cab", ${t(LS[3] + 1.3)}); pop("#lb-sg", ${t(LS[3] + 1.5)});
      [0, 1, 2].forEach((i) => { fadeIn("#env" + i + "-g", ${t(LS[3] + 1.4)} + i * 0.15);
        X1.walk(tl, "env" + i, ${t(LS[3] + 1.7)} + i * 0.2, 1.6, [[${f(A.cab.ground[0] - 60)} + i * 30, ${f(A.cab.ground[1] + 50)}]]);
        out("#env" + i + "-g", ${t(LS[3] + 3.4)} + i * 0.2); });
      pop("#lb-nol1", ${t(w("不发到", 3))});
      // ===== L4 某一天，排序器提交了一个合法的新状态根。
      out("#lb-nol1", ${t(LS[4] - 0.2)}); pop("#lb-sorter", ${t(LS[4] + 0.1)});
      bump("#sorter-block", ${t(LS[4] + 1.0)}, 1.08, 1);
      pop("#lb-root", ${t(w("状态根", 4) + 0.2)}); bump("#l1-b2", ${t(w("状态根", 4) + 0.2)}, 1.08, 1);
      // ===== L5 证明通过了，状态根也对。
      fadeIn("#pc-g", ${t(LS[5] + 0.1)}, 0.4); pop("#lb-pc", ${t(LS[5] + 0.5)}); bump("#lb-root", ${t(w("也对", 5))}, 1.15, 1);
      // ===== L6 可它故意不公开，这批交易的原始数据。
      out("#lb-sorter, #lb-pc, #lb-l1, #lb-root, #lb-cab", ${t(LS[6] - 0.2)}); cam(${t(LS[6])}, "withholdA", 1.2);
      [0, 1, 2, 3, 4, 5].forEach((i) => X3.mark(tl, "cab", i, ${t(LS[6] + 0.8)} + i * 0.12, "red"));
      pop("#lb-hold", ${t(w("不公开", 6))});
      // ===== L7 用户想从 L1 强制退出，就必须出示自己余额的 Merkle 证明。
      grow("hatch", ${t(LS[7] + 0.1)}); pop("#lb-hatch", ${t(LS[7] + 0.6)});
      grow("mt", ${t(w("Merkle", 7) - 0.4)}); pop("#lb-mt", ${t(w("Merkle", 7) + 0.2)});
      // ===== L8 没有原始数据，谁也算不出这份证明。
      X12.rootState(tl, "mt", ${t(LS[8] + 0.1)}, "ok"); X12.leaf(tl, "mt", ${t(LS[8] + 0.4)}, true); pop("#lb-miss", ${t(LS[8] + 0.6)});
      tl.to("#u0w", { x: ${f(U0DST[0] - U0[0])}, y: ${f(U0DST[1] - U0[1])}, duration: 0.9, ease: "power1.inOut" }, ${t(LS[8] + 0.5)});
      pop("#lb-blank", ${t(LS[8] + 1.3)});
      X31.hatchJam(tl, "hatch", ${t(w("算不出", 8))}); X31.hatchStuck(tl, "hatch", ${t(w("算不出", 8) + 0.7)});
      // ===== L9 所有资金被锁死，直到排序器勒索得手。
      out("#lb-mt, #lb-hatch, #lb-blank, #lb-miss", ${t(LS[9] - 0.2)}); cam(${t(LS[9])}, "A", 1.2);
      KIT.door(tl, "safe", ${t(LS[9] + 0.6)}, 0, 0.8); pop("#lb-ztag", ${t(LS[9] + 1.0)}); pop("#lb-lock", ${t(w("锁死", 9))});
      pop("#lb-fail", ${t(w("锁死", 9) + 0.4)}); pop("#lb-ransom", ${t(w("勒索", 9))});
      // ===== L10 合约没坏，节点没坏，密钥也没丢。
      out("#lb-lock, #lb-fail, #lb-ransom, #lb-hold, #lb-sg, #lb-ztag", ${t(LS[10] - 0.2)}); cam(${t(LS[10])}, "hatchA", 1.2);
      pop("#ck-c", ${t(w("合约", 10))}); pop("#ck-n", ${t(w("节点", 10))}); pop("#ck-k", ${t(w("密钥", 10))});
      // ===== L11 零知识证明只说明，新状态是合法算出来的。
      pop("#ck-p", ${t(w("合法", 11))});
      // ===== L12 它不告诉你，每个人的余额现在是多少。
      pop("#ck-b", ${t(w("余额", 12))}); bump("#ck-b", ${t(w("余额", 12) + 0.8)}, 1.06, 1);
      // ===== L13 那么，在合约之外，还有哪些地方，能让钱取不出来，或者被人抢先？
      out("#ck-c, #ck-n, #ck-k, #ck-p, #ck-b", ${t(LS[13] - 0.2)}); pop("#lb-q", ${t(LS[13] + 0.4)});
      // ===== L14 我们沿着一笔交易的路线，走一遍。
      out("#lb-q", ${t(LS[14] + 0.1)}); pop("#ev-q", ${t(LS[14] + 0.3)});
      fadeIn("#hero-g", ${t(LS[14] + 0.2)}); pop("#lb-tx", ${t(LS[14] + 0.3)}); out("#lb-tx", ${t(LS[14] + 1.2)});
      X1.walk(tl, "hero", ${t(LS[14] + 0.6)}, 2.4, [[${f(U0[0] + 120)}, 290], [2000, 290]], "power1.in");
`,
});
