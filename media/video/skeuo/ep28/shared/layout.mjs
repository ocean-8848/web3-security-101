// ep28「签名之路」shared world layout — one continuous isometric street along +u, fixed for all six segments:
//   import * as L from "../../shared/layout.mjs";   (from ep28/segN/src/build-story.mjs)
//   zone positions (A_*, B_*, C_*, D_*, E_*, F_* below); L.EXT, L.rect, L.fit, L.R, L.INSIDE, L.ZONE_RECTS, L.CAMS, L.world, L.ROUTE, L.routeAt.
// Positions only; ids, states, labels and per-shot opts stay in each segment. Object ids must never be `cam` or `root`.
// World (u, v) ground coords; projection = kit/iso.mjs Wp(u,v,z) = (u·0.819 + v·0.574, −u·0.287 + v·0.410 − z·0.866).
// +u runs to the upper-right on screen, +v to the lower-right; front (+v) faces look at the viewer.
// Like ep18, every position is written as a SCREEN px offset (X, Y) from its zone's anchor (U0, 0), converted to world (u, v)
//   (so the numbers read as on-screen ground positions at camera scale 1; larger Y = nearer the viewer).
// Two ground routes (native SVG dashed lines along +u, drawn by the segment): ROUTE.build at v = −900 (ink, 构建线, back) and
//   ROUTE.sign at v = +450 (teal, 签名线, front); they run A → F and meet at the F desk. L.routeAt(u, "build" | "sign") gives a point.
// SCALE CAVEAT (kit/SEGBASE.md 常见坑 1): `scale` = the opts.scale to pass to the object. kit person, E02 deriveTree, E04 callbackArm,
//   E07 parcel, E08 ammPool, E09 cheque, E14 gradingMachine, E20 dnsSignpost and ep28 typesetter / chipBoard / extPiece take opts.scale.
//   Everything else here that carries `scale` IGNORES it: the segment MUST put it with the wrap helper (translate · scale · translate
//   around its ground point) and rescale its anchors — marked "(wrap X!)" below; rect() / CAMS already assume the scaled size.
//   E01 signBoard (size, w) and kit doc (w, h) are sized by their own opts (rect() assumes: docStanding = standing default,
//   docFlat = flat card, docNote = small note, signPlate = plate default); kit magnifier, letter and E02 proofCard are original size.
//   kit hwWallet's rect includes its USB cable (runs to +u, ≈ 200 px right of the body).
// extPiece on a browser: the *_EXT entries carry z = 314 (browserWin's top edge before scaling) and the browser's wrap scale —
//   pass opts.z = q.z and opts.scale = q.scale; extPiece scales about its own ground point, so the plug lands on the wrapped
//   browser's top edge. Draw them AFTER the browser. rect() uses EXT.extLifted for these.
// Zones (left → right, anchors U0 on v = 0; screen X of an anchor = 0.819·U0, screen Y = −0.287·U0):
//   A 资金池现场 U0 = 0 · B 支票之路 U0 = 4200 · C 编译车间 U0 = 8800 (Vyper X < −200, solc / guard −50..700, poison ≥ 850)
//   · D 连接街 U0 = 14400 (WalletConnect X < −650, 全局入口 −650..200, 扩展 200..500, 社交 ≥ 650) · E 验钞实验室 U0 = 20000
//   (供应链 X < −580, 芯片 / Passphrase −550..400, 屏幕 ≥ 470) · F 签名台 U0 = 25600.
// Native-SVG areas (zone tags, title card, doors, 62-dot matrix, cheque label row) are given as a ground origin + a box kind in EXT.
// Overlap rule used by the check: within a zone no two object rects intersect, except the extension pieces plugged into their browser (INSIDE).
import { Wp, camAt } from "../../kit/iso.mjs";

/** zone-local placer: (X, Y) = SCREEN px offset (world-canvas px at camera scale 1) from the zone's anchor (U0, 0). */
const zone = (U0) => (X, Y, extra = {}) => ({ u: Math.round(U0 + 0.8192 * X - 1.1472 * Y), v: Math.round(0.5736 * X + 1.6383 * Y), ...extra });

