// ep19「模块化街区」shared world layout — one continuous isometric world, fixed for all six segments:
//   import { SAFE_A, SEAL_A, GRADER_A, PROOF_A, SORTER_A, CAB_A, SIGNERS_A, MERKLE_A, HATCH_A, USERS_A, PHONE_A, CHAIN_A, TITLE_A,
//            BANK_TAGS, SAFE_B, DOC_B, DISP_B, BOARD_B, CUSTOMERS_B, SORTER_B, BEACON_B, LINKS_B,
//            BROWSER_B, MEMPOOL_B, BUILDER_B, DA_B, RPC_B, ATKS_B, CHAIN_B, RING_B,
//            SORTER_C, ENVS_C, CAGE_C, DOC_C, BRIDGE_C, CAB_C, HOUR_C, BURN_C, RACK_C, BUCKET_C,
//            SIGNERS_C, SIGS_C, BYTE_C, MAGS_C, ECLIPSE_C, PBRIDGE_C, METER_C, PROOF_C, PLATES_C, MAG_C, HATCH_C,
//            SORTER_D, DOC_D, CONT_D, BOT_D, DOTS_D, AUCTION_D, CHEQUE_D, SEARCHER_D, ROTA_D, INCL_D, ROTA_D3, CLOCK_D, SAFE_D, SEAL_D,
//            MEMPOOL_D, BRIDGE_D, ORACLE_D, AMM_D, PIPE_D, PIPE_AREA_D, BOT_D2, SHIELD_D,
//            DNS_E, DOC_E, TLOCK_E, SEALS_E, HOUR_E, BROWSER_E, GATE_E, RACK_E, DNS_E2,
//            BOARD_E, RPC_E, FORK_E, BOT_E, DESK_E, BEACON_E, SIG_E, RACKS_E, RPC_E2, SCALE_E,
//            DESK_F, DOCS_F, USER_F, PHONE_F, BOOKMARK_F, HATCH_F, SIGN_F,
//            LETTER, ZONE_TAGS, ROUTE,
//            EXT, rect, fit, ZONE_RECTS, CAMS, world } from "../../shared/layout.mjs";
// (from ep19/segN/src/build-story.mjs). Positions only; ids, states, labels and per-shot opts stay in each segment.
// World (u, v) ground coords; projection = kit/iso.mjs Wp(u,v,z) = (u·0.819 + v·0.574, −u·0.287 + v·0.410 − z·0.866).
// +u runs to the upper-right on screen, +v to the lower-right; front (+v) faces look at the viewer.
// Every position is written as S(X, Y) = the world point whose ground lands on world-canvas px (X, Y) (iso.G, rounded) —
// so the numbers read as on-screen ground positions at camera scale 1. `scale` = the opts.scale to pass to the object.
// SCALE CAVEAT (kit/SEGBASE.md 常见坑 1): objects that IGNORE opts.scale but carry a `scale` below MUST be put with the wrap helper
//   (translate · scale · translate around the ground point) and their anchors rescaled; rect() / CAMS already assume the scaled size.
//   Those are marked "wrap" in the comments: kit safe / seal / chain / phone / browserWin / rpc / rack / hourglass / bucket / clock / shield / desk,
//   E01 sorter / mempool / bridge / firewall / timeLock, E02 sigPaper, E03 slotCabinet, E05 thresholdMeter, E06 burnBox.
//   kit doc is sized with its own w / h (rect assumes the default size × the scale given here, so pick w / h ≈ default × scale).
//   Scale-aware (pass opts.scale): kit person / envelope, E01 miniVend, E06 shareDispenser, E07 auctionStand / scale, E08 ammPool / liqBot,
//   E09 cheque / rotaWheel, E12 merkleTree, E13 container, E14 gradingMachine, E16 forkSwitch, E20 dnsSignpost, ep19 escapeHatch / noticeBoard.
// Zones (world-canvas px, one street left → right, all ground points on Y ≈ −360..+480):
//   A Validium 金库 X ≈ −690..1640 · B 信任路线 X ≈ 2060..4580 · C 数据档案馆 X ≈ 4980..9070
//   · D 叫号大厅 X ≈ 9480..13490 · E 公告牌与网关 X ≈ 13920..17950 · F 服务台 X ≈ 18380..19660.
// Neighbouring zones are ≥ 400 canvas px apart edge to edge; inside a zone the corners also run left → right, so every
// close-up (CAMS) holds only its own corner. The cyan "交易路线" runs along ROUTE (ground, Y ≈ 400) under the zone tags.
// Native-SVG areas (zone tags, title card, dot matrix, cages, red link lines, pipe run) are a ground origin + a box kind in EXT.
import { Wp, G, camAt } from "../../kit/iso.mjs";

