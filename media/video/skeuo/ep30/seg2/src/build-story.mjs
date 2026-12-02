// ep30/seg2「② 联合曲线」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.seamA（BRIEF）。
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
import { segInit, evt, gtag, at, Wp, f } from "../../../kit/segbase.mjs";
import * as O from "../../../kit/objects.mjs";
import * as X from "../../kit-ext/objects-ext.mjs";
import * as E1 from "../../../ep01/kit-ext/objects-ext.mjs";
import * as E2 from "../../../ep02/kit-ext/objects-ext.mjs";
import * as E3 from "../../../ep03/kit-ext/objects-ext.mjs";
import * as E5 from "../../../ep05/kit-ext/objects-ext.mjs";
import * as E8 from "../../../ep08/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";
// ends static on CAMS.fixB

const MID = [300, 300, 1620, 860];
const r = L.rect;
const CAMX = {
  ...L.CAMS,
  // A 坡道 + 狙击机器人 + 排队散户（curveA 再放宽一点，L4 要看到散户）
  curveAll: L.fit([r(L.A_RAMP, "bondingRamp"), ...L.R.snipers, ...L.A_BUYERS.map((q) => r(q, "person"))], MID, 1.4),
  // B 迁移线 + 修复角（L18：放大镜查已存在的歪池子，传送带改道）
  gradFix: L.fit([...L.R.grad, ...L.R.fix], [200, 300, 1720, 860]),
  // A 特权角 + 焊缝环 ① 到 B 修复角（L21 回扣开头）
  abWide: L.fit([...L.R.heist, ...L.R.seamA, ...L.R.fix], [160, 300, 1760, 860]),
};
const S = segInit(import.meta.url, { cams: CAMX, ext: [X, E1, E2, E3, E5, E8] });
const { A, put, add, lb, up, LS, w } = S;
const R0 = (n) => Math.round(n);

/** 不支持 opts.scale 的物件：绕地面点缩放一层，anchors 一并换算；hid 给出时整件包进透明 <g id=hid> */
const W = (key, o, obj, k, { dy = 0, hid } = {}) => {
  const [gx, gy] = at(o);
  const sc = (p) => [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k];
  const wrap = (svg) => { const g = `<g transform="translate(${R0(gx)},${R0(gy)}) scale(${k}) translate(${R0(-gx)},${R0(-gy)})">${svg}</g>`; return hid ? S.hid(hid, g) : g; };
  put(key, o, obj, dy, { wrap });
  for (const n in A[key]) { const v = A[key][n]; if (Array.isArray(v) && v.length === 2 && typeof v[0] === "number") A[key][n] = sc(v); }
};
const pt = (p) => `${R0(p[0])},${R0(p[1])}`;
const coin = (p, c = "#e0b64a", st = "#9a7417", rr = 9) => `<circle cx="${R0(p[0])}" cy="${R0(p[1])}" r="${rr}" fill="${c}" stroke="${st}" stroke-width="2"/>`;
const tagSvg = (o, text) => { const [x, y] = at(o); return `<g><rect x="${R0(x - 110)}" y="${R0(y - 24)}" width="220" height="54" rx="10" fill="#fbf9f4" stroke="#1d93ba" stroke-width="3"/><text x="${R0(x)}" y="${R0(y + 12)}" text-anchor="middle" font-size="26" font-weight="700" fill="#1c1c1c">${text}</text></g>`; };

// ---------------------------------------------------------------- 地面：参观路线 + 区牌 + 链上账本连线
add({ u: 0, v: -9000 }, `<path d="M${pt(Wp(L.ROUTE_U[0], 0, 0))}L${pt(Wp(4200, 0, 0))}" stroke="#2aa3c9" stroke-width="4" stroke-dasharray="14 12" fill="none" opacity="0.7"/>`);
add(L.A_TAG, tagSvg(L.A_TAG, "A · 发射台"));
add(L.B_TAG, tagSvg(L.B_TAG, "B · 毕业码头"));
const cA = at(L.CHAINS.A), cB = at(L.CHAINS.B), cC = at(L.CHAINS.C);
const link = (p, q) => `<path d="M${pt(p)}L${pt(q)}" stroke="#4b4f56" stroke-width="5" stroke-dasharray="16 6" fill="none"/>`;
add({ u: 0, v: -8000 }, link([cA[0] - 700, cA[1] + 245], [cA[0] - 100, cA[1] - 40]) + link([cA[0] + 100, cA[1] - 40], [cB[0] - 100, cB[1] - 40]) + link([cB[0] + 100, cB[1] - 40], [cC[0] - 100, cC[1] - 40]));
W("chA", L.CHAINS.A, O.chain(L.CHAINS.A, { id: "chA", n: 3 }), 0.5);
W("chB", L.CHAINS.B, O.chain(L.CHAINS.B, { id: "chB", n: 3 }), 0.5);