export const U_A = 0, U_B = 4200, U_C = 8800, U_D = 14400, U_E = 20000, U_F = 25600;
/** ground routes (native SVG dashed lines along +u): build (back, ink) and sign (front, teal) */
export const ROUTE = { u0: -1800, u1: U_F + 600, build: -900, sign: 450 };
export const routeAt = (u, which = "sign") => ({ u: Math.round(u), v: ROUTE[which] });
const BRW_TOP = 314;                                         // kit browserWin top edge z (before wrap)
/** extPiece spots on a wrapped browser: du = offset along the top edge (world units, before wrap) */
const onBrw = (brw, du, k) => ({ u: Math.round(brw.u + du * k), v: brw.v, z: BRW_TOP, scale: k });

// ---------------------------------------------------------------- A 资金池现场 (seg1 全段; seg2 L0) — U0 = 0
const a = zone(U_A);
export const A_POOLS = [-760, -610, -460, -310].map((X) => a(X, -120, { scale: 0.45 })); // E08 ammPool ×4 0.45 (pETH/ETH, msETH/ETH, alETH/ETH, CRV/ETH), tags "池 1–4" via wlab
export const A_VYPER = a(-530, -330, { scale: 0.4 });       // ep28 typesetter "Vyper" 0.4 (small, behind the pools), ver "0.2.15–0.3.0"
export const A_DOTS = a(-800, 60);                          // 62-dot matrix (native SVG, 1 dot = 100 万美元) from here, EXT.dots62
export const A_SRC = a(-100, -150);                         // kit doc standing title "源码", lines ["nonreentrant('lock')"]
export const A_SEAL = a(40, -60, { scale: 0.5 });           // kit seal "审计通过" (wrap 0.5!)
export const A_DOORS = [a(300, -130), a(520, -130)];        // two doors "移除流动性" / "添加流动性" (native SVG), EXT.door
export const A_LOCKS = [a(300, -40, { scale: 0.5 }), a(520, -40, { scale: 0.5 })]; // kit padlock "lock" ×2 (wrap 0.5!), lift onto the doors with a translate if wanted
export const A_CALLBACK = a(650, 20, { scale: 0.5 });       // E04 callbackArm red 0.5 (only flashes in seg1 L7)
export const A_SLOTS = a(850, -120, { scale: 0.5 });        // E03 slotCabinet "存储槽位" n 4 (wrap 0.5!)
export const A_TITLE = a(200, 180);                         // title card "签名那一刻，为什么还会失守？" (native SVG), EXT.titleCard
export const A_HW = a(700, 200, { scale: 0.5 });            // kit hwWallet small "正版" (wrap 0.5!), fades in seg1 L10
export const A_TAG = a(-400, 260);                          // zone tag "资金池现场" (native SVG), EXT.zoneTag

// ---------------------------------------------------------------- B 支票之路 (seg2 全段; seg3 L0) — U0 = 4200
const b = zone(U_B);
export const B_CHEQUE = b(-650, 0, { scale: 0.8 });         // E09 cheque hero title "交易" 0.8; label row above it (EXT.chqLabels from here)
export const B_AUDITOR = b(-200, -100, { scale: 0.45 });    // kit person signer 0.45 "审计员"
export const B_MAG = b(-150, -120);                         // kit magnifier "审计 · 查条款" (original size, z lift)
export const B_TS = b(100, -120, { scale: 0.6 });             // ep28 typesetter "编译器 · 排版机" 0.6
export const B_RUNNER = b(320, -100, { scale: 0.45 });      // kit person engineer 0.45 "跑腿员"
export const B_HW = b(520, -120, { scale: 0.9 });           // kit hwWallet big "验钞机", screenText "核对金额" (wrap 0.9!)
export const B_ATK = b(860, -30, { scale: 0.4 });           // kit person attacker grey 0.4 + native hand "必须拿到设备" (比喻不成立角)
// back-left row = build line: source → typesetter → chain
export const B_SRC = b(-900, -380);                         // kit doc standing "源码"
export const B_TSLINE = b(-650, -380, { scale: 0.5 });        // ep28 typesetter 0.5 (build line)
export const B_CHAIN = b(-380, -380, { scale: 0.4 });        // kit chain n 3 "链上字节码" (wrap 0.4!)
// front row = sign line: page / social card → connection layer → hardware screen
export const B_BRW = b(-700, 220, { scale: 0.5 });          // kit browserWin "网页" (wrap 0.5!)
export const B_PHONE = b(-500, 250, { scale: 0.45 });        // kit phone "社交卡片" (wrap 0.45!)
export const B_RPC = b(-300, 220, { scale: 0.6 });           // kit rpc "连接层" (wrap 0.6!)
export const B_HWLINE = b(-80, 230, { scale: 0.6 });        // kit hwWallet screen "0x…" (wrap 0.6!)
export const B_RUN = [b(-500, 340), b(-300, 340), b(-80, 340)].map((q) => ({ ...q, scale: 0.6 })); // E09 cheque 0.6 walking the sign line (start / at rpc / at hwWallet)
export const B_TAG = b(-1000, 330);                          // zone tag "支票之路"

