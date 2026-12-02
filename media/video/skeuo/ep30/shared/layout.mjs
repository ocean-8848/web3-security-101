// ep30「前沿港」shared world layout — one continuous isometric world, fixed for all six segments:
//   import * as L from "../../shared/layout.mjs";   (from ep30/segN/src/build-story.mjs)
//   zone positions (A_*, B_*, C_*, D_*, E_*, F_* below); L.EXT, L.rect, L.fit, L.R, L.INSIDE, L.ZONE_RECTS, L.CAMS, L.world,
//   L.CHAINS / L.SEAMS / L.PIPES (the ledger chain behind every hall, the four weld rings, the pipe routes into them), L.routeAt.
// Positions only; ids, states, labels and per-shot opts stay in each segment. Object ids must never be `cam` or `root`.
// World (u, v) ground coords; projection = kit/iso.mjs Wp(u,v,z) = (u·0.819 + v·0.574, −u·0.287 + v·0.410 − z·0.866).
// +u runs to the upper-right on screen, +v to the lower-right; front (+v) faces look at the viewer.
// Like ep18, every position is written as a SCREEN px offset (X, Y) from its zone's anchor (U0, 0), converted to world (u, v)
//   (so the numbers read as on-screen ground positions at camera scale 1). The visitor route (native SVG dashed teal arrow) runs
//   along +u at v = 0 through every anchor: L.routeAt(u) gives a point on it, L.ROUTE_U its start / end.
// SCALE CAVEAT (kit/SEGBASE.md 常见坑 1): `scale` = the opts.scale to pass to the object. Only kit person / ledgerBook / envelope(w,h),
//   E01 miniVend, E03 gasGauge, E04 tellerCounter, E05 keycard, E06 shareCert, E07 returnTag / scale, E08 ammPool / liqBot,
//   E11 mintPress, E13 passport, E14 gradingMachine, E16 forkSwitch, E17 peerPanel and ep30 bondingRamp / gloveBox take opts.scale.
//   Everything else here that carries `scale` IGNORES it: the segment MUST put it with the wrap helper (translate · scale · translate
//   around its ground point) and rescale its anchors — marked "(wrap X!)" below; rect() / CAMS already assume the scaled size.
//   E01 signBoard (size, w), E03 signboard (w 260, h 150), kit doc (w, h) and E02 conveyor (len 360, width 80) are sized by their own
//   opts (rect() assumes those sizes: docStanding = standing default, docFlat = flat card); kit magnifier is original size (lift with `z`);
//   E01 pipe is a route (L.PIPES / C_PIPE), E02 die / proofCard original size.
// Zones (left → right, anchors U0 on v = 0; screen X of an anchor = 0.819·U0, screen Y = −0.287·U0):
//   A 发射台 U0 = 0 (坡道 X −150..175, 曲线资金 330, 特权角 480..940, 狙击机器人在坡道右前方) · B 毕业码头 U0 = 2600 (迁移线 X −1140..−370,
//   蜜罐角 −50..390, 修复角 540..1210) · C 暗箱机房 U0 = 6200 (手套箱 X ≈ −900, 分支角 −330..−30, 门限角 100..560, 证明角 660..1330)
//   · D 矿机田 U0 = 10200 (田垄 X −1060..−340 + 前排防御角, 女巫 / 拆机 / 伪造角 −250..440, 经济角 590..1050)
//   · E 合规典当行 U0 = 13700 (代币角 X < −440, 借贷池 −400..240, 链下角 360..970, 防御角 front 350..970) · F 问询台 U0 = 16500.
// Behind every hall (−v, screen Y ≈ −500) one kit chain n 3 (wrap 0.5!) = "链上账本" (L.CHAINS); the segment joins neighbouring segments
//   with native SVG chain lines so it reads as one chain. Weld rings ①–④ (native SVG, L.SEAMS, ring centre = seam ground point lifted z 40)
//   sit in front of the A / C / D / E chain segments; B shares ring ① (no ring of its own), F has a chain segment but no ring.
// Overlap rule used by the check: within a zone no two object rects intersect, except the floors listed in INSIDE (D field, E fence,
//   F cradle) and what stands on them.
import { Wp, camAt } from "../../kit/iso.mjs";