/** world ground point for world-canvas px (X, Y); extra fields (scale, z …) copied in */
const S = (X, Y, extra = {}) => { const q = G(X, Y); return { u: Math.round(q.u), v: Math.round(q.v), ...extra }; };
/** zone-local placer: positions below are written relative to the zone's anchor px */
const zone = (OX, OY) => (X, Y, extra) => S(OX + X, OY + Y, extra);
const sc = (k) => (q) => ({ ...q, scale: k });

// ---- A 最左·Validium 金库 (seg1 全段; seg2 L0): corners left → right = 金库 · 扣留 · 逃生舱
const a = zone(0, 0);
export const SAFE_A = a(-560, 0, { scale: 0.7 });          // kit safe "用户资金" (wrap 0.7), door closes red when locked
export const SEAL_A = a(-300, 60, { scale: 0.6 });         // kit seal "5 轮审计" green (wrap 0.6)
export const GRADER_A = a(-260, -120, { scale: 0.6 });     // E14 gradingMachine "ZK 验证器" 0.6 (green tick)
export const PROOF_A = a(-130, -20);                       // E02 proofCard "证明" (original size)
export const SORTER_A = a(200, -60, { scale: 0.55 });      // E01 sorter "排序器" blockLabel "状态根" (wrap 0.55; no walk on it)
export const CAB_A = a(560, -120, { scale: 0.55 });        // E03 slotCabinet "委员会仓库" (wrap 0.55), drawers shut, locked
export const SIGNERS_A = [a(470, 40), a(530, 70), a(590, 100)].map(sc(0.4)); // kit person signer ×3 "委员会" 0.4
export const MERKLE_A = a(300, 140, { scale: 0.6 });       // E12 merkleTree "余额 Merkle 证明" 0.6 (lower leaves blank)
export const HATCH_A = a(1000, 40, { scale: 1.3 });        // ep19 escapeHatch "L1 强制退出" 1.3 (stuck → red)
export const USERS_A = [a(860, 180), a(940, 210), a(1020, 240)].map(sc(0.4)); // kit person ×3 用户 0.4
export const PHONE_A = a(1130, 220, { scale: 0.5 });       // kit phone "提现失败" (wrap 0.5)
export const CHAIN_A = a(1320, -60, { scale: 0.5 });       // kit chain n 3 "L1" (wrap 0.5)
export const TITLE_A = a(1420, 200);                       // question card (native SVG), EXT.titleCard

// ---- B 中左·信任路线 (seg2 全段; seg3 L0): 比喻角 · 不成立角 · 五域环路
const b = zone(2900, 0);
export const BANK_TAGS = [b(-720, -300), b(-460, -360), b(-200, -300)]; // three boundary tags over the bank (native SVG), EXT.tag
export const SAFE_B = b(-700, 0, { scale: 0.5 });          // kit safe "保险库大门" (wrap 0.5)
export const DOC_B = b(-480, -40);                         // kit doc standing title "交易流水单" (default size, pinned on the wall)
export const DISP_B = b(-260, 20, { scale: 0.6 });         // E06 shareDispenser "叫号机" 0.6
export const BOARD_B = b(-60, 0);                          // ep19 noticeBoard "大堂公告牌" (scale 1)
export const CUSTOMERS_B = [b(-560, 140), b(-420, 170)].map(sc(0.4)); // kit person ×2 客户 0.4
export const SORTER_B = b(250, -40, { scale: 0.45 });      // E01 sorter small model (wrap 0.45) — red link lines to BOARD_B
export const BEACON_B = b(450, 110);                       // kit beacon "告警" (off, grey; original size)
export const LINKS_B = b(100, 160);                        // three red link lines area (native SVG) between SORTER_B and BOARD_B, EXT.links
export const BROWSER_B = b(800, -100, { scale: 0.5 });     // kit browserWin "前端 · ENS + IPFS" (wrap 0.5)
export const MEMPOOL_B = b(1150, -120, { scale: 0.45 });   // E01 mempool "订单流入口" (wrap 0.45)
export const BUILDER_B = b(1500, -60, { scale: 0.45 });    // E01 sorter "区块构建" (wrap 0.45)
export const DA_B = b(1350, 250, { scale: 0.45 });         // E03 slotCabinet "数据可用性层" (wrap 0.45)
export const RPC_B = b(950, 230, { scale: 0.6 });          // kit rpc "索引器" (wrap 0.6) → arrow back to BROWSER_B
export const ATKS_B = [b(640, 40), b(1040, 60), b(1660, 40), b(1520, 300), b(860, 330)].map(sc(0.35)); // kit person attacker ×5 0.35, one per domain
export const CHAIN_B = b(1150, 480, { scale: 0.4 });       // kit chain "主链共识" grey "不感知" (wrap 0.4), under the ring
export const RING_B = b(1130, 140);                        // loop arrows centre (native SVG): browser → mempool → builder → DA → rpc → browser