// ---------------------------------------------------------------- A 发射台（seg1 末帧 + L0–L4）
put("ramp", L.A_RAMP, X.bondingRamp(L.A_RAMP, { id: "ramp", level: 0.08 }));
W("cfund", L.A_SAFE, O.safe(L.A_SAFE, { id: "cfund", gold: true }), 0.6);
put("pipeA", L.PIPES.A.o, E1.pipe(L.PIPES.A.o, { id: "pipeA", pts: L.PIPES.A.pts }));
const ringA = Wp(L.SEAMS.A.u, L.SEAMS.A.v, 40);
add(L.SEAMS.A, `<g id="seamA-red"><circle cx="${R0(ringA[0])}" cy="${R0(ringA[1])}" r="30" fill="none" stroke="#e0453a" stroke-width="8" stroke-dasharray="11 6"/></g>` +
  S.hid("seamA-grn", `<circle cx="${R0(ringA[0])}" cy="${R0(ringA[1])}" r="30" fill="none" stroke="#1f9d55" stroke-width="9"/>`), 2);
L.A_BUYERS.forEach((q, i) => {
  put("buy" + i, q, O.person(q, { id: "buy" + i, scale: q.scale }));
  add(q, S.hid("buyg" + i, O.person(q, { id: "buyg" + i + "p", scale: q.scale, color: "#a3a3a3" }).svg), 1);
});
// 三台 MEV 机器人 + 捆绑绳（整组 #snp，L3 一起冲到坡脚）
const snpSvg = L.A_SNIPERS.map((q, i) => E8.liqBot(q, { id: "snp" + i, scale: q.scale, state: "attacker", scr: "" }).svg).join("");
const rope = L.A_SNIPERS.map((q) => Wp(q.u, q.v, 22));
add(L.A_SNIPERS[1], `<g id="snp">${snpSvg}<path d="M${rope.map(pt).join("L")}" stroke="#a8322a" stroke-width="4" fill="none"/>${rope.map((p) => `<circle cx="${R0(p[0])}" cy="${R0(p[1])}" r="5" fill="#a8322a"/>`).join("")}</g>`);
const SNP_DX = -330, SNP_DY = -70;      // 冲到坡脚前（zone A 的画布坐标 = 屏幕偏移）
const snpTo = [at(L.A_SNIPERS[1])[0] + SNP_DX, at(L.A_SNIPERS[1])[1] + SNP_DY];
const buyC = at(L.A_BUYERS[2]);
add(L.A_BUYERS[3], S.hid("dump", `<path d="M${pt([snpTo[0] - 40, snpTo[1] - 30])}Q${pt([(snpTo[0] + buyC[0]) / 2, snpTo[1] - 120])} ${pt([buyC[0] + 30, buyC[1] - 70])}" stroke="#e0453a" stroke-width="5" stroke-dasharray="12 8" fill="none"/>` +
  `<path d="M${pt([buyC[0] + 22, buyC[1] - 84])}L${pt([buyC[0] + 30, buyC[1] - 66])}L${pt([buyC[0] + 46, buyC[1] - 78])}" stroke="#e0453a" stroke-width="5" fill="none"/>`), 30);