/** zone-local placer: (X, Y) = SCREEN px offset (world-canvas px at camera scale 1) from the zone's anchor (U0, 0). */
const zone = (U0) => (X, Y, extra = {}) => ({ u: Math.round(U0 + 0.8192 * X - 1.1472 * Y), v: Math.round(0.5736 * X + 1.6383 * Y), ...extra });
/** axis-aligned pipe route a → b for E01 pipe: { o, pts } — put(id, r.o, E1.pipe(r.o, { id, pts: r.pts })). Leaves a along v first (toward −v), then u. */
const route = (a, b, z = 60) => {
  const du = b.u - a.u, dv = b.v - a.v;
  return { o: { u: a.u, v: a.v }, pts: [[0, 0, z], [0, dv, z], [du, dv, z]] };
};

export const U_A = 0, U_B = 2600, U_C = 6200, U_D = 10200, U_E = 13700, U_F = 16500;
/** visitor route (native SVG dashed teal arrow on the floor, v = 0): from left of A to the F desk */
export const ROUTE_U = [-1600, U_F + 1300];
export const routeAt = (u) => ({ u: Math.round(u), v: 0 });

// ---------------------------------------------------------------- A 发射台 (seg1 全段; seg2 L0–L4) — U0 = 0
const a = zone(U_A);
export const A_RAMP = a(0, 0);                               // ep30 bondingRamp "联合曲线" (scale 1, hero): cursor = 已售位置, flag "毕业"
export const A_SAFE = a(330, -40, { scale: 0.6 });          // kit safe gold "曲线资金" (wrap 0.6!), right of the ramp top
export const A_BUYERS = [a(-380, 80), a(-320, 110), a(-260, 140), a(-200, 170)].map((q) => ({ ...q, scale: 0.4 })); // kit person ×4 散户 0.4, queue to the ramp foot
export const A_SNIPERS = [a(250, 150), a(310, 180), a(370, 210)].map((q) => ({ ...q, scale: 0.4 })); // E08 liqBot ×3 red "MEV 机器人" 0.4 (BRIEF B 狙击角, placed by the ramp for curveA); bundle rope = native SVG
export const A_STAFF = a(560, 150, { scale: 0.45 });        // kit person engineer grey "前员工" 0.45
export const A_KEY = a(650, 170, { scale: 0.6 });           // kit key red "特权提款" (wrap 0.6!)
export const A_BADGE = a(480, 40, { scale: 0.5 });          // E05 keycard blank "离职" 0.5, on the door hook (hook = native SVG)
export const A_FLASH = a(820, -60, { scale: 0.55 });        // E01 flashDesk "闪电贷" (wrap 0.55!)
export const A_TITLE = a(0, 330);                            // native SVG event title card, EXT.titleCard
export const A_DOTS = a(260, 290);                           // native SVG 19-dot matrix (190 万美元): flies from the safe down-right to here, EXT.dots
export const A_TAG = a(-420, 300);                           // native SVG zone tag "A · 发射台", EXT.zoneTag

// ---------------------------------------------------------------- B 毕业码头 (seg2 L5–L21; seg3 L0) — U0 = 2600
const b = zone(U_B);
export const B_BELT = b(-900, 0);                            // E02 conveyor len 360 width 80 "迁移脚本" (runs along +u, from the A side)
export const B_POOL = b(-450, -60, { scale: 0.6 });         // E08 ammPool "交易所新池子" 0.6, at the belt's +u end
export const B_FAKEPOOL = b(-450, 150, { scale: 0.4 });     // E08 ammPool red lvlL low / lvlR high "抢先建好" 0.4
export const B_SQUATTER = b(-300, 170, { scale: 0.4 });     // kit person attacker 0.4
export const B_VEND = b(0, -40, { scale: 0.7 });            // E01 miniVend kind "token" "新币" 0.7 (coin-in green)
export const B_LOCK = b(60, 80, { scale: 0.5 });            // kit padlock red on the coin-out (wrap 0.5!)
export const B_SIGN = b(250, -60);                           // E03 signboard w 260 h 150 "卖出税 99%"
export const B_MAG = b(600, 150);                            // kit magnifier "目标池已存在？" (original size, z per segment)
export const B_MSIG = b(800, -50, { scale: 0.5 });          // E05 thresholdMeter "多签" (wrap 0.5!)
export const B_TLOCK = b(950, 0, { scale: 0.5 });           // E01 timeLock "时间锁" (wrap 0.5!)
export const B_SIM = b(1150, 50, { scale: 0.5 });           // kit checkpoint n "✓" "模拟买入加卖出" (wrap 0.5!)
export const B_TAG = b(-1000, 300);                          // native SVG zone tag "B · 毕业码头", EXT.zoneTag