// ---- C 中间·数据档案馆 (seg3 全段; seg4 L0): 扣留角 · Blob 角 · 委员会 / DAS · 证明桥 · 评估角
const c = zone(6400, 0);
export const SORTER_C = c(-1320, -40, { scale: 0.55 });    // E01 sorter "排序器" (wrap 0.55)
export const ENVS_C = [c(-1100, -140), c(-990, -100), c(-880, -60)].map(sc(0.5)); // kit envelope ×3 (scale 0.5), red, locked in
export const CAGE_C = c(-990, -100);                       // red "柜" frame round the envelopes (native SVG), EXT.cage — deliberately encloses ENVS_C
export const DOC_C = c(-1250, 150, { scale: 0.6 });        // kit doc "区块头 · 状态根" (w / h ≈ 0.6 of default)
export const BRIDGE_C = c(-950, 200, { scale: 0.4 });      // E01 bridge "挑战者" small (wrap 0.4), empty-handed
export const CAB_C = c(-450, -80, { scale: 0.6 });         // E03 slotCabinet title "Blob" (wrap 0.6)
export const HOUR_C = c(-230, 40, { scale: 0.5 });         // kit hourglass "约 18 天" (wrap 0.5)
export const BURN_C = c(-60, -40, { scale: 0.5 });         // E06 burnBox "自动修剪" (wrap 0.5)
export const RACK_C = c(-300, 230, { scale: 0.5 });        // kit rack "新节点" red X (wrap 0.5)
export const BUCKET_C = c(-60, 200, { scale: 0.6 });       // kit bucket "自建归档" green (wrap 0.6)
export const SIGNERS_C = [c(200, -60), c(280, -90), c(360, -60), c(240, 30), c(320, 30)].map(sc(0.35)); // kit person signer ×5 "委员会" 0.35
export const SIGS_C = [c(160, 180), c(250, 200), c(340, 220), c(430, 240), c(520, 260)].map(sc(0.5)); // E02 sigPaper ×5 (wrap 0.5)
export const BYTE_C = c(560, -260);                        // E03 byteBlock "纠删码数据块" (cell / n default)
export const MAGS_C = [c(520, 40), c(720, 40), c(920, 40)]; // kit magnifier ×3 "轻节点抽查" (original size, z default)
export const ECLIPSE_C = [c(860, 120), c(980, 120), c(920, 170)].map(sc(0.35)); // kit person attacker ×3 round MAGS_C[2] "日蚀攻击" 0.35
export const PBRIDGE_C = c(1300, 0, { scale: 0.55 });      // E01 bridge "证明桥 · Blobstream" booth (wrap 0.55)
export const METER_C = c(1640, -120, { scale: 0.55 });     // E05 thresholdMeter "多签" (wrap 0.55), red when broken
export const PROOF_C = c(1650, 120);                       // E02 proofCard "数据已可用" (original size; red = forged)
export const PLATES_C = [c(1950, -100), c(2250, -100), c(2550, -100)]; // E01 signBoard plate ×3 "L1 Blob" "外部数据层" "委员会" (default size)
export const MAG_C = c(2150, 250);                         // kit magnifier "L2BEAT" (original size)
export const HATCH_C = c(2450, 200, { scale: 0.7 });       // ep19 escapeHatch small (reuse) 0.7