// 特权角（seg1 布景，L21 回扣）
put("staff", L.A_STAFF, O.person(L.A_STAFF, { id: "staff", role: "engineer", scale: L.A_STAFF.scale, color: "#9a9a9a" }));
W("pkey", L.A_KEY, O.key(L.A_KEY, { id: "pkey", state: "attacker" }), 0.6);
const bd = at(L.A_BADGE);
add(L.A_BADGE, `<path d="M${R0(bd[0])},${R0(bd[1] - 70)}L${R0(bd[0])},${R0(bd[1] - 52)}" stroke="#4b4f56" stroke-width="4"/><rect x="${R0(bd[0] - 14)}" y="${R0(bd[1] - 74)}" width="28" height="6" rx="2" fill="#4b4f56"/>`, -1);
put("badge", L.A_BADGE, E5.keycard(L.A_BADGE, { id: "badge", scale: L.A_BADGE.scale, blank: true }), 0, { wrap: (svg) => `<g id="badgeMv">${svg}</g>` });
W("flash", L.A_FLASH, E1.flashDesk(L.A_FLASH, { id: "flash" }), 0.55);
const tc = at(L.A_TITLE);
add(L.A_TITLE, `<g id="titleA"><rect x="${R0(tc[0] - 220)}" y="${R0(tc[1] - 140)}" width="440" height="150" rx="14" fill="#fffdf8" stroke="#1c1c1c" stroke-width="3"/>` +
  `<rect x="${R0(tc[0] - 220)}" y="${R0(tc[1] - 140)}" width="440" height="14" rx="6" fill="#e0453a"/>` +
  `<text x="${R0(tc[0])}" y="${R0(tc[1] - 84)}" text-anchor="middle" font-size="28" font-weight="700" fill="#1c1c1c">2024 年 5 月 · 发射平台</text>` +
  `<text x="${R0(tc[0])}" y="${R0(tc[1] - 36)}" text-anchor="middle" font-size="20" fill="#c3352b">未收回的特权 + 闪电贷 · 约 190 万美元</text></g>`);

// ---------------------------------------------------------------- B 毕业码头（L5–L21）
put("belt", L.B_BELT, E2.conveyor(L.B_BELT, { id: "belt", len: 360, width: 80 }));
const gp = at(L.B_POOL);
add(L.B_POOL, S.hid("ghost", `<rect id="ghost-box" x="${R0(gp[0] - 82)}" y="${R0(gp[1] - 129)}" width="164" height="166" rx="12" fill="none" stroke="#9a9a9a" stroke-width="4" stroke-dasharray="12 8"/>`) +
  S.hid("ghostG", `<rect x="${R0(gp[0] - 82)}" y="${R0(gp[1] - 129)}" width="164" height="166" rx="12" fill="rgba(31,157,85,0.08)" stroke="#1f9d55" stroke-width="5" stroke-dasharray="12 8"/>`));
put("fpool", L.B_FAKEPOOL, E8.ammPool(L.B_FAKEPOOL, { id: "fpool", scale: L.B_FAKEPOOL.scale, state: "attacker", lvlL: 0.12, lvlR: 0.95, read: "" }), 0, { grow: true });
put("squat", L.B_SQUATTER, O.person(L.B_SQUATTER, { id: "squat", state: "attacker", scale: L.B_SQUATTER.scale }), 0, { grow: true });
// 被跳过的"检查"空框
const CHK = { u: L.B_BELT.u + 250, v: L.B_BELT.v + 90 }, ck0 = at(CHK);
add(CHK, S.hid("chk", `<rect x="${R0(ck0[0] - 34)}" y="${R0(ck0[1] - 60)}" width="68" height="60" rx="6" fill="rgba(255,255,255,0.5)" stroke="#9a9a9a" stroke-width="3" stroke-dasharray="8 6"/>`) +
  S.hid("chkX", `<path d="M${R0(ck0[0] - 26)},${R0(ck0[1] - 54)}L${R0(ck0[0] + 26)},${R0(ck0[1] - 6)}M${R0(ck0[0] + 26)},${R0(ck0[1] - 54)}L${R0(ck0[0] - 26)},${R0(ck0[1] - 6)}" stroke="#e0453a" stroke-width="7" stroke-linecap="round"/>`), 40);
