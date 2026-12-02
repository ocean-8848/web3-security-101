// ep19/seg2「② 三条边界」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.hatchA（BRIEF）。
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
import * as E3 from "../../../ep03/kit-ext/objects-ext.mjs";
import * as E6 from "../../../ep06/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";
// ends static on CAMS.routeB

const S = segInit(import.meta.url, { cams: L.CAMS, ext: [E1, E6, X] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// 不支持 opts.scale 的物件：绕地面点包一层，anchors 换算
const wput = (key, o, r, dy = 0, extra = {}) => {
  const k = o.scale ?? 1, [gx, gy] = at(o);
  put(key, o, r, dy, { ...extra, wrap: (svg) => `<g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g>` });
  const sc = (p) => (Array.isArray(p) && typeof p[0] === "number" ? [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k, ...p.slice(2)] : p);
  for (const n of Object.keys(A[key] || {})) A[key][n] = sc(A[key][n]);
};
const P = (o, du = 0, dv = 0, z = 0) => at(o, du, dv, z).map((x) => Math.round(x));
const pts = (arr) => arr.map((p) => p.join(",")).join(" ");

// ---------------------------------------------------------------- 世界物件
// 交易路线（地面青蓝虚线，A→B）
add(L.ROUTE[0], `<polyline points="${pts(L.ROUTE.slice(0, 3).map((q) => P(q)))}" fill="none" stroke="#2aa3c9" stroke-width="4" stroke-dasharray="14 12" opacity="0.55"/>`, -3000);

// A 逃生舱角（承接 seg1 结尾 hatchA）
put("hatch", L.HATCH_A, X.escapeHatch(L.HATCH_A, { id: "hatch", label: "L1 强制退出", stuck: true, scale: L.HATCH_A.scale }));
L.USERS_A.forEach((q, i) => put("userA" + i, q, O.person(q, { id: "userA" + i, scale: q.scale })));
wput("phoneA", L.PHONE_A, O.phone(L.PHONE_A, { id: "phoneA" }));
wput("chainA", L.CHAIN_A, O.chain(L.CHAIN_A, { id: "chainA", n: 3 }));
lb("lb-hatchA", up(A.hatch.top, 10), "L1 强制退出", "lab-r lab-sm");

// B 比喻角
wput("safeB", L.SAFE_B, O.safe(L.SAFE_B, { id: "safeB" }));
put("docB", L.DOC_B, O.doc(L.DOC_B, { id: "docB", standing: true, title: "交易流水单" }));
put("disp", L.DISP_B, E6.shareDispenser(L.DISP_B, { id: "disp", scale: L.DISP_B.scale, tickets: 3 }));
put("board", L.BOARD_B, X.noticeBoard(L.BOARD_B, { id: "board", title: "大堂公告牌", rows: [["收款账号", "0xA1C4", "0xBAD9"], ["余额", "1,000"]] }));
L.CUSTOMERS_B.forEach((q, i) => put("cust" + i, q, O.person(q, { id: "cust" + i, scale: q.scale })));
wput("sortB", L.SORTER_B, E1.sorter(L.SORTER_B, { id: "sortB", letters: 2 }));
put("beaconB", L.BEACON_B, O.beacon(L.BEACON_B, { id: "beaconB" }));
// 三条边界竖线
L.BANK_TAGS.forEach((q, i) => add(q, S.hid("pole" + i, `<line x1="${P(q)[0]}" y1="${P(q)[1]}" x2="${P(q)[0]}" y2="${P(q)[1] - 110}" stroke="#1d93ba" stroke-width="8" stroke-linecap="round"/><circle cx="${P(q)[0]}" cy="${P(q)[1]}" r="10" fill="#1d93ba"/>`)));
// 流水单撕角（红虚线）
{ const [x, y] = P(L.DOC_B); add(L.DOC_B, S.hid("tear", `<polygon points="${x + 30},${y - 262} ${x + 84},${y - 262} ${x + 84},${y - 205}" fill="#efebe3" stroke="#e0453a" stroke-width="4" stroke-dasharray="9 6"/>`), 2); }
// 联动红线：叫号机 · 流水单 · 公告牌 三角
const tri = [P(L.DISP_B, 0, 0, 90), P(L.DOC_B, 0, 0, 140), P(L.BOARD_B, 0, 0, 110)];
add(L.LINKS_B, S.hid("links", `<polygon id="links-p" points="${pts(tri)}" fill="none" stroke="#e0453a" stroke-width="6" stroke-dasharray="18 12"/>`), 400);

// B 五域环路
wput("brw", L.BROWSER_B, O.browserWin(L.BROWSER_B, { id: "brw", title: "前端" }), 0, { grow: true });
wput("mp", L.MEMPOOL_B, E1.mempool(L.MEMPOOL_B, { id: "mp", n: 3 }), 0, { grow: true });
wput("bld", L.BUILDER_B, E1.sorter(L.BUILDER_B, { id: "bld", letters: 2 }), 0, { grow: true });
wput("da", L.DA_B, E3.slotCabinet(L.DA_B, { id: "da", title: "DA" }), 0, { grow: true });
wput("idx", L.RPC_B, O.rpc(L.RPC_B, { id: "idx" }), 0, { grow: true });
wput("chainB", L.CHAIN_B, O.chain(L.CHAIN_B, { id: "chainB", n: 4 }), 0, { grow: true });
L.ATKS_B.forEach((q, i) => put("atk" + i, q, O.person(q, { id: "atk" + i, role: "attacker", scale: q.scale }), 0, { grow: true }));
// 环路站点（地面）：前端 → 订单流入口 → 区块构建 → 数据可用性层 → 索引器 → 前端
const STOP = [L.LETTER.B, { u: L.MEMPOOL_B.u, v: L.MEMPOOL_B.v + 60 }, { u: L.BUILDER_B.u, v: L.BUILDER_B.v + 70 }, { u: L.DA_B.u, v: L.DA_B.v + 80 }, { u: L.RPC_B.u, v: L.RPC_B.v + 60 }];
const SP = STOP.map((q) => P(q));
const ring = [0, 1, 2, 3, 4].map((i) => `<path id="ring${i}" d="M${SP[i].join(",")} L${SP[(i + 1) % 5].join(",")}" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1" fill="none" stroke="#2aa3c9" stroke-width="7" stroke-linecap="round"/>`).join("");
add(L.RING_B, ring, -2000);
const NUM = ["①", "②", "③", "④", "⑤"];
SP.forEach((p, i) => add(STOP[i], S.hid("num" + i, `<circle cx="${p[0] - 46}" cy="${p[1] + 22}" r="22" fill="#fffdf8" stroke="#2aa3c9" stroke-width="4"/><text x="${p[0] - 46}" y="${p[1] + 31}" text-anchor="middle" font-size="26" font-weight="900" fill="#1d93ba">${i + 1}</text>`), 30));
// 主角信封 + 插队的红信封
put("tx", L.LETTER.B, E1.letter(L.LETTER.B, { id: "tx" }), 40, { wrap: (svg) => `<g id="txw" opacity="0">${svg}</g>` });
put("tx2", STOP[1], E1.letter(STOP[1], { id: "tx2", state: "attacker" }), 40, { wrap: (svg) => `<g id="tx2w" opacity="0">${svg}</g>` });
// 红框：DA 柜锁死、前端脚本被改
{ const [x, y] = P(L.DA_B); add(L.DA_B, S.hid("daLock", `<rect x="${x - 100}" y="${y - 220}" width="200" height="268" rx="8" fill="none" stroke="#e0453a" stroke-width="5" stroke-dasharray="12 8"/>`), 60); }
{ const [x, y] = P(L.BROWSER_B); add(L.BROWSER_B, S.hid("brwBad", `<rect x="${x + 10}" y="${y - 160}" width="80" height="60" rx="6" fill="rgba(224,69,58,0.18)" stroke="#e0453a" stroke-width="5" stroke-dasharray="10 7"/>`), 60); }

// ---------------------------------------------------------------- 世界标签
const bt = L.BANK_TAGS.map((q) => up(P(q), 118));
lb("lb-zone", [P(L.SAFE_B)[0] - 110, P(L.SAFE_B)[1] - 70], "信任路线", "lab-ink", "r");
lb("lb-safe", up(A.safeB.top, 10), "合约", "lab-gs");
lb("lb-t0", bt[0], "数据可用性<br>原文公开了吗", "lab-cs lab-sm");
lb("lb-t1", bt[1], "MEV 供应链<br>谁定顺序", "lab-cs lab-sm");
lb("lb-t2", bt[2], "存储与索引<br>页面和余额从哪来", "lab-cs lab-sm");
lb("lb-gate", up(A.safeB.top, 10), "合约 = 保险库大门", "lab-cs");
lb("lb-who", [P(L.DOC_B)[0] + 95, P(L.DOC_B)[1] - 150], "存款归谁 ?", "lab-r", "l");
lb("lb-disp", up(A.disp.top, 10), "叫号机", "lab-cs lab-sm");
lb("lb-board", up(A.board.top, 10), "大堂公告牌", "lab-cs lab-sm");
lb("lb-fake", [P(L.BOARD_B)[0] + 110, P(L.BOARD_B)[1] - 120], "假账号", "lab-r", "l");
lb("lb-sortB", up(A.sortB.top, 8), "排序器 · 被控", "lab-r lab-sm");
lb("lb-boardX", up(A.board.top, 10), "索引器 · 被控", "lab-r lab-sm");
lb("lb-beacon", up(A.beaconB.top, 8), "告警", "lab-cs lab-sm");
lb("lb-blind", [P(L.BEACON_B)[0] + 70, P(L.BEACON_B)[1] - 40], "一起失明", "lab-r", "l");
const RL = ["前端", "订单流入口", "区块构建", "数据可用性层", "索引器"];
const RA = [A.brw.top, A.mp.sign ?? A.mp.top, A.bld.top, A.da.top, A.idx.top];
RL.forEach((s, i) => lb("lb-r" + i, up(RA[i], 8), s, "lab-cs lab-sm"));
lb("lb-hold", [P(L.ATKS_B[3])[0] + 50, P(L.ATKS_B[3])[1] - 40], "扣留数据", "lab-r lab-sm", "l");
lb("lb-front", [P(L.ATKS_B[2])[0] + 40, P(L.ATKS_B[2])[1] - 80], "泄露 · 抢跑", "lab-r lab-sm", "l");
lb("lb-script", [P(L.BROWSER_B)[0] - 110, P(L.BROWSER_B)[1] - 120], "脚本", "lab-r lab-sm", "r");
lb("lb-fakebal", [P(L.RPC_B)[0] - 60, P(L.RPC_B)[1] - 60], "假余额", "lab-r lab-sm", "r");
lb("lb-chain", [P(L.CHAIN_B)[0], P(L.CHAIN_B)[1] + 50], "主链共识", "lab-gs lab-sm", "t");
lb("lb-blindc", [P(L.CHAIN_B)[0] + 110, P(L.CHAIN_B)[1] - 20], "不感知", "lab-ink lab-sm", "l");

// ---------------------------------------------------------------- 屏幕层卡片
const html = kw("kw-no", `这个比方 <b>不成立</b>`, { x: 700, y: 130, accent: "#e0453a" });
const css = "";

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {
  three: w("三条", 1), da: w("数据可用性", 2), mev: w("MEV", 3), idx: w("存储和索引", 4),
  gate: w("大门", 5), lost: w("流水丢了", 6), who: w("存款归谁", 6), queue: w("叫号系统", 7),
  board: w("电子公告牌", 8), fake: w("假账号", 8), amp: w("联动放大", 10), blind: w("一起失明", 11),
  r: [w("前端", 13), w("订单流入口", 13), w("区块构建", 13), w("数据可用性层", 13), w("索引器", 13), w("前端", 13, 1)],
  hold: w("扣留数据", 15), front: w("抢跑", 16), script: w("脚本", 17), bal: w("假的余额", 17), sense: w("并不感知", 18),
};
const t = (x) => f(x);
// 信封沿环路走：到第 i 站的时刻 = 念出第 i 站名
const walkJs = [1, 2, 3, 4, 5].map((i) => {
  const t0 = TM.r[i - 1] + 0.15, d = Math.max(0.6, TM.r[i] - t0 - 0.05);
  return `X1.walk(tl, "tx", ${t(t0)}, ${t(d)}, [[${SP[i % 5].join(",")}]], "power1.inOut"); tl.to("#ring${i - 1}", { strokeDashoffset: 0, duration: ${t(d)}, ease: "none" }, ${t(t0)}); fadeIn("#num${i % 5}", ${t(TM.r[i])}, 0.3); pop("#lb-r${i % 5}", ${t(TM.r[i] - 0.05)}, 0.25);`;
}).join("\n      ");

S.build({
  cam0: "hatchA", sub: "合约外三道门",
  grid: { u0: -3600, u1: 4200, v0: -2600, v1: 2600 }, box: [-3200, -1800, 8400, 3800],   // 按本段镜头覆盖的范围调
  shown: ["#lb-hatchA"], css, html,
  terms: [
    { id: "t0", t: "模块化区块链", d: "执行、数据、结算分给不同层", at: w("拆成模块", 1) },
    { id: "t1", t: "MEV", d: "靠调整交易顺序获取的额外收益", at: w("MEV", 3) },
    { id: "t2", t: "索引器", d: "把链上数据整理成可查询接口的服务", at: w("索引", 4), low: true },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // ===== L0 先给一句准确的说法。
      out("#lb-hatchA", ${t(LS[0] - 0.2)}, 0.2); cam(${t(LS[0])}, "bankB", 1.6); pop("#lb-zone", ${t(LS[0] + 1.2)}, 0.3);
      // ===== L1 区块链拆成模块之后，合约代码之外，多出了三条关键的信任边界。
      pop("#lb-safe", ${t(LS[1] + 0.6)}, 0.3); bump("#safeB", ${t(LS[1] + 0.6)});
      [0, 1, 2].forEach((i) => fadeIn("#pole" + i, ${t(TM.three)} + i * 0.3, 0.3));
      // ===== L2 第一条，数据可用性，交易原文有没有真的公开。
      pop("#lb-t0", ${t(TM.da)}, 0.3); bump("#pole0", ${t(TM.da)});
      // ===== L3 第二条，订单流和区块构建，也就是 MEV 供应链，谁来决定交易的顺序。
      pop("#lb-t1", ${t(TM.mev)}, 0.3);
      // ===== L4 第三条，去中心化存储和索引，你看到的页面和余额，从哪里来。
      pop("#lb-t2", ${t(TM.idx)}, 0.3);
      // ===== L5 打个比方，合约是银行保险库的大门。
      out("#lb-t0, #lb-t1, #lb-t2, #pole0, #pole1, #pole2, #lb-safe, #lb-zone", ${t(LS[5] - 0.2)}, 0.2);
      cam(${t(LS[5])}, "metaphorB", 1.4); pop("#lb-gate", ${t(TM.gate)}, 0.3); bump("#safeB", ${t(TM.gate)});
      // ===== L6 数据可用性，是公开张贴的交易流水单，流水丢了，就无法证明存款归谁。
      bump("#docB", ${t(LS[6] + 1.0)}); fadeIn("#tear", ${t(TM.lost)}, 0.3); pop("#lb-who", ${t(TM.who)}, 0.3);
      // ===== L7 MEV 供应链，是决定谁先排队的叫号系统。
      pop("#lb-disp", ${t(TM.queue)}, 0.3); X6.issue(tl, "disp", ${t(TM.queue + 0.3)}, 0);
      // ===== L8 存储和索引，是大堂里的电子公告牌，牌子被改，客户就会转到假账号。
      pop("#lb-board", ${t(TM.board)}, 0.3); X31.boardBad(tl, "board", ${t(TM.fake - 1.2)}, 0, true);
      tl.to("#cust1", { x: 90, y: -30, duration: 1.0, ease: "power1.inOut" }, ${t(TM.fake - 0.6)}); pop("#lb-fake", ${t(TM.fake)}, 0.3);
      // ===== L9 这个比方有一处不成立。
      out("#lb-gate, #lb-who, #lb-disp, #lb-fake", ${t(LS[9] - 0.2)}, 0.2); pop("#kw-no", ${t(LS[9] + 0.2)}, 0.3);
      // ===== L10 比方里三处各管各的，链上这三层，会联动放大。
      out("#kw-no", ${t(LS[10] + 1.6)}, 0.25);
      fadeIn("#links", ${t(TM.amp - 0.4)}, 0.4); tl.to("#links-p", { strokeDashoffset: -240, duration: 4.2, ease: "none" }, ${t(TM.amp - 0.4)});
      // ===== L11 排序器和索引器同时被控制，监控告警和用户前端，会一起失明。
      pop("#lb-sortB", ${t(LS[11] + 0.2)}, 0.3); out("#lb-board", ${t(LS[11] + 0.6)}, 0.2); pop("#lb-boardX", ${t(LS[11] + 0.9)}, 0.3);
      pop("#lb-beacon", ${t(LS[11] + 2.2)}, 0.3);
      tl.to("#beaconB, #board", { opacity: 0.4, duration: 0.5 }, ${t(TM.blind - 0.2)}); pop("#lb-blind", ${t(TM.blind)}, 0.3);
      // ===== L12 把一笔交易的路线画出来，一共经过五个信任域。
      out("#lb-sortB, #lb-boardX, #lb-beacon, #lb-blind", ${t(LS[12] - 0.2)}, 0.2);
      cam(${t(LS[12])}, "routeB", 1.6);
      ["brw", "mp", "bld", "da", "idx"].forEach((id, i) => grow(id, ${t(LS[12] + 0.9)} + i * 0.25));
      grow("chainB", ${t(LS[12] + 2.4)}); fadeIn("#txw", ${t(LS[12] + 2.6)}, 0.3);
      // ===== L13 前端，订单流入口，区块构建，数据可用性层，再由索引器读回前端。
      pop("#lb-r0", ${t(TM.r[0])}, 0.25); fadeIn("#num0", ${t(TM.r[0])}, 0.3);
      ${walkJs}
      // ===== L14 每一段，攻击者都有自己的手段。
      [0, 1, 2, 3, 4].forEach((i) => grow("atk" + i, ${t(LS[14] + 0.3)}));
      // ===== L15 排序器或委员会，可以扣留数据。
      fadeIn("#daLock", ${t(TM.hold - 0.3)}, 0.3); pop("#lb-hold", ${t(TM.hold)}, 0.3);
      // ===== L16 恶意的构建者或拍卖方，可以泄露或抢跑私有订单。
      fadeIn("#tx2w", ${t(LS[16] + 0.4)}, 0.3); X1.walk(tl, "tx2", ${t(TM.front - 0.6)}, 1.0, [[${SP[2].join(",")}]], "power2.in");
      pop("#lb-front", ${t(TM.front)}, 0.3);
      // ===== L17 被劫持的网关或索引器，可以返回篡改过的脚本，或者假的余额。
      fadeIn("#brwBad", ${t(TM.script - 0.2)}, 0.3); pop("#lb-script", ${t(TM.script)}, 0.3); pop("#lb-fakebal", ${t(TM.bal)}, 0.3);
      // ===== L18 而主链的共识节点，并不感知这些异常。
      pop("#lb-chain", ${t(LS[18] + 0.3)}, 0.3); bump("#chainB", ${t(LS[18] + 0.5)}); pop("#lb-blindc", ${t(TM.sense)}, 0.3);
`,
});