// ---- D 中右·叫号大厅 (seg4 全段; seg5 L0): 事件角 · ① OFA · ② PBS · ③ 预确认 · ④ L2 · 防护角
const d = zone(11100, 0);
export const SORTER_D = d(-1500, -60, { scale: 0.55 });    // E01 sorter "Relay" (wrap 0.55; no walk on it)
export const DOC_D = d(-1250, 120, { scale: 0.6 });        // kit doc "区块头" red dashed = unverified (w / h ≈ 0.6)
export const CONT_D = d(-1150, -60, { scale: 0.5 });       // E13 container "交易捆绑包" 0.5 (door opens, red)
export const BOT_D = d(-950, 40, { scale: 0.8 });          // E08 liqBot "套利机器人" 0.8
export const DOTS_D = d(-1500, 220);                       // 20-dot matrix "约 2000 万美元" (native SVG), EXT.dots20
export const AUCTION_D = d(-650, -40, { scale: 0.6 });     // E07 auctionStand "订单流拍卖 · MEV-Share" 0.6
export const CHEQUE_D = d(-450, 80, { scale: 0.7 });       // E09 cheque "提示字段" 0.7 (field slots partly covered)
export const SEARCHER_D = d(-520, 240, { scale: 0.4 });    // kit person attacker "搜索者" 0.4
export const ROTA_D = d(-100, -60, { scale: 0.6 });        // E09 rotaWheel "提议者" 0.6
export const INCL_D = d(100, -60);                         // kit doc standing title "包含列表" (default size), stuffed with grey junk letters
export const ROTA_D3 = d(350, -80, { scale: 0.45 });       // E09 rotaWheel "L1 提议者" 0.45
export const CLOCK_D = d(500, -140, { scale: 0.5 });       // kit clock "毫秒级预确认" (wrap 0.5)
export const SAFE_D = d(400, 140, { scale: 0.45 });        // kit safe "质押担保" (wrap 0.45)
export const SEAL_D = d(600, 120, { scale: 0.5 });         // kit seal "罚没" red (wrap 0.5)
export const MEMPOOL_D = d(950, -60, { scale: 0.5 });      // E01 mempool "优先车道 · Timeboost" (wrap 0.5)
export const BRIDGE_D = d(1300, -120, { scale: 0.4 });     // E01 bridge "跨链" small (wrap 0.4)
export const ORACLE_D = d(1250, 150, { scale: 0.6 });      // E01 miniVend kind oracle "预言机" 0.6
export const AMM_D = [d(1500, 80), d(1650, 180)].map(sc(0.45)); // E08 ammPool ×2 "多链流动性" 0.45 (levels drop)
export const PIPE_D = { o: d(1880, -80), pts: [[0, 0, 60], [440, 0, 60]] }; // E01 pipe "私有订单流" closed pipe: put(id, PIPE_D.o, E1.pipe(PIPE_D.o, { id, pts: PIPE_D.pts }))
export const PIPE_AREA_D = d(1850, -80);                   // the pipe's screen area, EXT.pipeRun
export const BOT_D2 = d(2050, 120, { scale: 0.8 });        // E08 liqBot "清算" 0.8
export const SHIELD_D = d(2350, 100, { scale: 0.6 });      // kit shield (wrap 0.6)

// ---- E 右·公告牌与网关 (seg5 全段; seg6 L0): 前端角 · 网关角 · 索引角 · 防御角
const e = zone(15450, 0);
export const DNS_E = e(-1500, 0, { scale: 0.7 });          // E20 dnsSignpost "ENS 域名" 0.7
export const DOC_E = e(-1300, 140, { scale: 0.6 });        // kit doc title "contenthash" (w / h ≈ 0.6)
export const TLOCK_E = e(-1150, -60, { scale: 0.6 });      // E01 timeLock "时间锁" (wrap 0.6)
export const SEALS_E = [e(-950, -80), e(-800, -40), e(-650, 0)].map(sc(0.45)); // kit seal ×3 "多签" (wrap 0.45 each)
export const HOUR_E = e(-900, 140, { scale: 0.45 });       // kit hourglass "到期" (wrap 0.45)
export const BROWSER_E = e(-300, -40, { scale: 0.6 });     // kit browserWin "用户浏览器" (wrap 0.6), page2 red when hijacked
export const GATE_E = e(0, 40, { scale: 0.5 });            // E01 firewall len 140 open "公共网关" (wrap 0.5; reader = 证书)
export const RACK_E = e(280, -40, { scale: 0.5 });         // kit rack "IPFS 节点" CID tag green (wrap 0.5)
export const DNS_E2 = e(-100, 220, { scale: 0.5 });        // E20 dnsSignpost small "主站 DNS" 0.5
export const BOARD_E = e(750, -60);                        // ep19 noticeBoard "索引器读数" rows 余额 / 授权 / 价格 (scale 1)
export const RPC_E = e(1000, -40, { scale: 0.6 });         // kit rpc "第三方索引器" (wrap 0.6)
export const FORK_E = e(1150, 120, { scale: 0.55 });       // E16 forkSwitch "链重组" 0.55
export const BOT_E = e(950, 160, { scale: 0.6 });          // E08 liqBot small "交易机器人" 0.6
export const DESK_E = e(1350, -60, { scale: 0.6 });        // kit desk "交易所风控" (wrap 0.6)
export const BEACON_E = e(1550, 40);                       // kit beacon "告警" off (original size)
export const SIG_E = e(1900, -40, { scale: 0.6 });         // E02 sigPaper "签名发布包" (wrap 0.6)
export const RACKS_E = [e(2100, -60), e(2250, 0)].map(sc(0.5)); // kit rack ×2 "独立节点" (wrap 0.5 each)
export const RPC_E2 = e(2120, 190, { scale: 0.6 });        // kit rpc "自建索引" (wrap 0.6)
export const SCALE_E = e(2450, 120, { scale: 0.6 });       // E07 scale "交叉比对" 0.6 (diff 0 green / unequal red)