// 传送带上的资金 + 剩余代币（L6 前进，L9 倒进歪池子）
const beltPts = [0, 1, 2, 3, 4, 5].map((i) => Wp(L.B_BELT.u - 160 + i * 22, L.B_BELT.v + (i % 2 ? 12 : -12), 84));
add(L.B_BELT, S.hid("coins", beltPts.map((p, i) => (i % 3 === 2 ? coin(p, "#5cc0e0", "#1f7896") : coin(p))).join("")), 60);
const BELT_DX = R0(0.819 * 300), BELT_DY = R0(-0.287 * 300);
const fpTop = A.fpool.hopL ?? A.fpool.top;
const coinsEnd = [beltPts[2][0] + BELT_DX, beltPts[2][1] + BELT_DY];
const POUR_DX = R0(fpTop[0] - coinsEnd[0]), POUR_DY = R0(fpTop[1] - coinsEnd[1]);
// 抽走：一串金币从歪池子飞向攻击者
const sq = A.squat.top;
const drainPts = [0, 1, 2, 3].map((i) => [A.fpool.top[0] + 10 + i * 14, A.fpool.top[1] + 10 - i * 6]);
add(L.B_SQUATTER, S.hid("drain", drainPts.map((p) => coin(p)).join("")) +
  S.hid("drainLn", `<path d="M${pt(A.fpool.top)}Q${pt([(A.fpool.top[0] + sq[0]) / 2, Math.min(A.fpool.top[1], sq[1]) - 70])} ${pt([sq[0], sq[1] - 6])}" stroke="#e0453a" stroke-width="5" stroke-dasharray="12 8" fill="none"/>`), 50);
const DRAIN_DX = R0(sq[0] - drainPts[1][0]), DRAIN_DY = R0(sq[1] - drainPts[1][1]);
// 蜜罐角
put("vend", L.B_VEND, E1.miniVend(L.B_VEND, { id: "vend", kind: "token", scale: L.B_VEND.scale }));
W("hlock", L.B_LOCK, O.padlock(L.B_LOCK, { id: "hlock", state: "attacker" }), 0.5, { hid: "hlockG" });
put("hsign", L.B_SIGN, E3.signboard(L.B_SIGN, { id: "hsign", w: 260, h: 150, blank: true, n: "!" }), 0, { grow: true });
// 修复角
put("mag", L.B_MAG, O.magnifier(L.B_MAG, { id: "mag" }));
W("msig", L.B_MSIG, E5.thresholdMeter(L.B_MSIG, { id: "msig", max: 5, th: 3, thText: "3 / 5", level: 1 }), 0.5);
W("tlock", L.B_TLOCK, E1.timeLock(L.B_TLOCK, { id: "tlock", frac: 1 }), 0.5);
W("sim", L.B_SIM, O.checkpoint(L.B_SIM, { id: "sim", n: "✓" }), 0.5);
// L19：那把特权钥匙收进时间锁（在时间锁前方出现，再滑进去）
const KEYB = { u: L.B_TLOCK.u + 60, v: L.B_TLOCK.v + 230 };
W("bkey", KEYB, O.key(KEYB, { id: "bkey", state: "attacker" }), 0.5, { hid: "bkeyG", dy: 20 });
const KEY_DX = R0(A.tlock.center[0] - A.bkey.center[0]), KEY_DY = R0(A.tlock.center[1] - A.bkey.center[1]);
// L18：改道（绿虚线，从传送带末端绕开歪池子到新池子位）
const bEnd = A.belt.end ?? [coinsEnd[0] + 40, coinsEnd[1]];
add(L.B_POOL, S.hid("detour", `<path d="M${pt(bEnd)}C${pt([bEnd[0] + 90, bEnd[1] - 120])} ${pt([gp[0] - 120, gp[1] - 180])} ${pt([gp[0] - 30, gp[1] - 120])}" stroke="#1f9d55" stroke-width="6" stroke-dasharray="14 8" fill="none"/>` +
  `<path d="M${pt([gp[0] - 50, gp[1] - 132])}L${pt([gp[0] - 30, gp[1] - 120])}L${pt([gp[0] - 46, gp[1] - 102])}" stroke="#1f9d55" stroke-width="6" fill="none"/>`), 80);
// L20：一枚币进、一枚币出（穿过模拟关卡）
const simA = at(L.B_SIM, -150, 0, 30), simB = at(L.B_SIM, 150, 0, 30);
add(L.B_SIM, S.hid("simIn", coin(simA)) + S.hid("simOut", coin(simB, "#5cc0e0", "#1f7896")), 60);
const SIM_DX = R0(simB[0] - simA[0]), SIM_DY = R0(simB[1] - simA[1]);