// ---------------------------------------------------------------- C 暗箱机房 (seg3 全段; seg4 L0) — U0 = 6200
const c = zone(U_C);
export const C_BOX = c(-900, 0);                             // ep30 gloveBox "FHE" (scale 1, hero), hatch = ACL
export const C_ENVS = [c(-1100, 150), c(-1000, 190), c(-900, 230)].map((q) => ({ ...q, scale: 0.6 })); // kit envelope ×3 sealed "密文" ("余额" "出价") 0.6
export const C_ACL = c(-600, -40);                           // kit doc standing title "访问控制列表"
export const C_SNOOP = c(-650, 150, { scale: 0.4 });        // kit person attacker 0.4, at the view interface
export const C_FORK = c(-300, -60, { scale: 0.6 });         // E16 forkSwitch red "按密文分支" 0.6
export const C_PIPE = c(-300, 90);                           // E01 pipe straight "无分支选择" green: pts [[0,0,30],[160,0,30]] (along +u), EXT.pipeRun
export const C_GAS = c(-80, -20, { scale: 0.6 });           // E03 gasGauge "Gas" 0.6
export const C_KMS = [c(150, -80), c(260, -40), c(370, 0)].map((q) => ({ ...q, scale: 0.4 })); // kit rack ×3 "门限网络" tag "KMS1"–"KMS3" (wrap 0.4!)
export const C_GATE = c(300, 180, { scale: 0.5 });          // kit checkpoint n "网关" (wrap 0.5!)
export const C_TAGS = [c(480, 160), c(540, 190)].map((q) => ({ ...q, scale: 0.8 })); // E07 returnTag ×2 "请求编号" 0.8 (second one stamped "已用")
export const C_HCHAIN = c(750, -150, { scale: 0.4 });       // kit chain n 3 labels "高度 100" "200" "300" (wrap 0.4!)
export const C_PROOF = c(950, -60);                          // E02 proofCard "证明" (original size)
export const C_GRADER = c(1120, -40, { scale: 0.5 });       // E14 gradingMachine "链上验证" 0.5
export const C_MODELS = [c(800, 170), c(1000, 170)].map((q) => ({ ...q, scale: 0.45 })); // E03 contractMachine ×2 "官方模型" teal / "假模型" red (wrap 0.45!)
export const C_WHASH = c(1180, 160);                         // kit doc standing title "权重哈希"
export const C_HOUR = c(1300, -40, { scale: 0.5 });         // kit hourglass "挑战期" (wrap 0.5!)
export const C_TAG = c(-1150, 350);                          // native SVG zone tag "C · 暗箱机房", EXT.zoneTag

// ---------------------------------------------------------------- D 矿机田 (seg4 全段; seg5 L0) — U0 = 10200
const d = zone(U_D);
export const D_FIELD = d(-700, 50);                          // native SVG field rows (floor grid), EXT.field — the hotspots stand on it
export const D_HOTSPOTS = [d(-950, -20), d(-820, 30), d(-690, 80), d(-560, 130), d(-430, 180)].map((q) => ({ ...q, scale: 0.5 })); // kit rpc ×5 "热点" (wrap 0.5!)
export const D_GPU = d(-780, -170, { scale: 0.5 });         // E02 gpuRig "GPU 算力" (wrap 0.5!), back of the field
export const D_TOWER = d(-500, -120, { scale: 0.4 });       // kit tower small "位置" (wrap 0.4!)
export const D_RANGE = d(-690, 80);                          // native SVG ranging circles between hotspots [1]–[3], EXT.range (on the field)
export const D_CLOUD = d(-200, -120, { scale: 0.6 });       // kit bucket "云服务器" (wrap 0.6!)
export const D_GHOSTS = d(-140, -80);                        // native SVG row of translucent red rpc ghosts (rpc 0.35 each), EXT.row
export const D_OPENED = d(-150, 130, { scale: 0.5 });       // kit rpc (wrap 0.5!) with a native SVG side lid opened
export const D_PLAINKEY = d(-60, 170, { scale: 0.4 });      // kit key red "明文私钥" (wrap 0.4!)
export const D_CLONES = d(0, 120);                           // red rpc clone row (kit rpc 0.35 each, wrap!), EXT.row
export const D_HSM = d(300, 150, { scale: 0.5 });           // kit hsm "安全芯片" (wrap 0.5!)
export const D_SPOOF = d(250, -130, { scale: 0.4 });        // kit tower red "GPS 模拟器" (wrap 0.4!)
export const D_PROXY = d(400, -60, { scale: 0.5 });         // E17 peerPanel "代理转发" 0.5
export const D_MINT = d(650, -150, { scale: 0.5 });         // E11 mintPress "奖励排放" 0.5
export const D_TREASURY = d(850, -120, { scale: 0.5 });     // kit safe "国库" (wrap 0.5!), drains
export const D_REVENUE = d(1000, 0, { scale: 0.5 });        // E07 scale "真实收入" 0.5 (small reading)
export const D_REVOKE = d(-900, 330);                        // kit doc standing title "吊销列表"
export const D_DIE = d(-750, 330);                           // E02 die "随机挑战" (default size)
export const D_STAKE = d(-600, 330, { scale: 0.35 });       // kit safe small "质押金" (wrap 0.35!)
export const D_SLASH = d(-420, 330, { scale: 0.5 });        // kit seal markText "罚没" (wrap 0.5!)
export const D_TAG = d(-1300, 250);                          // native SVG zone tag "D · 矿机田", EXT.zoneTag

