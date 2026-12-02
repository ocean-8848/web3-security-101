// ep19/seg4「④ 排队与出块」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.assessC（BRIEF）。ends static on CAMS.protectD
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
import * as E7 from "../../../ep07/kit-ext/objects-ext.mjs";
import * as E8 from "../../../ep08/kit-ext/objects-ext.mjs";
import * as E9 from "../../../ep09/kit-ext/objects-ext.mjs";
import * as E13 from "../../../ep13/kit-ext/objects-ext.mjs";
import { G } from "../../../kit/iso.mjs";
import * as L from "../../shared/layout.mjs";

// segment-only positions (zone-relative world-canvas px, same convention as layout.mjs)
const zp = (OX) => (Xc, Yc, extra = {}) => { const q = G(OX + Xc, Yc); return { u: Math.round(q.u), v: Math.round(q.v), ...extra }; };
const dd = zp(11100);
const RELAY_SM = dd(-260, 150, { scale: 0.3 });   // small "Relay" model fading out at L13 (wrap 0.3)
const JUNK = [dd(20, 30), dd(90, 50), dd(160, 70), dd(50, 90)].map((q) => ({ ...q, scale: 0.3 }));
const SWAP = [dd(230, 40), dd(310, 70)].map((q) => ({ ...q, scale: 0.35 }));
const RUNNER = dd(760, 70, { scale: 0.3 });       // red little person hogging the priority lane
const GHOST = dd(-380, -60);                      // red full-transaction silhouette behind the cheque
const LTR2 = dd(1800, -80);                       // hero letter in front of the private pipe
const CLK2 = dd(2440, -150, { scale: 0.4 });      // small clock at the pipe exit (expiry)
const protectDc = L.fit([L.rect(L.PIPE_AREA_D, "pipeRun"), L.rect(L.BOT_D2, "liqBot"), L.rect(L.SHIELD_D, "shield"), L.rect(CLK2, "clock"), L.rect(LTR2, "letter")], [720, 300, 1820, 860]);