// ---------------------------------------------------------------- 世界标签
lb("lb-seamA", up(ringA, 40), "接缝 ①", "lab-r lab-sm");
lb("lb-fund", up(A.cfund.top, 6), "曲线资金", "lab-ink lab-sm");
lb("lb-ramp", up(A.ramp.top, 6), "联合曲线", "lab-ink");
lb("pr-lo", up(A.ramp.sign, 26), "已售少 · 价格低", "lab-cs lab-sm");
lb("pr-hi", up(A.ramp.sign, 30), "已售多 · 价格高", "lab-cs lab-sm");
lb("lb-open", up(A.ramp.start, 70), "开盘", "lab-cs");
lb("lb-mev", up(at(L.A_SNIPERS[1]), 70), "MEV 机器人", "lab-r lab-sm");
lb("lb-blk", up(snpTo, 74), "同一区块 · 捆绑买入", "lab-r lab-sm", "l");
lb("lb-dump", up(buyC, 110), "低价筹码 · 砸盘", "lab-r lab-sm");
lb("lb-gradB", up(A.belt.top, 40), "毕业码头", "lab-cs");
lb("lb-belt", up(A.belt.top, 6), "迁移脚本", "lab-ink lab-sm");
lb("lb-ghost", [gp[0], gp[1] - 140], "新池子 · 本该在这里", "lab-gs lab-sm");
lb("lb-fpool", up(A.fpool.top, 8), "抢先建好 ?", "lab-r");
lb("lb-squat", up(A.squat.top, 8), "极小金额 · 极端初始价", "lab-r lab-sm", "l");
lb("lb-chk", [ck0[0], ck0[1] + 6], "检查", "lab-gs lab-sm", "t");
lb("lb-amt", up(A.fpool.top, 8), "约数十万到数百万美元 · 被抽走的流动性", "lab-r");
lb("lb-vend", up(A.vend.top, 6), "新币", "lab-ink");
lb("lb-sign", up(A.hsign.top, 6), "卖出税 99% · 只许白名单卖", "lab-r");
lb("lb-mint", [A.vend.center[0] - 70, A.vend.center[1] - 40], "增发", "lab-r lab-sm", "r");
lb("lb-black", [A.vend.center[0] - 70, A.vend.center[1] + 10], "拉黑", "lab-r lab-sm", "r");
lb("lb-renounce", [A.vend.center[0] - 70, A.vend.center[1] + 60], `<s style="text-decoration-color:#e0453a;text-decoration-thickness:3px">已放弃权限</s>`, "lab-gs lab-sm", "r");
lb("lb-buy", [A.vend.center[0] + 60, A.vend.center[1] - 30], "能买 ✓", "lab-g", "l");
lb("lb-nosell", [A.vend.center[0] + 60, A.vend.center[1] + 30], "不能卖 ✕", "lab-r", "l");
lb("lb-mag", up(A.mag.top, 6), "目标池已存在？", "lab-cs lab-sm");
lb("lb-msig", up(A.msig.top, 6), "多签", "lab-cs lab-sm");
lb("lb-tlock", up(A.tlock.top, 6), "时间锁", "lab-cs lab-sm");
lb("lb-sim", up(A.sim.top, 6), "模拟买入加卖出", "lab-cs lab-sm");
lb("lb-check", up(A.fpool.top, 8), "已存在 → 绕开 / 核对偏差", "lab-g");
lb("lb-ghostG", [gp[0], gp[1] - 140], "另建新池", "lab-g lab-sm");
lb("lb-bkey", up(A.bkey.top, 8), "迁移 · 提取手续费权限", "lab-r lab-sm");
lb("lb-keyok", [A.tlock.center[0], A.tlock.center[1] + 70], "交给多签 + 时间锁", "lab-g lab-sm", "t");
lb("lb-simok", [A.sim.center[0], A.sim.center[1] + 70], "能买也能卖 ✓", "lab-g lab-sm", "t");
lb("lb-honey", [A.sim.center[0] - 150, A.sim.center[1] + 70], "蜜罐 ✕ 拦下", "lab-r lab-sm", "t");
lb("lb-badge", up(A.badge.top, 14), "离职 · 未回收", "lab-r lab-sm");
lb("lb-badgeok", up(A.badge.top, 18), "工牌收回", "lab-g lab-sm");
lb("lb-root", up(ringA, 44), `特权没隔离 · 离职没回收 ${gtag("解读")}`, "lab-ink");

// ---------------------------------------------------------------- 屏幕层卡片
const html = evt("ev-mig", `毕业迁移被抢先建池 · 2024 年 · 多起 ${gtag("第三方分析")}`, { color: "#e0453a" });
const css = "";

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {};
const t = (x) => f(x);