// ---------------------------------------------------------------- E 合规典当行 (seg5 全段; seg6 L0) — U0 = 13700
const e = zone(U_E);
export const E_CERTS = [e(-1100, 0), e(-1020, 30), e(-940, 60)];  // E06 shareCert ×3 "ERC-3643" (scale 1)
export const E_PASS = e(-1050, -120, { scale: 0.6 });       // E13 passport "链上身份" 0.6
export const E_GATE = e(-800, -60, { scale: 0.55 });        // kit checkpoint n "合规" "身份注册表 · 合规模块" (wrap 0.55!)
export const E_ISSUER = e(-1200, -100, { scale: 0.45 });    // kit person signer "发行方" 0.45
export const E_FREEZE = e(-650, 100, { scale: 0.5 });       // kit padlock "冻结" (wrap 0.5!)
export const E_FORCE = e(-520, 100, { scale: 0.5 });        // kit seal markText "强制" "强制划转" (wrap 0.5!)
export const E_BOT = e(-640, -140, { scale: 0.45 });        // E08 liqBot "清算机器人" 0.45, stopped by the compliance gate
export const E_LIQUIDATOR = e(-560, -150, { scale: 0.4 });  // kit person "清算人" 0.4
export const E_POOL = e(-200, -120, { scale: 0.55 });       // E04 tellerCounter "借贷池" 0.55
export const E_BADDEBT = e(-150, 80, { scale: 0.45 });      // kit ledgerBook red "坏账" 0.45
export const E_DEPOSITORS = [e(0, 60), e(60, 90), e(120, 120), e(180, 150)].map((q) => ({ ...q, scale: 0.35 })); // kit person ×4 "存款人" 0.35
export const E_BAL = e(150, -120, { scale: 0.55 });         // E01 balance "总资产" | "余额" (wrap 0.55!), tilted = broken
export const E_CUSTODY = e(450, -100, { scale: 0.5 });      // kit safe "托管银行" (wrap 0.5!)
export const E_AUDIT = e(620, -60);                          // kit doc standing title "储备审计" red ✕
export const E_REDEEM = e(850, -40);                         // E01 signBoard plate "赎回权" (default size)
export const E_ISO = e(500, 200, { scale: 0.4 });           // E04 tellerCounter small "隔离池" 0.4, inside the fence
export const E_FENCE = e(500, 200);                          // native SVG fence ring around E_ISO, EXT.fence
export const E_BREAKER = e(750, 200, { scale: 0.5 });       // kit knifeSwitch "熔断预案" (wrap 0.5!)
export const E_WHITELIST = e(920, 200);                      // kit doc standing title "清算人白名单"
export const E_TAG = e(-1150, 300);                          // native SVG zone tag "E · 合规典当行", EXT.zoneTag