// ---------------------------------------------------------------- C 编译车间 (seg3 全段; seg4 L0) — U0 = 8800
const c = zone(U_C);
// Vyper corner
export const C_VYPER = c(-1050, -150);                      // ep28 typesetter "Vyper" 1.0, ver "0.2.15–0.3.0" red → "≥0.3.1" green
export const C_SLOTS = c(-700, -200, { scale: 0.6 });       // E03 slotCabinet "存储槽位" n 4 (wrap 0.6!)
export const C_DOORS = [c(-480, -150), c(-290, -150)];      // doors "移除流动性" / "添加流动性" (native SVG), EXT.door
export const C_LOCKS = [c(-480, -50, { scale: 0.5 }), c(-290, -50, { scale: 0.5 })]; // kit padlock ×2 (wrap 0.5!)
export const C_POOL = c(-750, 120, { scale: 0.5 });         // E08 ammPool "池子" 0.5 (state board above it: native)
export const C_CALLBACK = c(-560, 80, { scale: 0.6 });      // E04 callbackArm "外部回调" 0.6
export const C_CEI = [c(-1150, 150), c(-1030, 190), c(-910, 230)]; // kit doc standing ×3 "检查" "改状态" "交互"
// Solidity corner
export const C_SOLC = c(100, -250, { scale: 0.7 });         // ep28 typesetter "solc" 0.7, lever "via IR"
export const C_BYTES = [c(0, -60), c(0, 20)];               // E03 byteBlock ×2 "旧流水线" / "via IR" (default cell / n; move onto the balance pans)
export const C_BAL = c(450, -150, { scale: 0.6 });          // E01 balance (wrap 0.6!)
export const C_CLOCK = c(650, -60, { scale: 0.45 });        // kit clock "发布不到 1 个月" (wrap 0.45!)
// poison corner
export const C_PARCELS = [c(900, -200), c(1000, -160), c(1100, -120)].map((q) => ({ ...q, scale: 0.8 })); // E07 parcel ×3 0.8 "Hardhat 插件" "Foundry 依赖" "测试脚本"
export const C_LAPTOP = c(980, 40, { scale: 0.55 });        // kit laptop "CI", screen "FFI" (wrap 0.55!)
export const C_LOCAL = c(1250, 80);                         // kit doc flat "本机文件"
export const C_KEY = c(1250, -20, { scale: 0.5 });          // kit key "部署私钥" (wrap 0.5!), dragged out along a red dashed line
// guard corner
export const C_BUGS = c(100, 200);                          // kit doc standing title "已知 Bug 列表"
export const C_VLOCK = c(250, 220, { scale: 0.5 });         // kit padlock on the version plate (wrap 0.5!; or lift it onto C_SOLC's anchors.ver)
export const C_GRADER = c(500, 200, { scale: 0.55 });       // E14 gradingMachine "字节码验证", title "Sourcify / Etherscan" 0.55
export const C_TAG = c(-1200, 330);                         // zone tag "编译车间"