// ---- F 最右·服务台 (seg6 全段)
const g = zone(19050, 0);
export const DESK_F = g(0, -40, { scale: 0.7 });           // kit desk "服务台" (wrap 0.7)
export const DOCS_F = [g(-620, -20), g(-490, 0), g(-360, 20), g(-230, 40)].map(sc(0.6)); // kit doc standing ×4 (w / h ≈ 0.6) "数据可用性模式" "Blob 归档" "ENS 多签" "读数对账"
export const USER_F = g(220, 120, { scale: 0.5 });         // kit person 用户 0.5
export const PHONE_F = g(330, 160, { scale: 0.5 });        // kit phone "MEV 保护 · 低滑点" (wrap 0.5)
export const BOOKMARK_F = g(500, -40);                     // E01 signBoard plate "书签" (default size)
export const HATCH_F = g(250, -180, { scale: 0.7 });       // ep19 escapeHatch small "无许可退出" 0.7
export const SIGN_F = g(-260, -300);                       // E01 signBoard plate "服务台" (default size)

// ---- hero letter (E01 letter, original size, teal, tag "交易") — its resting spot in each zone (walk targets: add z / lift as usual)
export const LETTER = {
  A: a(-560, 160),    // in front of the vault
  B: b(800, 60),      // at the front-end (start of the ring)
  C: c(-1250, 60),    // in front of the sorter that withholds data
  D: d(-1400, 60),    // in front of the Relay
  E: e(-300, 100),    // in front of the user's browser
  F: g(140, 80),      // back at the service desk
};
// ---- zone tags on the ground (native SVG, EXT.zoneTag) + the cyan route polyline through them (world ground points)
export const ZONE_TAGS = { A: a(250, 330), B: b(400, 420), C: c(300, 420), D: d(300, 350), E: e(500, 350), F: g(0, 300) };
export const ROUTE = [S(-900, 400), ...Object.values(ZONE_TAGS).map((q) => ({ u: q.u, v: q.v })), S(19900, 400)];