// ---------------------------------------------------------------- F 问询台 (seg6 全段) — U0 = 16500
const g = zone(U_F);
export const F_DESK = g(-300, 0, { scale: 0.7 });           // kit desk "问询台" (wrap 0.7!)
export const F_USER = g(-100, 60, { scale: 0.5 });          // kit person (user) 0.5
export const F_PHONE = g(0, 40, { scale: 0.5 });            // kit phone "新币" (wrap 0.5!)
export const F_CHECK = g(150, -50, { scale: 0.4 });         // kit checkpoint small "能买也能卖？" (wrap 0.4!)
export const F_CERT = g(150, 100, { scale: 0.9 });          // E06 shareCert "RWA" 0.9
export const F_CUSTODY = g(300, 120);                        // kit doc flat title "托管 · 赎回 · 冻结" (docFlat size)
export const F_RPC = g(350, -60, { scale: 0.4 });           // kit rpc "矿机" (wrap 0.4!)
export const F_RULES = g(560, 0);                            // kit doc flat title "奖励规则" (docFlat size)
export const F_ROLES = g(850, -120, { scale: 0.7 });        // E05 roleBoard title "接缝清单" five rows (wrap 0.7!)
export const F_SIGN = g(-600, -80);                          // E01 signBoard plate "问询台" (default size)
// metaphor corner (front row)
export const F_GLOVE = g(-600, 300, { scale: 0.4 });        // ep30 gloveBox small (reused) 0.4 — "黑箱手套"
export const F_CRADLE = g(-400, 320);                        // native SVG rocking cradle under F_PEDO, EXT.cradle
export const F_PEDO = g(-400, 320, { scale: 0.5 });         // kit phone on the cradle "按步数发奖金" (wrap 0.5!)
export const F_DEED = g(-200, 330);                          // kit doc flat title "房产证" stamp 查封 (docFlat size)
export const F_PAWN = g(100, 320, { scale: 0.35 });         // E04 tellerCounter small "典当行" 0.35
export const F_TAG = g(-650, 120);                           // native SVG zone tag "F · 问询台", EXT.zoneTag

// ---------------------------------------------------------------- the ledger chain, weld rings, pipes
/** kit chain n 3 per zone (wrap 0.5!), all at the back (−v); join neighbours with native SVG chain lines */
export const CHAINS = { A: a(250, -500, { scale: 0.5 }), B: b(0, -450, { scale: 0.5 }), C: c(-900, -480, { scale: 0.5 }),
  D: d(-700, -480, { scale: 0.5 }), E: e(-200, -520, { scale: 0.5 }), F: g(0, -500, { scale: 0.5 }) };
/** weld rings ①–④ (native SVG ring + small "接缝" sign; ring centre = seam ground point lifted z 40), EXT.seam */
export const SEAMS = { A: a(330, -330), C: c(-850, -330), D: d(-600, -340), E: e(-150, -380) };
/** E01 pipe routes from each hall's hero into its weld ring: put(id, r.o, E1.pipe(r.o, { id, pts: r.pts })) */
export const PIPES = { A: route(A_SAFE, SEAMS.A), C: route(C_BOX, SEAMS.C), D: route(D_GPU, SEAMS.D), E: route(E_POOL, SEAMS.E) };