// ---------------------------------------------------------------- D 连接街 (seg4 全段; seg5 L0) — U0 = 14400
const d = zone(U_D);
// WalletConnect corner
export const D_BRW_WC = d(-1100, -60, { scale: 0.55 });     // kit browserWin with a QR code on the page (wrap 0.55!)
export const D_PHONE_WC = d(-880, -20, { scale: 0.5 });     // kit phone "钱包" (wrap 0.5!)
export const D_RELAY = d(-700, -120, { scale: 0.6 });       // kit rpc "中继 · 会话" (wrap 0.6!)
export const D_LETTERS = [d(-760, 60), d(-680, 90)];        // E01 letter ×2 (signature requests; second red "Permit2 授权")
export const D_VERIFY = d(-930, 160, { scale: 0.6 });       // E20 dnsSignpost "Verify · 域名", domain "官网？" 0.6
// global wallet entry corner
export const D_BRW_INJ = d(-300, -80, { scale: 0.55 });     // kit browserWin + native slot "全局钱包入口" on top (wrap 0.55!)
export const D_INJ_EXT = [-110, 0, 110].map((du) => onBrw(D_BRW_INJ, du, 0.55)); // ep28 extPiece ×3 "钱包 A" "钱包 B" "恶意扩展"(attacker) on its top edge
export const D_INJ_LETTER = d(-120, -200);                  // E01 letter (收款地址被换)
export const D_6963 = [d(-480, 230), d(-200, 230), d(80, 230)]; // E01 signBoard plate ×3 "我是钱包 A / B / C"
// extension corner
export const D_BRW_EXT = d(350, -80, { scale: 0.55 });      // kit browserWin, page "合约地址" "安全检查 ✓" under a red dashed disguise frame (wrap 0.55!)
export const D_EXT_TR = onBrw(D_BRW_EXT, 0, 0.55);          // ep28 extPiece "翻译插件" attacker, tendril into the page
// social corner
export const D_PHONES = [d(700, -40, { scale: 0.5 }), d(820, 0, { scale: 0.5 })]; // kit phone ×2 (feed + card button "铸造") (wrap 0.5!)
export const D_ACTION = d(1000, -120, { scale: 0.5 });      // kit rack "Action 后端" (wrap 0.5!)
export const D_REGISTRY = d(1150, 40);                      // kit doc standing title "白名单注册表"
export const D_SIM = d(920, 140, { scale: 0.5 });           // E14 gradingMachine "交易模拟", screen "结果：清空钱包" red 0.5
export const D_TAG = d(-1100, 330);                         // zone tag "连接街"

// ---------------------------------------------------------------- E 验钞实验室 (seg5 全段; seg6 L0) — U0 = 20000
const e = zone(U_E);
// supply chain corner
export const E_PARCEL = e(-1000, -40, { scale: 0.9 });      // E07 parcel "快递" 0.9 (opened, red)
export const E_HW_SUP = e(-900, 60, { scale: 0.5 });        // kit hwWallet small (wrap 0.5!)
export const E_PRESEED = e(-1150, 100);                     // kit doc note "预置助记词卡" (red X)
export const E_PROOF = e(-800, -120);                       // E02 proofCard text "真伪证明" (original size)
export const E_MNEMONIC = e(-650, 30, { scale: 0.5 });      // E02 mnemonicPlate "现场生成" (wrap 0.5!)
// chip corner
export const E_MCU = e(-350, -120);                         // ep28 chipBoard kind "mcu" probe, label "普通微控制器 · 闪存" 1.0
export const E_SE = e(-200, 60);                            // ep28 chipBoard kind "se" "安全芯片" 1.0
export const E_HOUR = e(-500, 100, { scale: 0.5 });         // kit hourglass "15 分钟" (wrap 0.5!)
export const E_JAR = e(-80, -140, { scale: 0.5 });          // E02 seedJar "加密种子" (wrap 0.5!)
// passphrase corner
export const E_PASS = e(60, -30, { scale: 0.6 });           // kit padlock "Passphrase · 第 25 个词" (wrap 0.6!)
export const E_TREE = e(250, -120, { scale: 0.6 });         // E02 deriveTree "派生地址" 0.6
// screen corner
export const E_HW = e(550, 0);                              // kit hwWallet big main screen, screenText "Data: 0x095ea7b3…" → "授权 500 USDC → Uniswap Router"
export const E_DESC = e(600, -200);                         // kit doc standing title "ERC-7730 描述符"
export const E_SEAL = e(850, -180, { scale: 0.5 });         // kit seal "签名 · 注册表" (wrap 0.5!)
export const E_CHEQUE = e(950, 120, { scale: 0.6 });        // E09 cheque hero 0.6 (fields light up one by one)
export const E_TAG = e(-1100, 330);                         // zone tag "验钞实验室"

