// ep19/seg5「⑤ 公告牌被换」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.protectD（BRIEF）。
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
import * as E7 from "../../../ep07/kit-ext/objects-ext.mjs";
import * as E8 from "../../../ep08/kit-ext/objects-ext.mjs";
import * as E16 from "../../../ep16/kit-ext/objects-ext.mjs";
import * as E20 from "../../../ep22/kit-ext/objects-ext.mjs";
import { G } from "../../../kit/iso.mjs";
import * as L from "../../shared/layout.mjs";
// ends static on CAMS.quorumE

const S = segInit(import.meta.url, { cams: L.CAMS, ext: [X, E1, E2, E7, E8, E16, E20] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// ---------------------------------------------------------------- 世界物件（put(key, 位置, 物件(位置, { id: key }))）
const CY = "#2aa3c9", RD = "#e0453a";
const e = (X, Y, x = {}) => { const q = G(15450 + X, Y); return { u: Math.round(q.u), v: Math.round(q.v), ...x }; };
/** 不支持 opts.scale 的物件：绕地面点包一层并换算 anchors（SEGBASE 常见坑 1）；opts.hid = 外包隐藏组 id */
function wput(key, o, r, dy = 0, opts = {}) {
  const k = o.scale ?? 1, [gx, gy] = at(o);
  const sc = (p) => [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k];
  put(key, o, r, dy, { ...opts, wrap: (svg) => { const g = `<g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g>`; return opts.hid ? S.hid(opts.hid, g) : g; } });
  for (const n in A[key]) { const v = A[key][n]; if (Array.isArray(v) && v.length === 2 && typeof v[0] === "number") A[key][n] = sc(v); }
}
const BACK = { u: 0, v: -1e6 }, FRONT = { u: 0, v: 1e6 };
const P = (p) => p.map(Math.round).join(",");
/** 世界层虚线（隐藏），多段 polyline */
const pl = (id, runs, color = CY) => add(FRONT, S.hid(id, runs.map((pts) =>
  `<polyline points="${pts.map(P).join(" ")}" fill="none" stroke="${color}" stroke-width="4" stroke-dasharray="12 9" stroke-linecap="round"/>`).join("")));

// 交易路线 + 区牌 D / E（原生 SVG，地面背景）
add(BACK, `<polyline points="${L.ROUTE.map((q) => P(at(q))).join(" ")}" fill="none" stroke="${CY}" stroke-width="4" stroke-dasharray="14 10" opacity="0.7"/>`);
for (const [z, name] of [["D", "D · 叫号大厅"], ["E", "E · 公告牌与网关"]]) {
  const [x, y] = at(L.ZONE_TAGS[z]);
  add(BACK, `<rect x="${x - 110}" y="${y - 24}" width="220" height="54" rx="10" fill="#fffdf8" stroke="${CY}" stroke-width="3"/><text x="${x}" y="${y + 11}" text-anchor="middle" font-family="Noto Sans SC, sans-serif" font-size="24" font-weight="900" fill="#1c1c1c">${name}</text>`, 1);
}

// D 防护角（上段段尾，开场 2 秒的画面）
put("pipeD", L.PIPE_D.o, E1.pipe(L.PIPE_D.o, { id: "pipeD", pts: L.PIPE_D.pts }));
put("botD", L.BOT_D2, E8.liqBot(L.BOT_D2, { id: "botD", scale: 0.8 }));
wput("shieldD", L.SHIELD_D, O.shield(L.SHIELD_D, { id: "shieldD" }));

// E 前端角
put("dnsE", L.DNS_E, E20.dnsSignpost(L.DNS_E, { id: "dnsE", scale: 0.7, domain: "dapp.eth", label: "ENS" }));
put("docE", L.DOC_E, O.doc(L.DOC_E, { id: "docE", w: 120, h: 156, title: "contenthash", lines: ["ipfs://…"] }));
wput("tlE", L.TLOCK_E, E1.timeLock(L.TLOCK_E, { id: "tlE" }));
L.SEALS_E.forEach((o, i) => wput("sealE" + i, o, O.seal(o, { id: "sealE" + i, markText: "多签" })));
wput("hgE", L.HOUR_E, O.hourglass(L.HOUR_E, { id: "hgE" }));
const PHISH = e(-1650, 180, { scale: 0.35 });
wput("phish", PHISH, O.rack(PHISH, { id: "phish", state: "attacker", leds: ["red", "red", "red"] }), 0, { hid: "phishG" });
const ring = (o, rx, ry) => { const [x, y] = at(o); return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="#8a8478" stroke-width="3" stroke-dasharray="8 6"/>`; };
add(L.TLOCK_E, S.hid("phTl", ring(L.TLOCK_E, 46, 24)), -5);
add(L.SEALS_E[0], S.hid("phSeal", L.SEALS_E.map((o) => ring(o, 62, 30)).join("")), -5);
pl("ln4", [[A.dnsE.arm, A.phish.top]], RD);

// E 网关角
const PAGE2 = `<rect x="0" y="42" width="380" height="258" fill="#fde6e3"/>
  <text x="190" y="130" text-anchor="middle" font-family="Noto Sans SC, sans-serif" font-size="40" font-weight="900" fill="${RD}">恶意脚本</text>
  <rect x="96" y="196" width="190" height="60" rx="12" fill="${RD}"/>
  <text x="191" y="236" text-anchor="middle" font-family="Noto Sans SC, sans-serif" font-size="28" font-weight="900" fill="#ffffff">连接钱包</text>`;
const USER = e(-560, 120, { scale: 0.5 }), USERS2 = [e(-700, 40, { scale: 0.4 }), e(-430, 200, { scale: 0.4 })];
put("userE", USER, O.person(USER, { id: "userE", scale: 0.5 }));
USERS2.forEach((o, i) => put("userE" + (i + 1), o, O.person(o, { id: "userE" + (i + 1), scale: 0.4 }), 0, { grow: true }));
wput("brwE", L.BROWSER_E, O.browserWin(L.BROWSER_E, { id: "brwE", title: "dapp.eth", page2: PAGE2 }));
wput("gate", L.GATE_E, E1.firewall(L.GATE_E, { id: "gate", len: 140, open: true }));
wput("rackE", L.RACK_E, O.rack(L.RACK_E, { id: "rackE", tag: "IPFS" }));
put("dns2", L.DNS_E2, E20.dnsSignpost(L.DNS_E2, { id: "dns2", scale: 0.5, domain: "dapp.xyz", label: "DNS" }));
const LET0 = S.rel(L.RACK_E, -40, 120);
put("envE", LET0, E1.letter(LET0, { id: "envE" }), 0, { wrap: (svg) => S.hid("envG", svg) });
pl("ln6", [[A.userE.center, A.brwE.center, A.gate.center, A.rackE.center]]);
pl("ln10", USERS2.map((o, i) => [A["userE" + (i + 1)].center, A.dns2.center, A.brwE.center]), RD);

// E 索引角
put("board", L.BOARD_E, X.noticeBoard(L.BOARD_E, { id: "board", title: "索引器读数", rows: [["余额", "1,000"], ["健康因子", "1.80"], ["放行提现", "否"]] }));
wput("rpcE", L.RPC_E, O.rpc(L.RPC_E, { id: "rpcE" }));
put("fork", L.FORK_E, E16.forkSwitch(L.FORK_E, { id: "fork", scale: 0.55 }));
put("botE", L.BOT_E, E8.liqBot(L.BOT_E, { id: "botE", scale: 0.6 }));
wput("deskE", L.DESK_E, O.desk(L.DESK_E, { id: "deskE" }));
put("beacon", L.BEACON_E, O.beacon(L.BEACON_E, { id: "beacon" }));
pl("ln13", [[A.rpcE.center, A.board.screen], [A.rpcE.center, A.botE.center], [A.rpcE.center, A.deskE.center]]);

// E 防御角
wput("sig", L.SIG_E, E2.sigPaper(L.SIG_E, { id: "sig", title: "签名发布包", tag: "CID" }));
L.RACKS_E.forEach((o, i) => wput("rk" + i, o, O.rack(o, { id: "rk" + i, tag: i ? "节点 B" : "节点 A" })));
wput("rpc2", L.RPC_E2, O.rpc(L.RPC_E2, { id: "rpc2" }));
put("scl", L.SCALE_E, E7.scale(L.SCALE_E, { id: "scl", scale: 0.6 }));
pl("ln22", [[A.rk0.center, A.scl.center], [A.rk1.center, A.scl.center], [A.rpc2.center, A.scl.center]]);

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
lb("lbZone", up(A.tlE.top, 40), "E · 公告牌与网关", "lab-ink");
lb("lbDns", up(A.dnsE.top, 6), "ENS 域名", "lab-cs lab-sm");
lb("lbAnti", A.dnsE.tip, "抗审查？", "lab-cs", "l");
lb("lbDocR", up(A.docE.top, 6), "记录能被改", "lab-rs");
lb("lbNoTl", up(A.tlE.top, 6), "无时间锁", "lab-rs");
lb("lbNoSeal", up(A.sealE1.top, 6), "无多签", "lab-rs");
lb("lbHg", up(A.hgE.top, 6), "到期 → 被抢注", "lab-rs");
lb("lbPhish", up(A.phish.top, 6), "钓鱼前端", "lab-r");
lb("lbUser", up(A.userE.top, 6), "用户", "lab-cs lab-sm");
lb("lbBrw", up(A.brwE.top, 6), "用户浏览器", "lab-cs");
lb("lbBad", up(A.brwE.top, 9), "拿到恶意脚本 ✕", "lab-r");
lb("lbGate", up(A.gate.top, 64), "公共网关", "lab-cs");
const GT = up(A.gate.top, 10);
["DNS", "CDN", "证书"].forEach((s, i) => {
  const p = [GT[0] + (i - 1) * 95, GT[1]];
  lb("lbG" + i, p, s, "lab-cs lab-sm"); lb("lbG" + i + "r", [p[0] + 2, p[1] - 2], s, "lab-rs lab-sm");
});
lb("lbRack", up(A.rackE.top, 6), "IPFS 节点", "lab-cs");
lb("lbCid", up(A.rackE.top, 9), "哈希不可变 ✓", "lab-g");
lb("lbDns2", up(A.dns2.top, 6), "主站 DNS 被改", "lab-rs");
lb("lbRpc", up(A.rpcE.top, 6), "第三方索引器", "lab-cs");
lb("lbNoRb", up(A.rpcE.top, 9), "没有回滚", "lab-rs");
lb("lbMap", up(A.rpcE.top, 60), "映射漏洞", "lab-rs lab-sm");
lb("lbCtl", up(A.rpcE.top, 105), "被控制", "lab-rs lab-sm");
lb("lbSub", up(A.rpcE.ground, -12), "Subgraph", "lab-cs lab-sm", "t");
lb("lbBot", up(A.botE.top, 6), "交易机器人", "lab-cs lab-sm");
lb("lbDesk", up(A.deskE.top, 6), "交易所风控", "lab-cs lab-sm");
lb("lbFork", up(A.fork.top, 6), "链重组", "lab-rs lab-sm");
lb("lbBeaconR", up(A.beacon.top, 6), "没有告警", "lab-rs lab-sm");
lb("lbRows", up(A.board.top, 8), "余额 · 健康因子 · 放行提现", "lab-cs");
lb("lbFake", up(A.board.top, 11), "伪造授权 · 错误价格 · 漏报异动", "lab-rs");
lb("lbSig", up(A.sig.top, 6), "签名发布包", "lab-cs");
lb("lbSigOk", up(A.sig.top, 9), "离线核对哈希 ✓", "lab-gs");
lb("lbRk", up(A.rk0.top, 6), "两套独立节点", "lab-cs lab-sm");
lb("lbRpc2", up(A.rpc2.top, 6), "自建索引", "lab-cs lab-sm");
lb("lbScl", up(A.scl.top, 6), "交叉比对", "lab-cs lab-sm");

// ---------------------------------------------------------------- 屏幕层卡片
const CB = { x: 60, y: 520, w: 510 };
const html = [
  evt("ev1", `前端网关与域名 · <b>2022–2025</b> 多起`),
  evt("ev2", `来源 · 项目方安全公告`, { top: 214 }),
  ck("ckS", "存储 · 去中心化", { x: 1420, y: 300, w: 420, kind: "g" }),
  ck("ckE", "入口 · 单点", { x: 1420, y: 390, w: 420, kind: "r" }),
  ck("ckSign", "用户误签 · 授权无限", { x: 60, y: 770, w: 470, kind: "r" }),
  ck("d1", "ENS 多签 + 时间锁", { x: 1390, y: 300, w: 460, kind: "c", icon: "1" }),
  ck("d2", "签名发布包", { x: 1390, y: 390, w: 460, kind: "c", icon: "2" }),
  ck("d3", "多源交叉比对", { x: 1390, y: 480, w: 460, kind: "c", icon: "3" }),
  kw("kw90", `到期前 <b>90 天</b> 续费 + 告警`, { x: 60, y: 300, size: 32 }),
  codeCard("cdB", { ...CB, head: "读数交叉比对", tag: "示意", mono: true, rows: [
    "a = subgraph.balanceOf(u)", "b = node.eth_call(…)", { html: "if (a != b) pause()", chip: "暂停放行", chipCls: "x" }] }),
].join("\n");
S.curve("cvB1", [CB.x + CB.w + 4, codeRowY(CB.y, 1)], S.scr("quorumE", A.rk0.center), { color: CY });
S.curve("cvB2", [CB.x + CB.w + 4, codeRowY(CB.y, 2)], S.scr("quorumE", A.scl.diff ?? A.scl.top), { color: RD });
const css = "";

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {
  ens1: w("ENS", 1), anti: w("抗审查", 1), hash4: w("内容哈希", 4), phish: w("钓鱼前端", 4),
  dns7: w("DNS", 7), cdn: w("CDN", 7), cert: w("证书", 7), bad8: w("恶意脚本", 8),
  dns10: w("主站", 10), user10: w("访问常规入口", 10), st11: w("存储", 11), entry11: w("访问入口", 11),
  bot13: w("交易机器人", 13), risk13: w("交易所风控", 13), idx13: w("第三方索引器", 13), sub13: w("Subgraph", 13),
  reorg: w("链重组", 15), map: w("映射脚本", 15), ctl: w("被人控制", 15),
  auth: w("授权状态", 16), price: w("错误的价格", 16), miss: w("漏报", 16),
  sign17: w("误签", 17), alarm17: w("漏了警报", 17), ms19: w("多签", 19), renew: w("续费", 19),
  pkg20: w("签名发布包", 20), noSingle: w("不单点信任", 21), two: w("两套", 22), cross: w("交叉比对", 22),
};
TM.mis = TM.two + 2.0;   // 不一致演示提前到"自建索引"处，赶在末尾静止前做完
const t = (x) => f(x);
// 网格 / 画布：盖住 protectD → quorumE
const BOX = [12300, -900, 6300, 1700];
const CORN = [[BOX[0], BOX[1]], [BOX[0] + BOX[2], BOX[1]], [BOX[0], BOX[1] + BOX[3]], [BOX[0] + BOX[2], BOX[1] + BOX[3]]].map(([x, y]) => G(x, y));
const GRID = { u0: Math.floor(Math.min(...CORN.map((q) => q.u))), u1: Math.ceil(Math.max(...CORN.map((q) => q.u))),
  v0: Math.floor(Math.min(...CORN.map((q) => q.v))), v1: Math.ceil(Math.max(...CORN.map((q) => q.v))) };

S.build({
  cam0: "protectD", sub: "存储去中心化，入口未必",
  grid: GRID, box: BOX,
  shown: [], css, html,
  terms: [
    { id: "t0", t: "ENS", d: "把好记的名字映射到地址或内容的命名系统", at: w("ENS", 1) },
    { id: "t1", t: "IPFS", d: "按内容哈希寻址的分布式存储", at: w("IPFS", 1) },
    { id: "t2", t: "内容哈希", d: "ENS 里指向前端文件的记录", at: w("内容哈希", 4) },
    { id: "t3", t: "网关", d: "让普通浏览器访问 IPFS 的中转服务", at: w("网关", 6) },
    { id: "t4", t: "Subgraph", d: "The Graph 上按规则整理链上数据的索引", at: w("Subgraph", 13) },
    { id: "t5", t: "链重组", d: "已出的区块被替换，记录随之改变", at: w("链重组", 15) },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // ===== L0 最后一条边界：D 防护角 → ensE，区牌
      cam(0.6, "ensE", 1.8); pop("#lbZone", ${t(LS[0] + 0.8)});
      // ===== L1 ENS 指向 IPFS，抗审查？
      out("#lbZone", ${t(LS[1])}); pop("#lbDns", ${t(TM.ens1)}); pop("#lbAnti", ${t(TM.anti)});
      // ===== L2 记录能被改
      pop("#lbDocR", ${t(LS[2] + 0.4)}); flash("#lbDocR", ${t(LS[2] + 0.8)}, 3);
      // ===== L3 时间锁 / 多签缺席，沙漏走完
      tl.to("#tlE, #sealE0, #sealE1, #sealE2", { opacity: 0.18, duration: 0.5 }, ${t(LS[3] + 0.2)});
      fadeIn("#phTl, #phSeal", ${t(LS[3] + 0.4)}); pop("#lbNoTl", ${t(LS[3] + 0.6)}); pop("#lbNoSeal", ${t(LS[3] + 0.9)});
      KIT.sand(tl, "hgE", ${t(LS[3] + 1.6)}, 2.0); pop("#lbHg", ${t(LS[3] + 2.8)});
      // ===== L4 路牌转向钓鱼前端
      fadeIn("#phishG", ${t(LS[4] + 0.1)}); X20.turn(tl, "dnsE", ${t(TM.hash4)}, 150, 0.8); X20.red(tl, "dnsE", ${t(TM.hash4 + 0.4)});
      fadeIn("#ln4", ${t(TM.phish)}); pop("#lbPhish", ${t(TM.phish + 0.2)});
      // ===== L5 镜头到网关
      out("#lbDns, #lbAnti, #lbDocR, #lbNoTl, #lbNoSeal, #lbHg, #lbPhish, #ln4", ${t(LS[5] - 0.2)}); cam(${t(LS[5])}, "gatewayE", 1.2);
      // ===== L6 用户 → 浏览器 → 公共网关 → IPFS 节点
      pop("#lbUser", ${t(LS[6] + 0.2)}); pop("#lbBrw", ${t(LS[6] + 0.5)}); fadeIn("#ln6", ${t(LS[6] + 0.8)}, 0.8);
      pop("#lbGate", ${t(LS[6] + 1.6)}); pop("#lbRack", ${t(LS[6] + 2.2)});
      // ===== L7 DNS / CDN / 证书 依次变红
      [0, 1, 2].forEach((i) => pop("#lbG" + i, ${t(LS[7] + 0.1)} + i * 0.15, 0.2));
      out("#lbG0", ${t(TM.dns7 - 0.2)}, 0.15); pop("#lbG0r", ${t(TM.dns7)});
      out("#lbG1", ${t(TM.cdn - 0.2)}, 0.15); pop("#lbG1r", ${t(TM.cdn)});
      out("#lbG2", ${t(TM.cert - 0.2)}, 0.15); pop("#lbG2r", ${t(TM.cert)}); KIT.led(tl, "${A.gate.ledId}", ${t(TM.cert)}, "red");
      // ===== L8 关键画面：CID 不变，信封穿过被劫持的网关，浏览器拿到恶意脚本
      out("#lbRack", ${t(LS[8])}); pop("#lbCid", ${t(LS[8] + 0.1)});
      fadeIn("#envG", ${t(LS[8] + 0.3)}); X1.walk(tl, "envE", ${t(LS[8] + 0.5)}, 1.6, [[${P(A.gate.gate)}], [${P(at(L.LETTER.E))}]]);
      KIT.swap(tl, "#brwE-page", "#brwE-page2", ${t(TM.bad8)}, 0.3); out("#lbBrw", ${t(TM.bad8)}); pop("#lbBad", ${t(TM.bad8 + 0.1)});
      // ===== L9 事件卡 + 来源卡
      pop("#ev1", ${t(LS[9] + 0.2)}); pop("#ev2", ${t(LS[9] + 0.9)});
      // ===== L10 主站 DNS 被改，更多用户连向恶意前端
      X20.hijack(tl, "dns2", ${t(TM.dns10)}, 0.9); pop("#lbDns2", ${t(TM.dns10 + 0.4)});
      grow("userE1", ${t(TM.user10 - 0.4)}); grow("userE2", ${t(TM.user10 - 0.2)}); fadeIn("#ln10", ${t(TM.user10 + 0.3)}, 0.6);
      // ===== L11 存储 ✓ / 入口 ✕
      out("#ev1, #ev2, #lbCid", ${t(LS[11] - 0.2)}); pop("#ckS", ${t(TM.st11)}); pop("#ckE", ${t(TM.entry11)});
      // ===== L12 镜头到索引角
      out("#lbUser, #lbGate, #lbG0r, #lbG1r, #lbG2r, #lbBad, #lbDns2, #ckS, #ckE, #ln6, #ln10", ${t(LS[12] - 0.2)}); cam(${t(LS[12])}, "indexE", 1.2);
      // ===== L13 前端 / 机器人 / 风控 都查第三方索引器
      bump("#board", ${t(LS[13] + 0.3)}, 1.04); pop("#lbBot", ${t(TM.bot13)}); pop("#lbDesk", ${t(TM.risk13)});
      pop("#lbRpc", ${t(TM.idx13)}); fadeIn("#ln13", ${t(TM.idx13 + 0.3)}, 0.8); pop("#lbSub", ${t(TM.sub13)});
      // ===== L14 展示余额 / 健康因子 / 放行提现
      pop("#lbRows", ${t(LS[14] + 0.3)});
      // ===== L15 链重组 / 映射漏洞 / 被控制
      X16.flip(tl, "fork", ${t(TM.reorg)}, true, 0.9); pop("#lbFork", ${t(TM.reorg + 0.3)});
      out("#lbRpc", ${t(TM.reorg + 0.9)}); pop("#lbNoRb", ${t(TM.reorg + 1.0)}); pop("#lbMap", ${t(TM.map)}); pop("#lbCtl", ${t(TM.ctl)});
      // ===== L16 三行依次变红
      out("#lbRows", ${t(LS[16])}); pop("#lbFake", ${t(LS[16] + 0.1)});
      X31.boardRow(tl, "board", ${t(TM.auth - 0.3)}, 0, "授权", "0", "无限"); X31.boardBad(tl, "board", ${t(TM.auth)}, 0, true);
      X31.boardRow(tl, "board", ${t(TM.price - 0.3)}, 1, "价格", "1.00", "0.62"); X31.boardBad(tl, "board", ${t(TM.price)}, 1, true);
      X31.boardRow(tl, "board", ${t(TM.miss - 0.3)}, 2, "大额异动", "有", "无"); X31.boardBad(tl, "board", ${t(TM.miss)}, 2, true);
      // ===== L17 用户误签，风控没告警
      pop("#ckSign", ${t(TM.sign17)}); pop("#lbBeaconR", ${t(TM.alarm17)});
      // ===== L18 防御三步：镜头到 quorumE
      out("#lbBot, #lbDesk, #lbSub, #ln13, #lbFork, #lbNoRb, #lbMap, #lbCtl, #lbFake, #ckSign, #lbBeaconR", ${t(LS[18] - 0.2)}); cam(${t(LS[18])}, "quorumE", 1.2);
      pop("#d1", ${t(LS[18] + 0.5)}); pop("#d2", ${t(LS[18] + 0.7)}); pop("#d3", ${t(LS[18] + 0.9)});
      pop("#lbSig", ${t(LS[18] + 1.2)}); pop("#lbRk", ${t(LS[18] + 1.3)}); pop("#lbRpc2", ${t(LS[18] + 1.4)}); pop("#lbScl", ${t(LS[18] + 1.5)});
      // ===== L19 ① 多签 + 时间锁 + 90 天续费告警
      bump("#d1", ${t(TM.ms19)}, 1.06); pop("#kw90", ${t(TM.renew - 0.6)});
      // ===== L20 ② 签名发布包，离线核对哈希
      out("#kw90", ${t(LS[20] - 0.2)}); bump("#d2", ${t(LS[20] + 0.2)}, 1.06); out("#lbSig", ${t(TM.pkg20)}); pop("#lbSigOk", ${t(TM.pkg20 + 0.1)}); bump("#sig", ${t(TM.pkg20 + 0.4)}, 1.05);
      // ===== L21 ③ 不单点信任：代码卡 B
      bump("#d3", ${t(LS[21] + 0.2)}, 1.06); pop("#cdB", ${t(TM.noSingle)});
      // ===== L22 两套节点 + 自建索引 → 台秤；先一致（绿），再不一致（红）→ 暂停放行
      draw("cvB1", ${t(TM.two)}, 0.6); fadeIn("#ln22", ${t(TM.two + 0.2)}, 0.6);
      X7.read(tl, "scl", ${t(TM.two + 0.6)}, "before", 1000, 0.4); X7.read(tl, "scl", ${t(TM.two + 0.6)}, "after", 1000, 0.4); X7.diff(tl, "scl", ${t(TM.two + 1.1)}, true, "差 0");
      X7.read(tl, "scl", ${t(TM.mis)}, "after", 980, 0.4); X7.diff(tl, "scl", ${t(TM.mis + 0.4)}, false, "差 20");
      draw("cvB2", ${t(TM.mis + 0.4)}, 0.4); hot("#cdB-r2", ${t(TM.mis + 0.6)}); pop("#cdB-c2", ${t(TM.mis + 0.7)});
`,
});