// ---------------------------------------------------------------- footprints
// Each object's on-screen footprint relative to its ground point, world-canvas px at scale 1 (from ep17–ep18 layouts:
// visible geometry only; ep30 bondingRamp / gloveBox / E03 signboard w260 / conveyor len360 measured with headless Chrome, glow and shadow left out).
export const EXT = {
  bondingRamp: [-150, -260, 175, 72], gloveBox: [-118, -152, 150, 56],
  safe: [-180, -376, 181, 82], person: [-50, -208, 50, 7], personAtk: [-50, -229, 50, 7], liqBot: [-40, -77, 45, 20], key: [-75, -35, 84, 31],
  keycard: [-28, -85, 26, 9], flashDesk: [-223, -328, 223, 103], conveyor: [-240, -140, 240, 110], ammPool: [-136, -215, 136, 61],
  miniVend: [-72, -197, 72, 31], padlock: [-56, -138, 62, 28], signboard: [-140, -280, 140, 60], magnifier: [-58, -260, 120, -105],
  thresholdMeter: [-52, -290, 71, 26], timeLock: [-64, -182, 64, 27], checkpoint: [-172, -305, 115, 80], envelope: [-72, -36, 72, 34],
  docStanding: [-51, -154, 49, 12], docFlat: [-89, -45, 141, 58], forkSwitch: [-44, -117, 53, 23], gasGauge: [-96, -256, 84, 32],
  rack: [-113, -349, 113, 51], returnTag: [-30, -62, 29, 7], chain3: [-213, -171, 213, 85], proofCard: [-61, -158, 59, 23],
  gradingMachine: [-91, -128, 91, 43], contractMachine: [-155, -250, 169, 76], hourglass: [-56, -201, 56, 28], rpc: [-77, -258, 78, 38],
  gpuRig: [-143, -349, 143, 56], tower: [-106, -417, 106, 53], bucket: [-76, -164, 76, 28], hsm: [-97, -119, 97, 44], peerPanel: [-78, -156, 78, 33],
  mintPress: [-114, -238, 114, 55], scaleE7: [-89, -212, 89, 39], die: [-40, -70, 40, 20], seal: [-146, -142, 147, 69],
  shareCert: [-35, -17, 35, 16], passport: [-29, -76, 29, 12], ledgerBook: [-158, -89, 158, 74], tellerCounter: [-228, -343, 241, 92],
  balance: [-163, -267, 163, 40], signPlate: [-146, -245, 119, 54], knifeSwitch: [-153, -344, 133, 48], desk: [-147, -272, 147, 74],
  phone: [-70, -195, 58, 27], roleBoard: [-208, -366, 202, 77],
  // native-SVG areas, from their ground origin
  titleCard: [-220, -140, 220, 10], zoneTag: [-110, -24, 110, 30], dots: [-20, -40, 200, 60], pipeRun: [-15, -60, 145, 10],
  field: [-360, -140, 360, 140], range: [-200, -80, 200, 80], row: [0, -90, 240, 10], fence: [-150, -60, 150, 60], cradle: [-60, -20, 60, 25],
  seam: [-50, -90, 50, 20],
};
// rect(o, kind, scale) → world-canvas bbox [x0, y0, x1, y1] of that object standing at o (z lifts it)
export const rect = (o, kind, scale = o.scale ?? 1) => {
  const [X, Y] = Wp(o.u, o.v, o.z ?? 0); const q = EXT[kind];
  return [X + q[0] * scale, Y + q[1] * scale, X + q[2] * scale, Y + q[3] * scale];
};
/** camera that fits the union of rects into the screen box [x0,y0,x1,y1] */
export const fit = (rects, [x0, y0, x1, y1], kmax = 1.4) => {
  const X0 = Math.min(...rects.map((q) => q[0])), Y0 = Math.min(...rects.map((q) => q[1]));
  const X1 = Math.max(...rects.map((q) => q[2])), Y1 = Math.max(...rects.map((q) => q[3]));
  const k = Math.min(kmax, (x1 - x0) / (X1 - X0), (y1 - y0) / (Y1 - Y0));
  return camAt([(X0 + X1) / 2, (Y0 + Y1) / 2], (x0 + x1) / 2, (y0 + y1) / 2, Math.round(k * 1000) / 1000);
};