// ---------------------------------------------------------------- F 签名台 (seg6 全段) — U0 = 25600
const g = zone(U_F);
export const F_DESK = g(0, -50, { scale: 0.7 });            // kit desk "签名台" (wrap 0.7!)
export const F_USER = g(-180, 40, { scale: 0.5 });          // kit person (user) 0.5
export const F_BRW = g(-450, -80, { scale: 0.5 });          // kit browserWin "干净配置" (no extension pieces) (wrap 0.5!)
export const F_HW = g(180, 60, { scale: 0.6 });             // kit hwWallet (wrap 0.6!)
export const F_CHEQUE = g(40, 90, { scale: 0.6 });          // E09 cheque hero 0.6 (readable)
export const F_ROLES = [g(500, -120), g(780, -60), g(1060, 0)]; // E01 signBoard plate ×3 "做 dApp 的" "写合约的" "做钱包的"
export const F_USER3 = g(-350, 150);                        // kit doc standing title "用户三件事"
export const F_SIGN = g(-700, 100);                         // E01 signBoard plate "签名台"
export const F_TAG = g(-700, 330);                          // zone tag "签名台"

// ---------------------------------------------------------------- framing
// Each object's on-screen footprint relative to its ground point, world-canvas px at scale 1 (from ep17–ep18 layouts; ep28 objects,
// deriveTree and hwWallet measured from the rendered SVGs: visible geometry only, contact shadows / glow / hidden layers excluded).
export const EXT = {
  ammPool: [-136, -215, 136, 61], typesetter: [-119, -168, 144, 57], docStanding: [-51, -154, 49, 12], docFlat: [-89, -45, 141, 58],
  docNote: [-70, -47, 98, 36], seal: [-146, -142, 147, 69], padlock: [-56, -138, 62, 28], callbackArm: [-49, -107, 79, 24],
  slotCabinet4: [-209, -367, 209, 90], hwWallet: [-73, -62, 289, 33], cheque: [-75, -124, 74, 24], person: [-50, -208, 50, 7],
  personAtk: [-50, -229, 50, 7], magnifier: [-58, -260, 120, -105], chain3: [-213, -171, 213, 85], browserWin: [-201, -332, 201, 81],
  phone: [-70, -195, 58, 27], rpc: [-77, -258, 78, 38], byteBlock: [-7, -74, 171, 5], balance: [-163, -267, 163, 40], clock: [-76, -193, 61, 2],
  parcel: [-38, -57, 38, 18], laptop: [-164, -234, 141, 66], key: [-75, -35, 84, 31], gradingMachine: [-91, -128, 91, 43],
  letter: [-28, -56, 26, 0], dnsSignpost: [-127, -222, 127, 20], signPlate: [-146, -245, 119, 54], rack: [-113, -349, 113, 51],
  proofCard: [-61, -158, 59, 23], mnemonicPlate: [-110, -215, 110, 50], hourglass: [-56, -201, 56, 28], seedJar: [-63, -170, 63, 29],
  deriveTree: [-207, -315, 244, 25], desk: [-147, -272, 147, 74], chipBoard: [-75, -41, 75, 36], chipBoardProbe: [-146, -68, 75, 36],
  extPiece: [-26, -73, 32, 7], extLifted: [-26, -345, 32, -265],
  // native-SVG areas, from their ground origin
  zoneTag: [-110, -24, 110, 30], titleCard: [-220, -140, 220, 10], door: [-90, -190, 90, 15], dots62: [0, 0, 320, 120], chqLabels: [-200, -230, 200, -130],
};
// rect(o, kind, scale) → world-canvas bbox [x0, y0, x1, y1] of that object standing at o (z lifts it, except extLifted which already includes z 314)
export const rect = (o, kind, scale = o.scale ?? 1) => {
  const [X, Y] = Wp(o.u, o.v, kind === "extLifted" ? 0 : o.z ?? 0); const q = EXT[kind];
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
  pools: [...A_POOLS.map((q) => r(q, "ammPool")), r(A_VYPER, "typesetter"), r(A_DOTS, "dots62")],
  lock: [r(A_SRC, "docStanding"), r(A_SEAL, "seal"), ...A_DOORS.map((q) => r(q, "door")), ...A_LOCKS.map((q) => r(q, "padlock")),
    r(A_CALLBACK, "callbackArm"), r(A_SLOTS, "slotCabinet4"), r(A_VYPER, "typesetter")],
  hook: [r(A_TITLE, "titleCard"), r(A_HW, "hwWallet"), r(A_TAG, "zoneTag")],
  // B
  cheque: [r(B_CHEQUE, "cheque"), r(B_CHEQUE, "chqLabels"), r(B_TAG, "zoneTag")],
  metaphor: [r(B_AUDITOR, "person"), r(B_MAG, "magnifier"), r(B_TS, "typesetter"), r(B_RUNNER, "person"), r(B_HW, "hwWallet"), r(B_ATK, "personAtk")],
  build: [r(B_SRC, "docStanding"), r(B_TSLINE, "typesetter"), r(B_CHAIN, "chain3")],
  sign: [r(B_BRW, "browserWin"), r(B_PHONE, "phone"), r(B_RPC, "rpc"), r(B_HWLINE, "hwWallet"), ...B_RUN.map((q) => r(q, "cheque"))],
  // C
  vyper: [r(C_VYPER, "typesetter"), r(C_SLOTS, "slotCabinet4"), ...C_DOORS.map((q) => r(q, "door")), ...C_LOCKS.map((q) => r(q, "padlock")),
    r(C_POOL, "ammPool"), r(C_CALLBACK, "callbackArm"), ...C_CEI.map((q) => r(q, "docStanding")), r(C_TAG, "zoneTag")],
  solc: [r(C_SOLC, "typesetter"), ...C_BYTES.map((q) => r(q, "byteBlock")), r(C_BAL, "balance"), r(C_CLOCK, "clock")],
  poison: [...C_PARCELS.map((q) => r(q, "parcel")), r(C_LAPTOP, "laptop"), r(C_LOCAL, "docFlat"), r(C_KEY, "key")],
  guard: [r(C_BUGS, "docStanding"), r(C_VLOCK, "padlock"), r(C_GRADER, "gradingMachine")],
  // D
  wc: [r(D_BRW_WC, "browserWin"), r(D_PHONE_WC, "phone"), r(D_RELAY, "rpc"), ...D_LETTERS.map((q) => r(q, "letter")), r(D_VERIFY, "dnsSignpost"), r(D_TAG, "zoneTag")],
  inject: [r(D_BRW_INJ, "browserWin"), ...D_INJ_EXT.map((q) => r(q, "extLifted")), r(D_INJ_LETTER, "letter"), ...D_6963.map((q) => r(q, "signPlate"))],
  ext: [r(D_BRW_EXT, "browserWin"), r(D_EXT_TR, "extLifted")],
  social: [...D_PHONES.map((q) => r(q, "phone")), r(D_ACTION, "rack"), r(D_REGISTRY, "docStanding"), r(D_SIM, "gradingMachine")],
  // E
  supply: [r(E_PARCEL, "parcel"), r(E_HW_SUP, "hwWallet"), r(E_PRESEED, "docNote"), r(E_PROOF, "proofCard"), r(E_MNEMONIC, "mnemonicPlate"), r(E_TAG, "zoneTag")],
  chip: [r(E_MCU, "chipBoardProbe"), r(E_SE, "chipBoard"), r(E_HOUR, "hourglass"), r(E_JAR, "seedJar")],
  pass: [r(E_PASS, "padlock"), r(E_TREE, "deriveTree")],
  screen: [r(E_HW, "hwWallet"), r(E_DESC, "docStanding"), r(E_SEAL, "seal"), r(E_CHEQUE, "cheque")],
  // F
  desk: [r(F_DESK, "desk"), r(F_USER, "person"), r(F_BRW, "browserWin"), r(F_HW, "hwWallet"), r(F_CHEQUE, "cheque"), r(F_USER3, "docStanding")],
  roles: F_ROLES.map((q) => r(q, "signPlate")),
  signF: [r(F_SIGN, "signPlate"), r(F_TAG, "zoneTag")],
};
// plugged into their browser's top edge on purpose — excluded from the overlap check (still inside every framing)
export const INSIDE = { D: [R.inject[1], R.inject[2], R.inject[3], R.ext[1]] };
export const ZONE_RECTS = {
  A: [...R.pools, ...R.lock.filter((q, i) => i < R.lock.length - 1), ...R.hook],
  B: [...R.cheque, ...R.metaphor, ...R.build, ...R.sign],
  C: [...R.vyper, ...R.solc, ...R.poison, ...R.guard],
  D: [...R.wc, ...R.inject, ...R.ext, ...R.social].filter((q) => !INSIDE.D.includes(q)),
  E: [...R.supply, ...R.chip, ...R.pass, ...R.screen],
  F: [...R.desk, ...R.roles, ...R.signF],
};
const Z = ZONE_RECTS;
const SAFE = [100, 280, 1820, 860];                      // default target: below the term-card corner (y ≥ 280), inside x 60–1860 / y 160–860
const MID = [300, 300, 1620, 860];                       // close-ups: a little narrower, room for code cards / event cards at the sides