// ---------------------------------------------------------------- framing
// Each object's on-screen footprint relative to its ground point, world-canvas px at scale 1 (measured from the rendered SVGs with
// default opts: visible geometry only, contact shadows / glow and hidden layers excluded). [x0, y0, x1, y1]; y0 includes signs / heads.
export const EXT = {
  safe: [-180, -376, 181, 82], seal: [-146, -142, 147, 69], docStanding: [-84, -261, 82, 23], docFlat: [-156, -85, 156, 82],
  chain3: [-213, -171, 213, 85], envelope: [-96, -47, 96, 45], phone: [-70, -195, 58, 27], person: [-50, -208, 50, 7], personAtk: [-50, -229, 50, 7],
  browserWin: [-201, -332, 201, 81], rpc: [-77, -258, 78, 38], rack: [-113, -349, 113, 51], hourglass: [-56, -201, 56, 28], bucket: [-76, -164, 76, 28],
  magnifier: [-58, -260, 120, -105], beacon: [-61, -118, 61, 30], clock: [-76, -193, 61, 2], shield: [-68, -218, 64, 28], desk: [-147, -272, 147, 74],
  sorter: [-211, -281, 253, 76], mempool: [-305, -346, 305, 139], bridge: [-367, -208, 367, 207], firewall140: [-133, -209, 133, 49],
  timeLock: [-64, -182, 64, 27], miniVendOracle: [-72, -261, 72, 31], letter: [-28, -56, 26, 0], signPlate: [-146, -245, 119, 54],
  proofCard: [-61, -158, 59, 23], sigPaper: [-84, -264, 79, 31], slotCabinet: [-209, -467, 209, 90], byteBlock: [-7, -74, 171, 5],
  thresholdMeter: [-52, -290, 71, 26], shareDispenser: [-78, -204, 82, 187], burnBox: [-120, -202, 120, 58], auctionStand: [-114, -307, 88, 84],
  scaleE7: [-89, -212, 89, 39], ammPool: [-136, -215, 136, 61], liqBot: [-40, -77, 45, 20], cheque: [-75, -124, 74, 24], rotaWheel: [-112, -113, 112, 56],
  merkleTree: [-92, -182, 92, 39], container: [-108, -129, 108, 47], gradingMachine: [-91, -128, 91, 43], forkSwitch: [-44, -116, 53, 23],
  dnsSignpost: [-43, -222, 127, 20], escapeHatch: [-78, -61, 78, 37], noticeBoard: [-100, -193, 100, 38],
  // native-SVG areas, from their ground origin
  titleCard: [-220, -140, 220, 10], tag: [-120, -30, 120, 10], zoneTag: [-110, -24, 110, 30], links: [-140, -60, 140, 20],
  ring: [-90, -30, 90, 30], cage: [-170, -100, 170, 70], dots20: [0, 0, 200, 80], pipeRun: [0, -120, 400, 20],
};
// rect(o, kind, scale) → world-canvas bbox [x0, y0, x1, y1] of that object standing at o
export const rect = (o, kind, scale = o.scale ?? 1) => { const [X, Y] = Wp(o.u, o.v); const q = EXT[kind]; return [X + q[0] * scale, Y + q[1] * scale, X + q[2] * scale, Y + q[3] * scale]; };
// fit(rects, screenRect, kmax) → camera {x, y, scale} for KIT.cam / KIT.camSet, fitting the union of rects into screenRect
export const fit = (rects, [x0, y0, x1, y1], kmax = 1.4) => {
  const X0 = Math.min(...rects.map((q) => q[0])), Y0 = Math.min(...rects.map((q) => q[1]));
  const X1 = Math.max(...rects.map((q) => q[2])), Y1 = Math.max(...rects.map((q) => q[3]));
  const k = Math.min(kmax, (x1 - x0) / (X1 - X0), (y1 - y0) / (Y1 - Y0));
  return camAt([(X0 + X1) / 2, (Y0 + Y1) / 2], (x0 + x1) / 2, (y0 + y1) / 2, Math.round(k * 1000) / 1000);
};