// ---------------------------------------------------------------- per-area rect groups (named; the check script reads these)
const r = (o, kind) => rect(o, kind);
export const R = {
  // A
  ramp: [r(A_RAMP, "bondingRamp"), r(A_SAFE, "safe"), ...A_BUYERS.map((q) => r(q, "person"))],
  snipers: A_SNIPERS.map((q) => r(q, "liqBot")),
  heist: [r(A_STAFF, "person"), r(A_KEY, "key"), r(A_BADGE, "keycard"), r(A_FLASH, "flashDesk"), r(A_DOTS, "dots")],
  seamA: [r(CHAINS.A, "chain3"), r(SEAMS.A, "seam")],
  titleA: [r(A_TITLE, "titleCard"), r(A_TAG, "zoneTag")],
  // B
  grad: [r(B_BELT, "conveyor"), r(B_POOL, "ammPool"), r(B_FAKEPOOL, "ammPool"), r(B_SQUATTER, "personAtk")],
  honey: [r(B_VEND, "miniVend"), r(B_LOCK, "padlock"), r(B_SIGN, "signboard")],
  fix: [r(B_MAG, "magnifier"), r(B_MSIG, "thresholdMeter"), r(B_TLOCK, "timeLock"), r(B_SIM, "checkpoint")],
  backB: [r(CHAINS.B, "chain3"), r(B_TAG, "zoneTag")],
  // C
  box: [r(C_BOX, "gloveBox"), ...C_ENVS.map((q) => r(q, "envelope")), r(C_ACL, "docStanding"), r(C_SNOOP, "personAtk")],
  branch: [r(C_FORK, "forkSwitch"), r(C_PIPE, "pipeRun"), r(C_GAS, "gasGauge")],
  kms: [...C_KMS.map((q) => r(q, "rack")), r(C_GATE, "checkpoint"), ...C_TAGS.map((q) => r(q, "returnTag"))],
  proof: [r(C_HCHAIN, "chain3"), r(C_PROOF, "proofCard"), r(C_GRADER, "gradingMachine"), ...C_MODELS.map((q) => r(q, "contractMachine")),
    r(C_WHASH, "docStanding"), r(C_HOUR, "hourglass")],
  seamC: [r(CHAINS.C, "chain3"), r(SEAMS.C, "seam"), r(C_TAG, "zoneTag")],
  // D
  field: [...D_HOTSPOTS.map((q) => r(q, "rpc")), r(D_GPU, "gpuRig"), r(D_TOWER, "tower")],
  forge: [r(D_CLOUD, "bucket"), r(D_GHOSTS, "row"), r(D_OPENED, "rpc"), r(D_PLAINKEY, "key"), r(D_CLONES, "row"), r(D_HSM, "hsm")],
  spoof: [r(D_SPOOF, "tower"), r(D_PROXY, "peerPanel")],
  econ: [r(D_MINT, "mintPress"), r(D_TREASURY, "safe"), r(D_REVENUE, "scaleE7")],
  def: [r(D_REVOKE, "docStanding"), r(D_DIE, "die"), r(D_STAKE, "safe"), r(D_SLASH, "seal")],
  seamD: [r(CHAINS.D, "chain3"), r(SEAMS.D, "seam"), r(D_TAG, "zoneTag")],
  // E
  token: [...E_CERTS.map((q) => r(q, "shareCert")), r(E_PASS, "passport"), r(E_GATE, "checkpoint"), r(E_ISSUER, "person"), r(E_FREEZE, "padlock"),
    r(E_FORCE, "seal")],
  pool: [r(E_BOT, "liqBot"), r(E_LIQUIDATOR, "person"), r(E_POOL, "tellerCounter"), r(E_BADDEBT, "ledgerBook"), ...E_DEPOSITORS.map((q) => r(q, "person")),
    r(E_BAL, "balance")],
  custody: [r(E_CUSTODY, "safe"), r(E_AUDIT, "docStanding"), r(E_REDEEM, "signPlate")],
  iso: [r(E_FENCE, "fence"), r(E_BREAKER, "knifeSwitch"), r(E_WHITELIST, "docStanding")],
  seamE: [r(CHAINS.E, "chain3"), r(SEAMS.E, "seam"), r(E_TAG, "zoneTag")],
  // F
  desk: [r(F_DESK, "desk"), r(F_USER, "person"), r(F_PHONE, "phone"), r(F_CHECK, "checkpoint"), r(F_CERT, "shareCert"), r(F_CUSTODY, "docFlat"),
    r(F_RPC, "rpc"), r(F_RULES, "docFlat"), r(F_ROLES, "roleBoard"), r(F_SIGN, "signPlate")],
  metaphor: [r(F_GLOVE, "gloveBox"), r(F_CRADLE, "cradle"), r(F_DEED, "docFlat"), r(F_PAWN, "tellerCounter")],
  backF: [r(CHAINS.F, "chain3"), r(F_TAG, "zoneTag")],
};
// standing on a floor on purpose — excluded from the overlap check
export const INSIDE = {
  D: [r(D_FIELD, "field"), r(D_RANGE, "range")],
  E: [r(E_ISO, "tellerCounter")],
  F: [r(F_PEDO, "phone")],
};
export const ZONE_RECTS = {
  A: [...R.ramp, ...R.snipers, ...R.heist, ...R.seamA, ...R.titleA],
  B: [...R.grad, ...R.honey, ...R.fix, ...R.backB],
  C: [...R.box, ...R.branch, ...R.kms, ...R.proof, ...R.seamC],
  D: [...R.field, ...R.forge, ...R.spoof, ...R.econ, ...R.def, ...R.seamD],
  E: [...R.token, ...R.pool, ...R.custody, ...R.iso, ...R.seamE],
  F: [...R.desk, ...R.metaphor, ...R.backF],
};
const Z = ZONE_RECTS;
const SAFE = [100, 280, 1820, 860];                      // default target: below the term-card corner (y ≥ 280), inside x 60–1860 / y 160–860
const MID = [300, 300, 1620, 860];                       // close-ups: a little narrower, room for code cards / event cards at the sides