const S = segInit(import.meta.url, { cams: { ...L.CAMS, protectDc }, ext: [E1, E7, E8, E9, E13, X] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// wrap helper for objects that ignore opts.scale (SEGBASE 常见坑 1)
const wput = (key, o, obj, dy = 0, extra = {}) => {
  const [gx, gy] = at(o), k = o.scale ?? 1;
  const sc = (p) => [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k];
  put(key, o, obj, dy, { ...extra, wrap: (svg) => `<g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g>` });
  for (const n of Object.keys(A[key])) { const v = A[key][n]; if (Array.isArray(v) && v.length === 2 && typeof v[0] === "number") A[key][n] = sc(v); }
};

// ---------------------------------------------------------------- 世界物件
// C 评估角（段首画面 = seg3 末帧 assessC）
const PLATE_TXT = ["L1 Blob", "外部数据层", "委员会"];
L.PLATES_C.forEach((o, i) => put("plc" + i, o, E1.signBoard(o, { id: "plc" + i, style: "plate", text: PLATE_TXT[i], size: 34 })));
put("magc", L.MAG_C, O.magnifier(L.MAG_C, { id: "magc" }));
put("hatc", L.HATCH_C, X.escapeHatch(L.HATCH_C, { id: "hatc", scale: 0.7, label: "强制退出" }));
// D 事件角
wput("relay", L.SORTER_D, E1.sorter(L.SORTER_D, { id: "relay", letters: 2, blockLabel: "区块" }));
put("hdr", L.DOC_D, O.doc(L.DOC_D, { id: "hdr", w: 120, h: 156, title: "区块头" }));
put("bdl", L.CONT_D, E13.container(L.CONT_D, { id: "bdl", scale: 0.5, label: "捆绑包" }));
put("bot", L.BOT_D, E8.liqBot(L.BOT_D, { id: "bot", scale: 0.8, scr: "套利" }));
put("ltr", L.LETTER.D, E1.letter(L.LETTER.D, { id: "ltr" }));
// ① OFA
put("auc", L.AUCTION_D, E7.auctionStand(L.AUCTION_D, { id: "auc", scale: 0.6, head: "MEV-Share", name: "用户", amount: "返佣" }));
put("ghost", GHOST, E1.letter(GHOST, { id: "ghost", state: "attacker" }), 0, { grow: true });
put("chq", L.CHEQUE_D, E9.cheque(L.CHEQUE_D, { id: "chq", scale: 0.7, title: "提示字段", amount: "?", labels: ["代币", "方向", "金额", "路径", "滑点"], vals: ["ETH", "买", "500", "A→B", "0.5%"], fields: ["filled", "blank", "blank", "blank", "blank"] }));
put("srch", L.SEARCHER_D, O.person(L.SEARCHER_D, { id: "srch", role: "attacker", scale: 0.4 }));
// ② ePBS / FOCIL
wput("relaysm", RELAY_SM, E1.sorter(RELAY_SM, { id: "relaysm", letters: 1, blockLabel: "R" }));
put("rota", L.ROTA_D, E9.rotaWheel(L.ROTA_D, { id: "rota", scale: 0.6, n: 8, plate: "提议者" }));
put("incl", L.INCL_D, O.doc(L.INCL_D, { id: "incl", standing: true, title: "包含列表" }));
JUNK.forEach((o, i) => put("junk" + i, o, O.envelope(o, { id: "junk" + i, scale: 0.3 }), 0, { grow: true }));
// ③ Based Rollup / 预确认
put("rota3", L.ROTA_D3, E9.rotaWheel(L.ROTA_D3, { id: "rota3", scale: 0.45, n: 6, plate: "L1", lamp: false }));
wput("clk", L.CLOCK_D, O.clock(L.CLOCK_D, { id: "clk" }));
wput("stake", L.SAFE_D, O.safe(L.SAFE_D, { id: "stake" }));
wput("slash", L.SEAL_D, O.seal(L.SEAL_D, { id: "slash", stamped: false, markText: "罚没", text: "违约" }));
SWAP.forEach((o, i) => put("sw" + i, o, O.envelope(o, { id: "sw" + i, scale: 0.35 }), 0, { grow: true }));
// ④ L2 排序器 / 跨链
wput("mp", L.MEMPOOL_D, E1.mempool(L.MEMPOOL_D, { id: "mp", n: 4, sign: "L2 排序器" }));
put("runner", RUNNER, O.person(RUNNER, { id: "runner", role: "attacker", scale: 0.3 }), 0, { grow: true });
wput("brg", L.BRIDGE_D, E1.bridge(L.BRIDGE_D, { id: "brg" }));
put("orc", L.ORACLE_D, E1.miniVend(L.ORACLE_D, { id: "orc", kind: "oracle", scale: 0.6 }));
L.AMM_D.forEach((o, i) => put("amm" + i, o, E8.ammPool(o, { id: "amm" + i, scale: 0.45, lvlL: 0.7, lvlR: 0.7 })));
// 防护角
put("pipe", L.PIPE_D.o, E1.pipe(L.PIPE_D.o, { id: "pipe", pts: L.PIPE_D.pts, flowColor: "#1f9d55" }));
put("ltr2", LTR2, E1.letter(LTR2, { id: "ltr2" }));
put("bot2", L.BOT_D2, E8.liqBot(L.BOT_D2, { id: "bot2", scale: 0.8, scr: "清算" }));
wput("shd", L.SHIELD_D, O.shield(L.SHIELD_D, { id: "shd" }), 0, { grow: true });
wput("clk2", CLK2, O.clock(CLK2, { id: "clk2" }));

// native SVG: zone tags C / D + cyan route
const route = L.ROUTE.map((q) => Wp(q.u, q.v).map((n) => Math.round(n)).join(",")).join(" ");
add(L.ROUTE[0], `<polyline points="${route}" fill="none" stroke="#2aa3c9" stroke-width="5" stroke-dasharray="18 14" opacity="0.7"/>`, -400);
const zoneTag = (o, txt) => { const [x, y] = at(o); return `<g><rect x="${x - 110}" y="${y - 24}" width="220" height="54" rx="10" fill="#fff" stroke="#2aa3c9" stroke-width="3"/><text x="${x}" y="${y + 13}" font-size="30" font-weight="700" text-anchor="middle" fill="#1d6f8c">${txt}</text></g>`; };
add(L.ZONE_TAGS.C, zoneTag(L.ZONE_TAGS.C, "C · 数据档案馆"), -300);
add(L.ZONE_TAGS.D, S.hid("ztD", zoneTag(L.ZONE_TAGS.D, "D · 叫号大厅")), -300);
// 20-dot matrix (~$1M each), starts on the bot and flows out to DOTS_D
const [dgx, dgy] = at(L.DOTS_D), [bx, by] = A.bot.center;
const dots = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) dots.push(`<circle cx="${dgx + 20 + c * 40}" cy="${dgy + 10 + r * 20}" r="7" fill="#e0453a"/>`);
add(L.DOTS_D, S.hid("dots", dots.join("")), 60);
const DOT_DX = Math.round(bx - (dgx + 100)), DOT_DY = Math.round(by - (dgy + 40));
// gold priority lane over the mempool
const [ex, ey] = A.mp.entry, [xx, xy] = A.mp.exit;
add(L.MEMPOOL_D, S.hid("lane", `<line x1="${ex}" y1="${ey}" x2="${xx}" y2="${xy}" stroke="#e2a72e" stroke-width="16" stroke-linecap="round" opacity="0.9"/>`), 40);
const SWAP_DX = Math.round(at(SWAP[1])[0] - at(SWAP[0])[0]), SWAP_DY = Math.round(at(SWAP[1])[1] - at(SWAP[0])[1]);

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
PLATE_TXT.forEach((_, i) => lb("lb-plc" + i, up(A["plc" + i].top, 8), ["L1 Blob", "外部数据层", "委员会"][i], "lab-cs lab-sm"));
lb("lb-magc", up(A.magc.top, 8), "L2BEAT", "lab-ink lab-sm");
lb("lb-hatc", up(A.hatc.top, 10), "逃生舱", "lab-ink lab-sm");
lb("lb-relay", up(A.relay.top, 8), "Relay", "lab-ink");
lb("lb-hdr", up(A.hdr.top, 6), "区块头 · 未验证", "lab-r lab-sm");
lb("lb-hdr-ok", up(A.relay.top, 60), "检查灯：未亮", "lab-ink lab-sm");
lb("lb-bdl", up(A.bdl.top, 8), "交易捆绑包 · 被拆开", "lab-rs lab-sm");
lb("lb-bot", up(A.bot.top, 8), "套利机器人", "lab-ink lab-sm");
lb("lb-dots", [dgx + 214, dgy + 40], "约 2000 万美元<br>（资料口径）", "lab-r lab-sm", "l");
lb("lb-ltr", up(A.ltr.top, 6), "交易", "lab-cs lab-sm");
const RING = [["ltr", "①"], ["bot", "②"], ["bdl", "③"], ["relay", "④"], ["hdr", "⑤"]];
RING.forEach(([k, n], i) => lb("lb-n" + i, up(A[k].top, k === "relay" ? 120 : k === "hdr" ? 80 : k === "bdl" ? 70 : k === "bot" ? 70 : 60), n, "lab-cs lab-sm", "b"));
lb("lb-w0", up(A.auc.top, 10), "①", "lab-cs"); lb("lb-w1", up(A.rota.top, 10), "②", "lab-cs");
lb("lb-w2", up(A.rota3.top, 10), "③", "lab-cs"); lb("lb-w3", up(A.mp.top, 10), "④", "lab-cs");
lb("lb-auc", up(A.auc.top, 8), "① 订单流拍卖", "lab-ink");
lb("lb-chq", up(A.chq.top, 8), "提示字段", "lab-ink lab-sm");
lb("lb-chq-bad", up(A.chq.top, 8), "露出太多 → 被反推", "lab-rs lab-sm");
lb("lb-chq-ok", up(A.chq.top, 8), "路径 · 滑点 隐藏", "lab-gs lab-sm");
lb("lb-srch", up(A.srch.top, 6), "搜索者", "lab-r lab-sm");
lb("lb-rebate", up(A.auc.center, -40), "返佣 → 用户", "lab-gs lab-sm", "t");
lb("lb-steal", up(A.auc.center, -40), "返佣被私吞", "lab-rs lab-sm", "t");
lb("lb-censor", up(A.srch.top, 50), "交易被审查 ✕", "lab-rs lab-sm");
lb("lb-multi", up(A.auc.top, 8), "多家拍卖方竞争", "lab-gs");
lb("lb-rota", up(A.rota.top, 8), "② 提议者 · 协议内", "lab-ink");
lb("lb-incl", up(A.incl.top, 6), "包含列表", "lab-cs lab-sm");
lb("lb-relaysm", up(A.relaysm.top, 6), "链下 Relay", "lab-ink lab-sm");
lb("lb-free", up(A.incl.top, 6), "免费期权 · 垃圾填满", "lab-rs lab-sm");
lb("lb-rota3", up(A.rota3.top, 8), "③ L1 提议者", "lab-ink lab-sm");
lb("lb-clk", up(A.clk.top, 8), "毫秒级", "lab-cs lab-sm");
lb("lb-pre", up(A.sw0.top, 40), "预确认 ✓", "lab-gs lab-sm");
lb("lb-pre-bad", up(A.sw0.top, 40), "违约：重排", "lab-rs lab-sm");
lb("lb-stake", up(A.stake.top, 8), "质押担保", "lab-ink lab-sm");
lb("lb-slash", up(A.slash.top, 8), "罚没", "lab-rs lab-sm");
lb("lb-mp", up(A.mp.top, 8), "④ 优先车道 · Timeboost", "lab-ink");
lb("lb-runner", up(A.runner.top, 6), "垄断", "lab-rs lab-sm");
lb("lb-orc", up(A.orc.top, 8), "预言机 · 慢半拍", "lab-r lab-sm");
lb("lb-brg", up(A.brg.top, -10), "跨链", "lab-ink lab-sm");
lb("lb-amm", up(A.amm1.top, 8), "多链流动性被抽走", "lab-rs lab-sm");
lb("lb-pipe", up(A.pipe.mid, 30), "私有订单流", "lab-gs");
lb("lb-out", up(A.pipe.end, -50), "到手 ≥ 1,980", "lab-gs lab-sm", "t");
lb("lb-clk2", up(A.clk2.top, 8), "60 秒过期", "lab-cs lab-sm");
lb("lb-bot2", up(A.bot2.top, 8), "清算", "lab-ink lab-sm");
lb("lb-pub", up(A.shd.top, 8), "<s>公开套利</s>", "lab-r lab-sm");

// ---------------------------------------------------------------- 屏幕层卡片
const CA = { x: 60, y: 300, w: 600 };
const cardA = codeCard("ca", { ...CA, head: "大额兑换 · 防护参数", tag: "示意", mono: true, rows: [
  "route = privateRPC  <span style='color:#888'>// 不进公开池</span>",
  "amountIn = 1000",
  "amountOutMin = 1980",
  "deadline = now + 60",
] });
S.curve("cv-a2", [CA.x + CA.w + 4, codeRowY(CA.y, 2)], S.scr("protectDc", A.pipe.end), { color: "#1f9d55" });
S.curve("cv-a3", [CA.x + CA.w + 4, codeRowY(CA.y, 3)], S.scr("protectDc", A.clk2.top), { color: "#1f9d55" });
const html = evt("ev", `<b>MEV-Boost Relay 事件</b><br>2023 年 4 月 · 以太坊<br><span style="font-size:0.8em">来源：Flashbots 复盘 · 安全公司分析</span>`, { color: "#e0453a" })
  + kw("kw-trust", `环节越多，<b>信任点</b>越多 ${gtag("解读")}`, { x: 600, y: 170, size: 40, accent: "#e0453a" })
  + cardA;
const css = "";

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {};
const t = (x) => f(x);
const PIPE_IN = at(L.PIPE_D.o).map((n) => Math.round(n));
// grid / box cover assessC (zone C east end) through protectD (zone D east end)
const BOX = [7500, -1400, 6400, 2700];
const CORN = [[BOX[0], BOX[1]], [BOX[0] + BOX[2], BOX[1]], [BOX[0], BOX[1] + BOX[3]], [BOX[0] + BOX[2], BOX[1] + BOX[3]]].map(([x, y]) => G(x, y));
const GRID = { u0: Math.floor(Math.min(...CORN.map((q) => q.u))), u1: Math.ceil(Math.max(...CORN.map((q) => q.u))), v0: Math.floor(Math.min(...CORN.map((q) => q.v))), v1: Math.ceil(Math.max(...CORN.map((q) => q.v))) };

S.build({
  cam0: "assessC", sub: "谁先排队谁动手",
  grid: GRID, box: BOX,
  shown: ["#lb-plc0", "#lb-plc1", "#lb-plc2", "#lb-magc", "#lb-hatc"], css, html,
  terms: [
    { id: "t0", t: "Relay", d: "在构建者和提议者之间转交区块的中继", at: w("Relay", 2) },
    { id: "t1", t: "捆绑包", d: "必须按顺序一起执行的一组交易", at: w("捆绑包", 3) },
    { id: "t2", t: "订单流拍卖", d: "让构建者竞价执行权并返还部分收益", at: w("订单流拍卖", 7) },
    { id: "t3", t: "ePBS", d: "协议内的提议者与构建者分离", at: w("ePBS", 12) },
    { id: "t4", t: "包含列表", d: "规定区块必须收录的交易清单", at: w("包含列表", 12) },
    { id: "t5", t: "预确认", d: "出块前给出的带担保的打包承诺", at: w("预确认", 15) },
    { id: "t6", t: "罚没", d: "违约时扣掉质押的资金", at: w("罚没", 18) },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。      // ===== L0 再看交易怎么排队，怎么出块。
      out("#lb-plc0, #lb-plc1, #lb-plc2, #lb-magc, #lb-hatc", ${t(LS[0] + 0.1)}); cam(${t(LS[0] + 0.3)}, "relayD", 1.8);
      fadeIn("#ztD", ${t(LS[0] + 1.2)}); pop("#lb-relay", ${t(LS[0] + 1.9)}); pop("#lb-ltr", ${t(LS[0] + 2.1)}); pop("#lb-bot", ${t(LS[0] + 2.3)});
      // ===== L1 2023 年 4 月，以太坊上出过一次反杀事件。
      pop("#ev", ${t(LS[1] + 0.2)});
      // ===== L2 早期的 MEV-Boost Relay，在交出完整区块之前，没有严格验证区块头是否有效。
      bump("#relay", ${t(LS[2] + 0.3)}); pop("#lb-hdr", ${t(LS[2] + 1.2)}); flash("#hdr", ${t(LS[2] + 1.4)}); pop("#lb-hdr-ok", ${t(LS[2] + 2.4)});
      // ===== L3 一名恶意验证者借此，提前看到了搜索者的交易捆绑包，并把它拆开。
      out("#lb-hdr-ok, #ev", ${t(LS[3])}); X13.door(tl, "bdl", ${t(LS[3] + 0.8)}, true); X13.inside(tl, "bdl", ${t(LS[3] + 1.3)}, true, true); pop("#lb-bdl", ${t(LS[3] + 1.5)});
      // ===== L4 反过来，从套利机器人那里，拿走了约 2000 万美元。
      X8.botLamp(tl, "bot", ${t(LS[4] + 0.2)}); X8.botScr(tl, "bot", ${t(LS[4] + 0.6)}, "-$20M", true);
      fadeIn("#dots", ${t(LS[4] + 0.8)}, 0.1); tl.fromTo("#dots circle", { x: ${DOT_DX}, y: ${DOT_DY}, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: "power2.out" }, ${t(LS[4] + 0.8)});
      pop("#lb-dots", ${t(LS[4] + 2.0)});
      // ===== L5 从下单到出块，环节越多，信任点就越多。
      [0, 1, 2, 3, 4].forEach((i) => pop("#lb-n" + i, ${t(LS[5] + 0.3)} + i * 0.25, 0.2)); flash("#lb-n0, #lb-n1, #lb-n2, #lb-n3, #lb-n4", ${t(LS[5] + 1.8)}, 2);
      out("#lb-relay", ${t(LS[5] + 0.2)}); pop("#kw-trust", ${t(LS[5] + 0.6)});
      // ===== L6 现在的 MEV 供应链，多出了四类新边界。
      out("#kw-trust, #lb-n0, #lb-n1, #lb-n2, #lb-n3, #lb-n4, #lb-ltr, #lb-bot, #lb-hdr, #lb-bdl, #lb-dots", ${t(LS[6] - 0.2)});
      cam(${t(LS[6])}, "D", 1.4); [0, 1, 2, 3].forEach((i) => pop("#lb-w" + i, ${t(LS[6] + 1.2)} + i * 0.3, 0.2));
      // ===== L7 第一类，订单流拍卖，比如 MEV-Share。
      out("#lb-w0, #lb-w1, #lb-w2, #lb-w3", ${t(LS[7] - 0.2)}); cam(${t(LS[7])}, "ofaD", 1.4);
      pop("#lb-auc", ${t(LS[7] + 1.3)}); X7.gavel(tl, "auc", ${t(LS[7] + 1.6)}); pop("#lb-chq", ${t(LS[7] + 1.8)}); pop("#lb-srch", ${t(LS[7] + 2.0)});
      // ===== L8 它把一部分 MEV 返还给用户。
      pop("#lb-rebate", ${t(LS[8] + 0.3)});
      // ===== L9 风险是，提示字段透露太多，搜索者能反推出你的交易。
      X9.fields(tl, "chq", ${t(LS[9] + 0.5)}, [null, "warn", "warn", null, null]); bump("#srch", ${t(LS[9] + 1.4)});
      grow("ghost", ${t(LS[9] + 2.0)}); out("#lb-chq", ${t(LS[9] + 1.8)}); pop("#lb-chq-bad", ${t(LS[9] + 2.0)});
      // ===== L10 或者拍卖运营方，私吞返佣，审查交易。
      out("#lb-rebate", ${t(LS[10] + 0.2)}); pop("#lb-steal", ${t(LS[10] + 0.4)}); pop("#lb-censor", ${t(LS[10] + 1.6)});
      // ===== L11 对策是少暴露字段，隐藏精确路径和滑点，并让多家拍卖方竞争。
      out("#ghost, #lb-chq-bad, #lb-steal, #lb-censor", ${t(LS[11] + 0.2)}); X9.fields(tl, "chq", ${t(LS[11] + 0.4)}, [null, "blank", "blank", null, null]);
      pop("#lb-chq-ok", ${t(LS[11] + 0.8)}); out("#lb-auc", ${t(LS[11] + 2.0)}); pop("#lb-multi", ${t(LS[11] + 2.2)}); X7.gavel(tl, "auc", ${t(LS[11] + 3.4)}); bump("#lb-chq-ok", ${t(LS[11] + 4.6)});
      // ===== L12 第二类，协议内的提议者构建者分离 ePBS，和强制包含列表 FOCIL。
      out("#lb-chq-ok, #lb-multi, #lb-srch", ${t(LS[12] - 0.2)}); cam(${t(LS[12])}, "pbsD", 1.4);
      pop("#lb-rota", ${t(LS[12] + 1.3)}); X9.spin(tl, "rota", ${t(LS[12] + 1.4)}, 1.2, 2); pop("#lb-incl", ${t(LS[12] + 2.4)});
      // ===== L13 它们去掉了对链下 Relay 的中心化信任。
      pop("#lb-relaysm", ${t(LS[13] + 0.2)}); out("#relaysm, #lb-relaysm", ${t(LS[13] + 1.4)}, 0.8);
      // ===== L14 但要防范免费期权，和用垃圾交易填满包含列表。
      [0, 1, 2, 3].forEach((i) => grow("junk" + i, ${t(LS[14] + 0.6)} + i * 0.2)); out("#lb-incl", ${t(LS[14] + 1.2)}); pop("#lb-free", ${t(LS[14] + 1.4)});
      // ===== L15 第三类，Based Rollup 和预确认。
      X9.lamp(tl, "rota3", ${t(LS[15] + 0.3)}, true); bump("#rota3", ${t(LS[15] + 0.3)}); pop("#lb-rota3", ${t(LS[15] + 0.5)});
      // ===== L16 L1 提议者直接给 L2 排序，提前给出毫秒级的确认承诺。
      KIT.clock(tl, "clk", ${t(LS[16] + 0.6)}, 0.5, 5); pop("#lb-clk", ${t(LS[16] + 0.8)});
      grow("sw0", ${t(LS[16] + 1.4)}); grow("sw1", ${t(LS[16] + 1.6)}); pop("#lb-pre", ${t(LS[16] + 2.2)});
      // ===== L17 风险是违约，签了预确认却没打包，或者重排交易去套利。
      out("#lb-pre", ${t(LS[17] + 0.4)}); pop("#lb-pre-bad", ${t(LS[17] + 0.6)});
      tl.to("#sw0", { x: ${SWAP_DX}, y: ${SWAP_DY}, duration: 0.6 }, ${t(LS[17] + 1.8)}); tl.to("#sw1", { x: ${-SWAP_DX}, y: ${-SWAP_DY}, duration: 0.6 }, ${t(LS[17] + 1.8)}); flash("#lb-pre-bad", ${t(LS[17] + 3.2)}, 2);
      // ===== L18 所以提供方要质押担保，违约时由链上合约罚没。
      pop("#lb-stake", ${t(LS[18] + 0.3)}); KIT.door(tl, "stake", ${t(LS[18] + 0.5)}, 90, 0.8);
      bump("#slash", ${t(LS[18] + 2.0)}); pop("#lb-slash", ${t(LS[18] + 2.1)}); KIT.door(tl, "stake", ${t(LS[18] + 2.6)}, 0, 0.6);
      // ===== L19 第四类，L2 排序器和跨链 MEV。
      out("#lb-rota, #lb-free, #lb-rota3, #lb-clk, #lb-pre-bad, #lb-stake, #lb-slash", ${t(LS[19] - 0.2)}); cam(${t(LS[19])}, "l2D", 1.4);
      pop("#lb-brg", ${t(LS[19] + 1.3)});
      // ===== L20 比如 Arbitrum 的 Timeboost，拍卖一条优先车道。
      fadeIn("#lane", ${t(LS[20] + 0.5)}, 0.5); pop("#lb-mp", ${t(LS[20] + 0.8)});
      // ===== L21 排序器可能垄断延迟套利。
      grow("runner", ${t(LS[21] + 0.2)}); pop("#lb-runner", ${t(LS[21] + 0.6)});
      // ===== L22 跨链套利者，会利用预言机更新的时间差，抽走多条链的流动性。
      X1.needle(tl, "orc", ${t(LS[22] + 1.2)}, 40, 1.4); pop("#lb-orc", ${t(LS[22] + 1.0)});
      X8.poolLevel(tl, "amm0", ${t(LS[22] + 2.4)}, 0.2, 0.2, 1.0); X8.poolLevel(tl, "amm1", ${t(LS[22] + 2.4)}, 0.2, 0.2, 1.0); pop("#lb-amm", ${t(LS[22] + 2.8)});
      // ===== L23 用户和协议这边，大额兑换走可信的私有订单流。
      out("#lb-brg, #lb-mp, #lb-runner, #lb-orc, #lb-amm", ${t(LS[23] - 0.2)}); cam(${t(LS[23])}, "protectDc", 1.4);
      pop("#lb-pipe", ${t(LS[23] + 1.4)}); X1.walk(tl, "ltr2", ${t(LS[23] + 1.6)}, 0.8, [${JSON.stringify(PIPE_IN)}]); out("#ltr2", ${t(LS[23] + 2.4)}, 0.3);
      fadeIn("#pipe-flow", ${t(LS[23] + 2.4)}, 0.3); X1.dash(tl, "pipe-flow", ${t(LS[23] + 2.4)}, 6, -300); pop("#ca", ${t(LS[23] + 1.8)});
      // ===== L24 同时设好最少到手数量，和较短的过期时间。
      hot("#ca-r2", ${t(LS[24] + 0.3)}); draw("cv-a2", ${t(LS[24] + 0.4)}); pop("#lb-out", ${t(LS[24] + 0.9)});
      hot("#ca-r3", ${t(LS[24] + 1.8)}); draw("cv-a3", ${t(LS[24] + 1.9)}); pop("#lb-clk2", ${t(LS[24] + 2.3)}); KIT.clock(tl, "clk2", ${t(LS[24] + 2.3)}, 0.6, 10);
      // ===== L25 协议也不要把清算，做成谁都能抢的公开套利。
      out("#ca, #cv-a2, #cv-a3, #lb-out, #lb-clk2, #lb-pipe", ${t(LS[25] - 0.2)}); cam(${t(LS[25])}, "protectD", 1.2);
      pop("#lb-bot2", ${t(LS[25] + 1.0)}); grow("shd", ${t(LS[25] + 1.4)}); pop("#lb-pub", ${t(LS[25] + 2.0)});
`,
});