// ---------------------------------------------------------------- camera presets → KIT.camSet(tl, CAMS.x) / KIT.cam(tl, t, CAMS.x, dur)
export const CAMS = {
  // 全景：A–F 整条签名之路，两条路线可见（seg6 L9–L11、L14 + 结束卡）
  wide: fit([...Z.A, ...Z.B, ...Z.C, ...Z.D, ...INSIDE.D, ...Z.E, ...Z.F], [60, 220, 1860, 860], 1),
  // 分区全景
  A: fit(Z.A, SAFE), B: fit(Z.B, SAFE), C: fit(Z.C, SAFE), D: fit([...Z.D, ...INSIDE.D], SAFE), E: fit(Z.E, SAFE), F: fit(Z.F, SAFE),
  // A 四个池子 + 点阵 + 后方小排版机（seg1 起点 L0–L1）
  poolsA: fit(R.pools, MID),
  // A 源码 + 审计章 + 两扇门两把同名锁 + 回调臂 + 槽位柜 + 小排版机（seg1 L2–L8）
  lockA: fit(R.lock, SAFE),
  // A 池子 + 源码 + 题卡 + 小硬件钱包（seg1 L9–L12 终点；seg2 起点）
  hookA: fit([...R.pools.slice(0, 4), r(A_SRC, "docStanding"), r(A_SEAL, "seal"), ...R.hook], SAFE),
  // B 主角支票 + 三层标签（seg2 L0–L4）
  chequeB: fit([...R.cheque, r(B_AUDITOR, "person")], MID, 1.3),
  // B 放大镜 → 排版机 → 跑腿员 → 验钞机 + 不成立角（seg2 L5–L12）
  metaphorB: fit(R.metaphor, SAFE),
  // B 两条风险线全景（seg2 L13–L17 终点；seg3 起点）
  linesB: fit([...R.build, ...R.sign, ...R.metaphor], SAFE),
  // C Vyper 角：大排版机 + 槽位柜 + 门锁 + 回调臂 + 池子 + CEI 三张纸（seg3 L0–L10）
  vyperC: fit(R.vyper.slice(0, -1), SAFE),
  // C solc 排版机 + 拨杆 + 两段字节码 + 天平 + 时钟（seg3 L11–L15）
  solcC: fit(R.solc, MID),
  // C 三个包裹 + CI 笔记本 + 本机文件 + 私钥（seg3 L16–L19）
  poisonC: fit(R.poison, MID),
  // C Bug 列表 + 版本锁 + 验证机 (+ solc 排版机的版本牌)（seg3 L20–L23 终点；seg4 起点）
  guardC: fit([...R.guard, r(C_SOLC, "typesetter")], MID),
  // D 二维码网页 + 手机 + 中继 + 两封请求 + Verify 路牌（seg4 L0–L5）
  wcD: fit(R.wc.slice(0, -1), MID),
  // D 全局入口 + 三块扩展 + 三块声明牌（seg4 L6–L14）
  injectD: fit(R.inject, SAFE),
  // D 翻译插件 + 被伪装的页面（seg4 L15–L18）
  extD: fit(R.ext, MID, 1.3),
  // D 两部手机 + Action 后端 + 注册表 + 模拟机（seg4 L19–L25 终点；seg5 起点）
  socialD: fit(R.social, MID, 1.3),
  // E 快递 + 小硬件钱包 + 预置卡 + 真伪证明 + 助记词板（seg5 L0–L4）
  supplyE: fit(R.supply.slice(0, -1), MID, 1.3),
  // E 两块芯片板 + 探针波形 + 沙漏 + 种子罐 + Passphrase 锁 + 派生树（seg5 L5–L14）
  chipE: fit([...R.chip, ...R.pass], SAFE),
  // E 大硬件屏幕 + 描述符 + 公章 + 支票（seg5 L15–L23 终点；seg6 起点）
  screenE: fit(R.screen, MID, 1.3),
  // F 签名台 + 用户 + 干净浏览器 + 硬件钱包 + 支票 + 三块角色牌 + 用户三件事（seg6 L0–L8、L12–L13）
  deskF: fit(Z.F, SAFE),
};
/** alias (ep11 convention): the whole world */
export const world = CAMS.wide;
CAMS.world = CAMS.wide;