S.build({
  cam0: "seamA", sub: "开盘，毕业，后门",
  grid: { u0: -3600, u1: 4200, v0: -2600, v1: 2600 }, box: [-3200, -1800, 8400, 3800],   // 按本段镜头覆盖的范围调
  shown: ["#lb-seamA", "#lb-fund"], css, html,
  terms: [
    { id: "t0", t: "MEV 机器人", d: "靠抢先排序交易获利的程序", at: w("MEV 机器人", 3) },
    { id: "t1", t: "流动性", d: "池子里可供交易的资金", at: w("流动性", 10) },
    { id: "t2", t: "蜜罐", d: "能买入却卖不出的陷阱代币", at: w("蜜罐", 16) },
    { id: "t3", t: "多签", d: "多人中够数签名才能执行", at: w("多签", 19) },
    { id: "t4", t: "时间锁", d: "操作要等一段时间才生效", at: w("时间锁", 19) },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // ===== L0 先给一句准确的说法。 → curveAll
      out("#lb-seamA, #lb-fund", ${t(LS[0] - 0.2)}); cam(${t(LS[0])}, "curveAll", 1.6); pop("#lb-ramp", ${t(LS[0] + 1.2)}); out("#titleA", ${t(LS[0] + 1.0)}, 0.5);
      // ===== L1 联合曲线，按代币已经发出的数量，用固定公式自动定价。
      pop("#pr-lo", ${t(LS[1] + 0.4)}); bump("#ramp", ${t(LS[1] + 0.6)}, 1.04, 1);
      X33.level(tl, "ramp", ${t(LS[1] + 2.0)}, 0.35, 1.6); out("#pr-lo", ${t(LS[1] + 3.2)}); pop("#pr-hi", ${t(LS[1] + 3.4)});
      // ===== L2 第一个风险，在开盘那一刻。
      out("#pr-hi", ${t(LS[2] - 0.2)}); X33.level(tl, "ramp", ${t(LS[2])}, 0.08, 0.8); pop("#lb-open", ${t(LS[2] + 0.6)});
      // ===== L3 同一个区块里，创建者或 MEV 机器人，用多个地址捆绑买入。
      pop("#lb-mev", ${t(LS[3] + 0.3)}); out("#lb-mev, #lb-open", ${t(LS[3] + 3.4)});
      tl.to("#snp", { x: ${SNP_DX}, y: ${SNP_DY}, duration: 0.9, ease: "power2.in" }, ${t(LS[3] + 3.6)});
      pop("#lb-blk", ${t(LS[3] + 4.6)}); X33.rampAtk(tl, "ramp", ${t(LS[3] + 4.6)});
      // ===== L4 他们拿到成本最低的筹码，等曲线把价格推高，再砸盘卖给散户。
      X33.level(tl, "ramp", ${t(LS[4] + 1.6)}, 0.78, 1.6); out("#lb-blk", ${t(LS[4] + 3.0)});
      fadeIn("#dump", ${t(LS[4] + 3.4)}, 0.4); pop("#lb-dump", ${t(LS[4] + 3.6)});
      [0, 1, 2, 3].forEach((i) => { fadeIn("#buyg" + i, ${t(LS[4] + 4.0)} + i * 0.15, 0.4); out("#buy" + i, ${t(LS[4] + 4.0)} + i * 0.15, 0.4); });
      // ===== L5 第二个风险，在毕业那一步。 → gradB
      out("#lb-ramp, #lb-dump, #dump", ${t(LS[5] - 0.2)}); cam(${t(LS[5])}, "gradB", 1.6); pop("#lb-gradB", ${t(LS[5] + 1.4)});
      // ===== L6 募满之后，平台脚本把资金和剩余代币，注入交易所的新池子。
      out("#lb-gradB", ${t(LS[6] - 0.1)}); pop("#lb-belt", ${t(LS[6] + 0.2)}); fadeIn("#coins", ${t(LS[6] + 0.6)}, 0.4);
      KIT.belt(tl, "belt", ${t(LS[6] + 1.0)}, 3.0, 300); tl.to("#coins", { x: ${BELT_DX}, y: ${BELT_DY}, duration: 3.0, ease: "none" }, ${t(LS[6] + 1.0)});
      fadeIn("#ghost", ${t(LS[6] + 3.4)}, 0.5); pop("#lb-ghost", ${t(LS[6] + 3.6)});
      // ===== L7 可如果这个池子，已经被人抢先建好了呢？
      grow("fpool", ${t(LS[7] + 0.4)}, 0.7); pop("#lb-fpool", ${t(LS[7] + 1.2)}); bump("#lb-fpool", ${t(LS[7] + 2.6)}, 1.15, 1);
      // ===== L8 攻击者用极小的金额建池，设一个极端的初始价格。
      grow("squat", ${t(LS[8] + 0.2)}, 0.6); pop("#lb-squat", ${t(LS[8] + 1.0)}); X8.poolNeedle(tl, "fpool", ${t(LS[8] + 2.4)}, 66, 0.6);
      // ===== L9 迁移脚本不检查，照着错误的价格，注入全部募集资金。
      out("#lb-squat", ${t(LS[9] - 0.2)}); fadeIn("#chk", ${t(LS[9] + 0.3)}, 0.3); pop("#lb-chk", ${t(LS[9] + 0.4)}); fadeIn("#chkX", ${t(LS[9] + 1.2)}, 0.2);
      tl.to("#coins", { x: ${BELT_DX + POUR_DX}, y: ${BELT_DY + POUR_DY}, opacity: 0, duration: 1.0, ease: "power2.in" }, ${t(LS[9] + 2.2)});
      X8.poolLevel(tl, "fpool", ${t(LS[9] + 3.0)}, 0.7, null, 0.8);
      // ===== L10 价格一歪，这些流动性瞬间就被套利抽走。（关键画面）
      X8.poolNeedle(tl, "fpool", ${t(LS[10] + 0.2)}, -40, 0.4); fadeIn("#drainLn", ${t(LS[10] + 0.8)}, 0.3); fadeIn("#drain", ${t(LS[10] + 1.0)}, 0.2);
      tl.to("#drain", { x: ${DRAIN_DX}, y: ${DRAIN_DY}, duration: 0.8, ease: "power2.in" }, ${t(LS[10] + 1.3)}); out("#drain", ${t(LS[10] + 2.1)}, 0.2);
      X8.poolLevel(tl, "fpool", ${t(LS[10] + 1.3)}, 0.1, null, 0.8); flash("#fpool", ${t(LS[10] + 2.3)}, 2, 0.4);
      // ===== L11 2024 年，多个仿盘平台出过这种事。
      out("#lb-fpool", ${t(LS[11] - 0.2)}); pop("#ev-mig", ${t(LS[11] + 0.3)});
      // ===== L12 被抽走的流动性，约数十万到数百万美元。
      pop("#lb-amt", ${t(LS[12] + 0.4)}); bump("#lb-amt", ${t(LS[12] + 2.6)}, 1.08, 1);
      // ===== L13 第三个风险，藏在代币合约里。 → honeyB
      out("#lb-amt, #ev-mig, #drainLn, #lb-belt, #lb-ghost, #lb-chk", ${t(LS[13] - 0.2)}); cam(${t(LS[13])}, "honeyB", 1.6); pop("#lb-vend", ${t(LS[13] + 1.4)});
      // ===== L14 创建者把卖出税率改到 99%，或者只许白名单地址卖出。
      grow("hsign", ${t(LS[14] + 0.4)}, 0.6); pop("#lb-sign", ${t(LS[14] + 1.1)}); bump("#hsign", ${t(LS[14] + 2.3)}, 1.05, 1); fadeIn("#hlockG", ${t(LS[14] + 3.4)}, 0.4); bump("#hlockG", ${t(LS[14] + 3.8)}, 1.1, 1);
      // ===== L15 转账函数里藏着增发和拉黑，或者假装已经放弃了权限。
      pop("#lb-mint", ${t(LS[15] + 1.4)}); pop("#lb-black", ${t(LS[15] + 2.0)}); pop("#lb-renounce", ${t(LS[15] + 3.8)});
      // ===== L16 这叫蜜罐，能买，不能卖。
      out("#lb-mint, #lb-black, #lb-renounce", ${t(LS[16] + 0.6)}); pop("#lb-buy", ${t(LS[16] + 1.0)}); pop("#lb-nosell", ${t(LS[16] + 1.6)});
      // ===== L17 修复的方向很具体。 → fixB
      out("#lb-vend, #lb-sign, #lb-buy, #lb-nosell", ${t(LS[17] - 0.2)}); cam(${t(LS[17])}, "fixB", 1.4);
      pop("#lb-mag", ${t(LS[17] + 1.2)}); pop("#lb-msig", ${t(LS[17] + 1.35)}); pop("#lb-tlock", ${t(LS[17] + 1.5)}); pop("#lb-sim", ${t(LS[17] + 1.65)});
      // ===== L18 迁移前先查目标池是否存在，存在就绕开，或者核对池价和目标价的偏差。 → gradFix
      out("#lb-msig, #lb-tlock, #lb-sim", ${t(LS[18] - 0.1)}); cam(${t(LS[18])}, "gradFix", 1.4); bump("#mag", ${t(LS[18] + 1.6)}, 1.08, 2); flash("#fpool", ${t(LS[18] + 2.2)}, 2, 0.4);
      pop("#lb-check", ${t(LS[18] + 2.6)}); out("#ghost", ${t(LS[18] + 3.6)}); fadeIn("#ghostG", ${t(LS[18] + 3.6)}, 0.4); pop("#lb-ghostG", ${t(LS[18] + 3.8)});
      fadeIn("#detour", ${t(LS[18] + 4.0)}, 0.6);
      // ===== L19 迁移和提取手续费的权限，交给多签加时间锁。 → fixB
      out("#lb-check, #lb-ghostG, #detour", ${t(LS[19] - 0.2)}); cam(${t(LS[19])}, "fixB", 1.2);
      pop("#lb-msig", ${t(LS[19] + 1.3)}); pop("#lb-tlock", ${t(LS[19] + 1.45)}); fadeIn("#bkeyG", ${t(LS[19] + 0.8)}, 0.3); pop("#lb-bkey", ${t(LS[19] + 0.9)});
      X5.fill(tl, "msig", ${t(LS[19] + 2.2)}, 3, 1.0); X1.countdown(tl, "tlock", ${t(LS[19] + 2.6)}, 1.6, 0.55);
      out("#lb-bkey", ${t(LS[19] + 3.0)}); tl.to("#bkeyG", { x: ${KEY_DX}, y: ${KEY_DY}, opacity: 0, duration: 0.8, ease: "power2.in" }, ${t(LS[19] + 3.1)}); pop("#lb-keyok", ${t(LS[19] + 3.9)});
      // ===== L20 钱包和交易所展示新币前，先模拟一次买入加卖出。
      out("#lb-keyok", ${t(LS[20] - 0.2)}); pop("#lb-sim", ${t(LS[20] + 0.3)}); fadeIn("#simIn", ${t(LS[20] + 1.6)}, 0.2);
      tl.to("#simIn", { x: ${SIM_DX}, y: ${SIM_DY}, duration: 0.9, ease: "power1.inOut" }, ${t(LS[20] + 1.8)}); out("#simIn", ${t(LS[20] + 2.7)}, 0.2);
      fadeIn("#simOut", ${t(LS[20] + 2.8)}, 0.2); tl.to("#simOut", { x: ${-SIM_DX}, y: ${-SIM_DY}, duration: 0.9, ease: "power1.inOut" }, ${t(LS[20] + 3.0)}); out("#simOut", ${t(LS[20] + 3.9)}, 0.2);
      pop("#lb-simok", ${t(LS[20] + 3.9)}); pop("#lb-honey", ${t(LS[20] + 4.3)});
      // ===== L21 开头那笔损失，就出在特权没有隔离，离职没有回收。 → abWide → fixB（末尾静止）
      out("#lb-simok, #lb-honey, #lb-mag, #lb-msig, #lb-tlock, #lb-sim", ${t(LS[21] - 0.2)}); cam(${t(LS[21])}, "abWide", 1.0);
      pop("#lb-badge", ${t(LS[21] + 0.9)}); tl.to("#badgeMv", { y: -30, opacity: 0, duration: 0.5, ease: "power2.in" }, ${t(LS[21] + 1.9)});
      out("#lb-badge", ${t(LS[21] + 1.9)}); pop("#lb-badgeok", ${t(LS[21] + 2.3)});
      out("#seamA-red", ${t(LS[21] + 2.3)}, 0.3); fadeIn("#seamA-grn", ${t(LS[21] + 2.3)}, 0.3); pop("#lb-root", ${t(LS[21] + 2.5)});
      cam(${t(LS[21] + 3.9)}, "fixB", 1.2);
`,
});