// ---------------------------------------------------------------- camera presets → KIT.camSet(tl, CAMS.x) / KIT.cam(tl, t, CAMS.x, dur)
export const CAMS = {
  // 全景：A–F 前沿港 + 背后整条链上账本（seg1 L10–L11；seg6 L5–L7、L10–L13 + 结束卡）
  wide: fit([...Z.A, ...Z.B, ...Z.C, ...Z.D, ...Z.E, ...Z.F], [60, 220, 1860, 860], 1),
  // 分区全景
  A: fit(Z.A, SAFE), B: fit(Z.B, SAFE), C: fit(Z.C, SAFE), D: fit([...Z.D, ...INSIDE.D], SAFE), E: fit([...Z.E, ...INSIDE.E], SAFE), F: fit([...Z.F, ...INSIDE.F], SAFE),
  // A 坡道 + 曲线资金 + 散户（seg1 起点 L0–L3）
  launchA: fit(R.ramp, MID),
  // A 前员工 + 特权钥匙 + 离职工牌 + 闪电贷柜台 + 曲线资金 + 点阵（seg1 L4–L6）
  heistA: fit([...R.heist, r(A_SAFE, "safe")], MID),
  // A 背后链段 + 焊缝环 ① + 曲线资金 + 题卡（seg1 L7–L14 终点；seg2 起点）
  seamA: fit([...R.seamA, r(A_SAFE, "safe"), ...R.titleA], SAFE),
  // A 坡道特写 + 狙击机器人（seg2 L0–L4）
  curveA: fit([r(A_RAMP, "bondingRamp"), ...R.snipers], MID, 1.5),
  // B 迁移传送带 + 两只池子 + 抢注者（seg2 L5–L12）
  gradB: fit(R.grad, MID),
  // B 新币售币机 + 挂锁 + 告示牌（seg2 L13–L16）
  honeyB: fit(R.honey, MID, 1.5),
  // B 放大镜 + 多签表 + 时间锁 + 模拟关卡（seg2 L17–L21 终点；seg3 起点）
  fixB: fit(R.fix, MID, 1.5),
  // C 手套箱 + 密文信封 + ACL + 攻击者（seg3 L0–L7）
  boxC: fit(R.box, MID),
  // C 扳道器 vs 直管 + 油表（seg3 L8–L11）
  branchC: fit(R.branch, MID, 1.6),
  // C 门限机柜 + 网关关卡 + 请求编号（seg3 L12–L16）
  kmsC: fit(R.kms, MID),
  // C 区块高度链 + 证明卡 + 阅卷机 + 两台模型机 + 权重哈希 + 沙漏（seg3 L17–L23 终点；seg4 起点）
  proofC: fit(R.proof, MID),
  // D 田垄热点 + GPU + 塔（seg4 L0–L3）
  fieldD: fit([...R.field, r(D_FIELD, "field")], MID),
  // D 云桶幽灵 + 拆开的热点 + 明文私钥 + 克隆排 + 安全芯片（seg4 L4–L7）
  forgeD: fit(R.forge, MID),
  // D 红塔 + 插线板（seg4 L8）
  spoofD: fit(R.spoof, MID, 1.6),
  // D 铸币机 + 国库 + 台秤（seg4 L9–L10）
  econD: fit(R.econ, MID, 1.6),
  // D 吊销列表 + 测距圆（田垄上）+ 骰子 + 质押金 + 罚没章（seg4 L11–L14 终点；seg5 起点）
  defD: fit([...R.def, r(D_RANGE, "range"), ...D_HOTSPOTS.slice(1, 4).map((q) => r(q, "rpc"))], MID),
  // E 代币卡 + 护照 + 合规关卡 + 发行方 + 挂锁 + 公章（seg5 L0–L6）
  tokenE: fit(R.token, MID),
  // E 借贷柜台 + 清算机器人 / 清算人（挡在关卡外）+ 坏账账本 + 存款人 + 天平（seg5 L7–L12）
  poolE: fit([...R.pool, r(E_GATE, "checkpoint")], SAFE),
  // E 托管保险柜 + 储备审计 + 赎回权牌（seg5 L13–L14）
  custodyE: fit(R.custody, MID, 1.5),
  // E 隔离池 + 熔断闸刀 + 白名单（seg5 L15–L16 终点；seg6 起点）
  isoE: fit([...R.iso, r(E_ISO, "tellerCounter")], MID, 1.5),
  // F 问询台 + 用户 + 比方角 + 接缝清单（seg6 L0–L4、L8–L9）
  deskF: fit([...Z.F, ...INSIDE.F], SAFE),
};
/** alias (ep11 convention): the whole world */
export const world = CAMS.wide;
CAMS.world = CAMS.wide;