const r = rect, R = (arr, kind) => arr.map((q) => r(q, kind));
// key objects per corner (the rects each close-up must hold)
const K = {
  vaultA: [r(SAFE_A, "safe"), r(SEAL_A, "seal"), r(GRADER_A, "gradingMachine"), r(PROOF_A, "proofCard"), r(LETTER.A, "letter")],
  withholdA: [r(SORTER_A, "sorter"), r(CAB_A, "slotCabinet"), ...R(SIGNERS_A, "person"), r(MERKLE_A, "merkleTree")],
  hatchA: [r(HATCH_A, "escapeHatch"), ...R(USERS_A, "person"), r(PHONE_A, "phone"), r(CHAIN_A, "chain3"), r(TITLE_A, "titleCard")],
  bankB: [r(SAFE_B, "safe"), ...R(BANK_TAGS, "tag"), r(DOC_B, "docStanding")],
  metaphorB: [r(SAFE_B, "safe"), r(DOC_B, "docStanding"), r(DISP_B, "shareDispenser"), r(BOARD_B, "noticeBoard"), ...R(CUSTOMERS_B, "person"),
    r(SORTER_B, "sorter"), r(BEACON_B, "beacon"), r(LINKS_B, "links")],
  routeB: [r(BROWSER_B, "browserWin"), r(MEMPOOL_B, "mempool"), r(BUILDER_B, "sorter"), r(DA_B, "slotCabinet"), r(RPC_B, "rpc"), ...R(ATKS_B, "personAtk"),
    r(CHAIN_B, "chain3"), r(RING_B, "ring"), r(LETTER.B, "letter")],
  withholdC: [r(SORTER_C, "sorter"), ...R(ENVS_C, "envelope"), r(CAGE_C, "cage"), r(DOC_C, "docFlat"), r(BRIDGE_C, "bridge"), r(LETTER.C, "letter")],
  blobC: [r(CAB_C, "slotCabinet"), r(HOUR_C, "hourglass"), r(BURN_C, "burnBox"), r(RACK_C, "rack"), r(BUCKET_C, "bucket")],
  dacC: [...R(SIGNERS_C, "person"), ...R(SIGS_C, "sigPaper"), r(BYTE_C, "byteBlock"), ...R(MAGS_C, "magnifier"), ...R(ECLIPSE_C, "personAtk")],
  bridgeC: [r(PBRIDGE_C, "bridge"), r(METER_C, "thresholdMeter"), r(PROOF_C, "proofCard")],
  assessC: [...R(PLATES_C, "signPlate"), r(MAG_C, "magnifier"), r(HATCH_C, "escapeHatch")],
  relayD: [r(SORTER_D, "sorter"), r(DOC_D, "docFlat"), r(CONT_D, "container"), r(BOT_D, "liqBot"), r(DOTS_D, "dots20"), r(LETTER.D, "letter")],
  ofaD: [r(AUCTION_D, "auctionStand"), r(CHEQUE_D, "cheque"), r(SEARCHER_D, "personAtk")],
  pbsD: [r(ROTA_D, "rotaWheel"), r(INCL_D, "docStanding"), r(ROTA_D3, "rotaWheel"), r(CLOCK_D, "clock"), r(SAFE_D, "safe"), r(SEAL_D, "seal")],
  l2D: [r(MEMPOOL_D, "mempool"), r(BRIDGE_D, "bridge"), r(ORACLE_D, "miniVendOracle"), ...R(AMM_D, "ammPool")],
  protectD: [r(PIPE_AREA_D, "pipeRun"), r(BOT_D2, "liqBot"), r(SHIELD_D, "shield")],
  ensE: [r(DNS_E, "dnsSignpost"), r(DOC_E, "docFlat"), r(TLOCK_E, "timeLock"), ...R(SEALS_E, "seal"), r(HOUR_E, "hourglass")],
  gatewayE: [r(BROWSER_E, "browserWin"), r(GATE_E, "firewall140"), r(RACK_E, "rack"), r(DNS_E2, "dnsSignpost"), r(LETTER.E, "letter")],
  indexE: [r(BOARD_E, "noticeBoard"), r(RPC_E, "rpc"), r(FORK_E, "forkSwitch"), r(BOT_E, "liqBot"), r(DESK_E, "desk"), r(BEACON_E, "beacon")],
  quorumE: [r(SIG_E, "sigPaper"), ...R(RACKS_E, "rack"), r(RPC_E2, "rpc"), r(SCALE_E, "scaleE7")],
  deskF: [r(DESK_F, "desk"), ...R(DOCS_F, "docStanding"), r(USER_F, "person"), r(PHONE_F, "phone"), r(BOOKMARK_F, "signPlate"), r(HATCH_F, "escapeHatch"),
    r(SIGN_F, "signPlate"), r(LETTER.F, "letter")],
};
export const ZONE_RECTS = {
  A: [...K.vaultA, ...K.withholdA, ...K.hatchA, r(ZONE_TAGS.A, "zoneTag")],
  B: [...K.bankB, ...K.metaphorB, ...K.routeB, r(ZONE_TAGS.B, "zoneTag")],
  C: [...K.withholdC, ...K.blobC, ...K.dacC, ...K.bridgeC, ...K.assessC, r(ZONE_TAGS.C, "zoneTag")],
  D: [...K.relayD, ...K.ofaD, ...K.pbsD, ...K.l2D, ...K.protectD, r(ZONE_TAGS.D, "zoneTag")],
  E: [...K.ensE, ...K.gatewayE, ...K.indexE, ...K.quorumE, r(ZONE_TAGS.E, "zoneTag")],
  F: [...K.deskF, r(ZONE_TAGS.F, "zoneTag")],
};
export const CORNER_RECTS = K;
const Z = ZONE_RECTS;
const SAFE = [100, 280, 1820, 860];                      // default target: below the term-card corner (y ≥ 280), inside x 60–1860 / y 160–860
const MID = [300, 300, 1620, 860];                       // close-ups: a little narrower, room for code cards / checklists at the sides
// Camera presets → KIT.camSet(tl, CAMS.x) / KIT.cam(tl, t, CAMS.x, dur). Screen bboxes of each framing's key objects come from the layout check
// (all inside x 60–1860, y 160–860). k = camera scale.
export const CAMS = {
  // ---- A (seg1; seg2 L0)
  vaultA: fit(K.vaultA, MID),        // 金库 + 审计章 + ZK 验证器 + 证明卡 + 信封（seg1 起点 L0–L3）
  withholdA: fit(K.withholdA, MID),  // 排序器 + 委员会仓库 + 委员会三人 + Merkle 证明架（seg1 L4–L9）
  hatchA: fit(K.hatchA, MID),        // 逃生舱 + 用户三人 + 手机 + L1 链 + 题卡（seg1 L10–L14 终点；seg2 起点）
  A: fit(Z.A, SAFE),                 // A 全景
  // ---- B (seg2; seg3 L0)
  bankB: fit(K.bankB, MID),          // 三条边界标签 + 保险库大门（seg2 L0–L4）
  metaphorB: fit(K.metaphorB, SAFE), // 大门 / 流水单 / 叫号机 / 公告牌 + 客户 + 排序器小模型 + 联动红线 + 告警灯（seg2 L5–L11）
  routeB: fit(K.routeB, SAFE),       // 五域环路 + 攻击者 + 主链（seg2 L12–L18 终点；seg3 起点）
  B: fit(Z.B, SAFE),
  // ---- C (seg3; seg4 L0)
  withholdC: fit(K.withholdC, MID),  // 排序器 + 关进柜的信封 + 区块头 + 挑战者（seg3 L0–L3）
  blobC: fit(K.blobC, MID),          // Blob 柜 + 沙漏 + 修剪箱 + 新节点 + 归档桶（seg3 L4–L8）
  dacC: fit(K.dacC, SAFE),           // 委员会五人 + 签名纸 + 纠删码 + 放大镜 + 日蚀（seg3 L9–L14）
  bridgeC: fit(K.bridgeC, MID),      // 证明桥 + 门槛表 + 伪造证明卡（seg3 L15–L17）
  assessC: fit(K.assessC, MID),      // 三块类别牌 + 放大镜 + 逃生舱（seg3 L18–L20 终点；seg4 起点）
  C: fit(Z.C, SAFE),
  // ---- D (seg4; seg5 L0)
  relayD: fit(K.relayD, MID),        // Relay + 区块头 + 捆绑包 + 机器人 + 点阵（seg4 L0–L5）
  ofaD: fit(K.ofaD, MID),            // 拍卖台 + 支票 + 搜索者（seg4 L6–L11）
  pbsD: fit(K.pbsD, MID),            // 轮值台 + 包含列表 + L1 提议者 + 预确认时钟 + 质押保险柜 + 罚没章（seg4 L12–L18）
  l2D: fit(K.l2D, MID),              // 优先车道 + 跨链桥 + 预言机 + 两只 AMM 池（seg4 L19–L22）
  protectD: fit(K.protectD, MID),    // 私有订单流管道 + 清算机器人 + 盾牌（seg4 L23–L25 终点；seg5 起点）
  D: fit(Z.D, SAFE),
  // ---- E (seg5; seg6 L0)
  ensE: fit(K.ensE, MID),            // 域名路牌 + contenthash + 时间锁 + 多签章 + 到期沙漏（seg5 L0–L4）
  gatewayE: fit(K.gatewayE, MID),    // 浏览器 + 网关 + IPFS 节点 + 主站 DNS（seg5 L5–L11）
  indexE: fit(K.indexE, MID),        // 公告牌 + 索引器 + 扳道器 + 机器人 + 风控工位 + 告警灯（seg5 L12–L17）
  quorumE: fit(K.quorumE, MID),      // 签名发布包 + 两套节点 + 自建索引 + 台秤（seg5 L18–L22 终点；seg6 起点）
  E: fit(Z.E, SAFE),
  // ---- F (seg6)
  deskF: fit(K.deskF, MID),          // 服务台 + 四份文件 + 用户 + 手机 + 书签 + 逃生舱 + 信封（seg6 L0–L7、L12）
  F: fit(Z.F, SAFE),
  // ---- 全景：A–F 整条模块化街区（seg6 L8–L11、L13–L14 + 结束卡）
  wide: fit([...Z.A, ...Z.B, ...Z.C, ...Z.D, ...Z.E, ...Z.F], [60, 200, 1860, 860], 1),
};
export const world = CAMS.wide;
