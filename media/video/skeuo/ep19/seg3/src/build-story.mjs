// ep19/seg3「③ 数据可用性」— 画面生成脚本（kit/segbase.mjs）。运行：node src/build-story.mjs
// 读 kit/SEGBASE.md。起始镜头 CAMS.routeB（BRIEF）。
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
// ends static on CAMS.assessC
import { segInit, codeCard, codeRowY, ck, kw, evt, gtag, at, Wp, f, ZONE } from "../../../kit/segbase.mjs";
import { G } from "../../../kit/iso.mjs";
import * as O from "../../../kit/objects.mjs";
import * as X from "../../kit-ext/objects-ext.mjs";
import * as E1 from "../../../ep01/kit-ext/objects-ext.mjs";
import * as E2 from "../../../ep02/kit-ext/objects-ext.mjs";
import * as E3 from "../../../ep03/kit-ext/objects-ext.mjs";
import * as E5 from "../../../ep05/kit-ext/objects-ext.mjs";
import * as E6 from "../../../ep06/kit-ext/objects-ext.mjs";
import * as L from "../../shared/layout.mjs";

const S = segInit(import.meta.url, { cams: L.CAMS, ext: [E1, E3, E6, X] });
const { A, put, add, lb, pin, up, LS, LE, w, we } = S;

// ---------------------------------------------------------------- 助手
// 不支持 opts.scale 的物件：绕地面点包一层缩放，并换算 anchors（点和点数组）
const scaleAnch = (an, gx, gy, k) => {
  const sp = (p) => [gx + (p[0] - gx) * k, gy + (p[1] - gy) * k];
  const isP = (v) => Array.isArray(v) && v.length === 2 && typeof v[0] === "number";
  const o = {};
  for (const [n, v] of Object.entries(an || {})) o[n] = isP(v) ? sp(v) : (Array.isArray(v) && v.length && v.every(isP)) ? v.map(sp) : v;
  return o;
};
/** put 的包装：k = o.scale（缩放包一层）；hide = 隐藏组 id（开场透明，用 fadeIn 出现） */
const putW = (key, o, r, { k = o.scale ?? 1, hide, dy = 0 } = {}) => {
  const [gx, gy] = at(o);
  const sc = (svg) => k === 1 ? svg : `<g transform="translate(${gx},${gy}) scale(${k}) translate(${-gx},${-gy})">${svg}</g>`;
  put(key, o, r, dy, { wrap: (svg) => hide ? S.hid(hide, sc(svg)) : sc(svg) });
  if (k !== 1) A[key] = scaleAnch(A[key], gx, gy, k);
  return r;
};
const P = (q) => Wp(q.u, q.v).map((n) => n.toFixed(1)).join(",");
const gq = (o, du, dv) => [[-du, -dv], [du, -dv], [du, dv], [-du, dv]].map(([a, b]) => P({ u: o.u + a, v: o.v + b })).join(" ");
const zoneTag = (o, text) => { const [x, y] = at(o);
  return `<polygon points="${gq(o, 120, 44)}" fill="#fffdf8" stroke="#2aa3c9" stroke-width="3"/><text x="${x}" y="${y + 11}" text-anchor="middle" font-size="32" font-weight="900" fill="#1d93ba" font-family="Noto Sans SC, sans-serif">${text}</text>`; };
const cz = (X0, Y0) => G(6400 + X0, Y0);                       // C 区局部画布点 → 地面点（同 layout 的 c()）
const dUV = (from, to) => [Math.round(to.u - from.u), Math.round(to.v - from.v)];
const pt = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

// ---------------------------------------------------------------- 世界物件
// 交易路线 + 区牌（B、C）
add(L.ROUTE[0], `<polyline points="${L.ROUTE.map(P).join(" ")}" fill="none" stroke="#2aa3c9" stroke-width="5" stroke-dasharray="18 14" opacity="0.7"/>`, -2000);
add(L.ZONE_TAGS.B, zoneTag(L.ZONE_TAGS.B, "信任路线"), -40);
add(L.ZONE_TAGS.C, S.hid("tagC", zoneTag(L.ZONE_TAGS.C, "数据档案馆")), -40);

// ---- B（开场 = seg2 末帧 routeB）：五域环路 + 攻击者 + 主链
putW("bBrw", L.BROWSER_B, O.browserWin(L.BROWSER_B, { id: "bBrw", title: "前端 · ENS + IPFS" }));
putW("bMp", L.MEMPOOL_B, E1.mempool(L.MEMPOOL_B, { id: "bMp", n: 4 }));
putW("bBld", L.BUILDER_B, E1.sorter(L.BUILDER_B, { id: "bBld", letters: 2 }));
putW("bDa", L.DA_B, E3.slotCabinet(L.DA_B, { id: "bDa", title: "DA" }));
putW("bRpc", L.RPC_B, O.rpc(L.RPC_B, { id: "bRpc" }));
L.ATKS_B.forEach((q, i) => put("bAtk" + i, q, O.person(q, { id: "bAtk" + i, role: "attacker", scale: q.scale })));
putW("bChain", L.CHAIN_B, O.chain(L.CHAIN_B, { id: "bChain", n: 3, title: "主链共识" }));
{ const ring = [L.BROWSER_B, L.MEMPOOL_B, L.BUILDER_B, L.DA_B, L.RPC_B, L.BROWSER_B];
  add(L.RING_B, `<polyline points="${ring.map(P).join(" ")}" fill="none" stroke="#2aa3c9" stroke-width="4" stroke-dasharray="14 10"/>`, -400); }

// ---- 主角信封（从 B 走到 C）
put("hero", L.LETTER.B, E1.letter(L.LETTER.B, { id: "hero" }));

// ---- C 扣留角
putW("srt", L.SORTER_C, E1.sorter(L.SORTER_C, { id: "srt", letters: 0, blockLabel: "状态根" }));
L.ENVS_C.forEach((q, i) => {
  put("env" + i, q, O.envelope(q, { id: "env" + i, scale: q.scale }));
  putW("envR" + i, q, O.envelope(q, { id: "envR" + i, scale: q.scale, state: "attacker" }), { hide: "h-envR" + i, dy: 0.5 });
});
{ const [x0, y0, x1, y1] = L.rect(L.CAGE_C, "cage"); const lk = [(x0 + x1) / 2, y0];
  add(L.CAGE_C, S.hid("cage", `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="14" fill="rgba(224,69,58,0.06)" stroke="#e0453a" stroke-width="5" stroke-dasharray="16 10"/>
    <rect x="${lk[0] - 18}" y="${lk[1] - 8}" width="36" height="28" rx="5" fill="#e0453a"/><path d="M${lk[0] - 11} ${lk[1] - 8}v-10a11 11 0 0 1 22 0v10" fill="none" stroke="#e0453a" stroke-width="5"/>`), 60); }
putW("docC", L.DOC_C, O.doc(L.DOC_C, { id: "docC", w: 120, h: 156, title: "区块头" }), { k: 1, hide: "h-docC" });
putW("brC", L.BRIDGE_C, E1.bridge(L.BRIDGE_C, { id: "brC" }));
const CHAL = cz(-1100, 300);
put("chal", CHAL, O.person(CHAL, { id: "chal", scale: 0.35, color: "#9a958c" }));
const HATCH_W = cz(-660, 60);
put("hatchW", HATCH_W, X.escapeHatch(HATCH_W, { id: "hatchW", scale: 0.6, label: "退出" }));

// ---- C Blob 角
putW("cab", L.CAB_C, E3.slotCabinet(L.CAB_C, { id: "cab", title: "Blob", fill: Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [i, [{ bytes: 28, color: "teal" }]])) }));
putW("hour", L.HOUR_C, O.hourglass(L.HOUR_C, { id: "hour" }));
put("burn", L.BURN_C, E6.burnBox(L.BURN_C, { id: "burn", scale: L.BURN_C.scale, plate: "自动修剪", sub: "", cards: 2 }));
putW("rack", L.RACK_C, O.rack(L.RACK_C, { id: "rack", tag: "新节点" }));
putW("bkt", L.BUCKET_C, O.bucket(L.BUCKET_C, { id: "bkt" }));
const BLK = { u: L.BUCKET_C.u - 40, v: L.BUCKET_C.v };
put("blk", BLK, E3.byteBlock(BLK, { id: "blk", bytes: 8, color: "green", z: 150 }), 1, { wrap: (svg) => S.hid("h-blk", svg) });
add(L.RACK_C, S.hid("rline", `<path d="M${pt(A.rack.top)} L${pt(A.cab.drawers[0])}" fill="none" stroke="#e0453a" stroke-width="4" stroke-dasharray="12 9"/>`), 2);

// ---- C 委员会 / 采样
L.SIGNERS_C.forEach((q, i) => {
  put("sgn" + i, q, O.person(q, { id: "sgn" + i, role: "signer", scale: q.scale }));
  if (i < 3) put("sgnR" + i, q, O.person(q, { id: "sgnR" + i, role: "attacker", scale: q.scale }), 0.5, { wrap: (svg) => S.hid("h-sgnR" + i, svg) });
});
L.SIGS_C.forEach((q, i) => putW("sig" + i, q, E2.sigPaper(q, { id: "sig" + i, title: "已存数据", tag: "✓" }), { hide: "h-sig" + i }));
put("byte", L.BYTE_C, E3.byteBlock(L.BYTE_C, { id: "byte", bytes: 20, color: "teal" }), 0, { wrap: (svg) => S.hid("h-byte", svg) });
L.MAGS_C.forEach((q, i) => put("mag" + i, q, O.magnifier(q, { id: "mag" + i }), 0, { wrap: (svg) => S.hid("h-mag" + i, svg) }));
L.ECLIPSE_C.forEach((q, i) => put("ecl" + i, q, O.person(q, { id: "ecl" + i, role: "attacker", scale: q.scale }), 0, { wrap: (svg) => S.hid("h-ecl" + i, svg) }));
{ const m = L.MAGS_C[2]; const [x, y] = at(m);
  add(m, S.hid("eclRing", `<ellipse cx="${x}" cy="${y}" rx="150" ry="80" fill="none" stroke="#e0453a" stroke-width="5" stroke-dasharray="14 12"/>
    ${[[-230, -40], [210, -30], [-180, 70]].map(([dx, dy]) => `<path d="M${x + dx * 0.72} ${y + dy * 0.72} L${x + dx} ${y + dy}" stroke="#e0453a" stroke-width="4" stroke-dasharray="6 8"/><path d="M${x + dx - 9} ${y + dy - 9}l18 18M${x + dx + 9} ${y + dy - 9}l-18 18" stroke="#e0453a" stroke-width="4"/>`).join("")}`), -50); }

// ---- C 证明桥
putW("pb", L.PBRIDGE_C, E1.bridge(L.PBRIDGE_C, { id: "pb" }));
putW("mtr", L.METER_C, E5.thresholdMeter(L.METER_C, { id: "mtr", max: 5, th: 3, level: 5, color: "green", thText: "3 / 5" }));
putW("mtrR", L.METER_C, E5.thresholdMeter(L.METER_C, { id: "mtrR", max: 5, th: 3, level: 5, state: "attacker", thText: "3 / 5" }), { hide: "h-mtrR", dy: 0.5 });
const L1SIDE = cz(1000, 80);
const [pDu, pDv] = dUV(L.PROOF_C, L1SIDE);
put("pcG", L.PROOF_C, E2.proofCard(L.PROOF_C, { id: "pcG" }), 0, { wrap: (svg) => S.hid("h-pcG", `<g id="pcGm">${svg}</g>`) });
{ const [x0, y0, x1, y1] = L.rect(L.PROOF_C, "proofCard");
  put("pcR", L.PROOF_C, E2.proofCard(L.PROOF_C, { id: "pcR" }), 0.5, { wrap: (svg) => S.hid("h-pcR", `<g id="pcRm">${svg}<rect x="${x0 - 8}" y="${y0 - 8}" width="${x1 - x0 + 16}" height="${y1 - y0 + 16}" rx="10" fill="rgba(224,69,58,0.18)" stroke="#e0453a" stroke-width="5" stroke-dasharray="12 8"/></g>`) });
  const [X0, Y0] = at(L1SIDE);
  add(L1SIDE, S.hid("pass", `<rect x="${X0 - 90}" y="${Y0 - 190}" width="180" height="225" rx="12" fill="none" stroke="#e0453a" stroke-width="5" stroke-dasharray="14 9"/>`), 40); }

// ---- C 评估角
L.PLATES_C.forEach((q, i) => {
  add(q, S.hid("glow" + i, `<polygon points="${gq(q, 150, 60)}" fill="rgba(42,163,201,0.28)" stroke="#2aa3c9" stroke-width="4"/>`), -30);
  put("pl" + i, q, E1.signBoard(q, { id: "pl" + i, style: "plate", text: ["L1 Blob", "外部数据层", "委员会"][i] }), 0, { wrap: (svg) => S.hid("h-pl" + i, svg) });
});
put("magA", L.MAG_C, O.magnifier(L.MAG_C, { id: "magA" }));
const [mDu, mDv] = dUV(L.MAG_C, G(...(([x, y]) => [x + 320, y])(at(L.MAG_C))));
put("hatchC", L.HATCH_C, X.escapeHatch(L.HATCH_C, { id: "hatchC", scale: L.HATCH_C.scale, label: "强制退出" }));

// ---------------------------------------------------------------- 世界标签（默认隐藏，用 pop 出现）
lb("lb-wh", up(A.srt.top, 14), "数据扣留", "lab-rs");
lb("lb-doc", up(A.docC.top, 8), "区块头 · 状态根", "lab-cs lab-sm");
lb("lb-cage", up(L.rect(L.CAGE_C, "cage").slice(0, 2).map((v, i) => i ? v : v + 170), 44), "交易原文 · 不公开", "lab-r lab-sm");
lb("lb-chal", up(A.chal.top, 8), "挑战者 · 没数据", "lab-g lab-sm");
lb("lb-hw", up(A.hatchW.top, 10), "退出证明 ✗", "lab-rs lab-sm");
lb("lb-hour", up(A.hour.top, 8), "约 18 天", "lab-cs lab-sm");
lb("lb-burn", up(A.burn.top, 8), "自动修剪", "lab-rs lab-sm");
lb("lb-rack", up(A.rack.top, 8), "新节点 · 无法重放", "lab-rs lab-sm");
lb("lb-bkt", up(A.bkt.top, 8), "自建归档 ✓", "lab-gs lab-sm");
lb("lb-18", at(L.BUCKET_C).map((v, i) => i ? v + 34 : v), "超过 18 天", "lab-g lab-sm", "t");
lb("lb-sig", up(A.sgn1.top, 40), "“我们存了数据”", "lab-cs lab-sm");
lb("lb-col", up(A.sgn1.top, 40), "3 / 5 串通 → 扣留", "lab-rs lab-sm");
lb("lb-byte", up(A.byte.top, 10), "纠删码数据块", "lab-cs lab-sm");
L.MAGS_C.forEach((q, i) => lb("lb-mag" + i, up(A["mag" + i].top, 6), "✓", "lab-gs lab-sm"));
lb("lb-prob", at(L.MAGS_C[1]).map((v, i) => i ? v + 30 : v), "概率上完整", "lab-g lab-sm", "t");
lb("lb-ecl", at(L.MAGS_C[2]).map((v, i) => i ? v + 90 : v), "日蚀攻击", "lab-rs lab-sm", "t");
lb("lb-pb", up(A.pb.top, 10), "证明桥", "lab-cs");
lb("lb-l1", at(L1SIDE).map((v, i) => i ? v + 50 : v), "L1 合约", "lab-ink lab-sm", "t");
lb("lb-ext", at(L.PROOF_C).map((v, i) => i ? v + 50 : v), "外部数据层", "lab-ink lab-sm", "t");
lb("lb-bs", up(A.pb.top, 10), "Blobstream", "lab-cs");
lb("lb-mtr", up(A.mtr.top, 8), "多签", "lab-cs lab-sm");
lb("lb-mtrR", up(A.mtr.top, 8), "多签失守", "lab-rs lab-sm");
lb("lb-pass", up(at(L1SIDE), 200), "照样放行", "lab-rs lab-sm");
lb("lb-hc", up(A.hatchC.top, 10), "扣留时还能退出吗？", "lab-cs lab-sm");
lb("lb-hcok", at(L.HATCH_C).map((v, i) => i ? v + 40 : v), "手轮能转 ✓", "lab-gs lab-sm", "t");

// ---------------------------------------------------------------- 屏幕层卡片
const html = [
  ...["运营方", "区块浏览器", "交易所"].map((s, i) => ck("ck6-" + i, `${s} · 没归档`, { x: 230 + i * 500, y: 150, w: 440, kind: "n", icon: "—" })),
  ...["① 委员会", "② 采样", "③ 证明桥"].map((s, i) => ck("ck9-" + i, s, { x: 300 + i * 460, y: 162, w: 360, kind: "c", icon: String(i + 1) })),
  evt("ev-4844", `来源 · <b>EIP-4844</b>`),
  evt("ev-l2b", `先核对 · <b>L2BEAT</b> 数据可用性类别`, { top: ZONE.event.top + 6 }),
].join("");
const css = "";

// ---------------------------------------------------------------- 词语时刻（w("词语", 句号)）
const TM = {
  wh: w("数据扣留", 1), head: w("区块头", 2), hide: w("藏起来", 2), chal: w("挑战者", 3), exitp: w("退出证明", 3),
  prune: w("修剪", 5), op: w("运营方", 6), exp: w("区块浏览器", 6), ex: w("交易所", 6),
  node: w("新节点", 7), replay: w("重放", 7), arch: w("归档", 8), over: w("超过", 8),
  sign: w("签名", 10), said: w("我们存了数据", 10), coll: w("串通", 11), das: w("采样", 12),
  rand: w("随机抽查", 13), ec: w("纠删码", 13), prob: w("概率", 13), ecl: w("日蚀攻击", 14),
  land: w("落盘", 16), bs: w("Blobstream", 16), lost: w("失守", 17), forge: w("伪造", 17),
  l2b: w("L2BEAT", 18), c0: w("Blob", 19), c1: w("外部数据层", 19), c2: w("委员会", 19), hatch: w("逃生舱", 20),
};
const t = (x) => f(x);

S.build({
  cam0: "routeB", sub: "原文在不在才要紧",
  grid: { u0: -400, u1: 9600, v0: -1200, v1: 7600 }, box: [2300, -1000, 7600, 2000],   // B（routeB）→ C（assessC）
  shown: [], css, html,
  terms: [
    { id: "t0", t: "数据扣留", d: "只发状态根、不公开交易原文", at: w("数据扣留", 1) },
    { id: "t1", t: "Blob", d: "以太坊上临时存放 L2 数据的数据块", at: w("Blob", 5) },
    { id: "t2", t: "数据可用性采样", d: "随机抽查数据块，概率上确认已公开", at: w("数据可用性采样", 12) },
    { id: "t3", t: "纠删码", d: "丢了部分也能恢复全文的编码", at: w("纠删码", 13) },
    { id: "t4", t: "日蚀攻击", d: "把节点和诚实网络隔开", at: w("日蚀攻击", 14) },
    { id: "t5", t: "证明桥", d: "向 L1 证明外部数据已发布的桥", at: w("证明桥", 15) },
  ],
  // end: 只有全集最后一段才有结束卡
  js: `
      // SHOTS ———— 只写这里。可用：tl CAMS KIT X<NN> $ fadeIn out pop grow draw cam bump flash hot
      // 抽屉初始：Blob 柜全空（L4 依次装满）
      [0, 1, 2, 3, 4, 5].forEach((i) => tl.set("#cab-fill-" + i, { opacity: 0 }, 0));
      // ===== L0 先看数据可用性。
      cam(${t(LS[0])}, "withholdC", 1.5); X1.walk(tl, "hero", ${t(LS[0])}, 1.5, [${JSON.stringify(at(L.LETTER.C))}]);
      fadeIn("#tagC", ${t(LS[0] + 1.3)}, 0.3);
      // ===== L1 最直接的攻击，叫数据扣留。
      pop("#lb-wh", ${t(TM.wh)});
      // ===== L2 提议者或排序器，只广播区块头和状态根，把交易主体藏起来。
      fadeIn("#h-docC", ${t(TM.head)}, 0.35); pop("#lb-doc", ${t(TM.head + 0.3)});
      [0, 1, 2].forEach((i) => fadeIn("#h-envR" + i, ${t(TM.hide)} + i * 0.15, 0.3));
      fadeIn("#cage", ${t(TM.hide + 0.5)}, 0.35); pop("#lb-cage", ${t(TM.hide + 0.8)});
      // ===== L3 挑战者拿不到数据去验证，用户也无法生成退出证明。
      pop("#lb-chal", ${t(TM.chal)}); bump("#lb-chal", ${t(TM.chal + 0.5)}, 1.1);
      X31.hatchJam(tl, "hatchW", ${t(TM.exitp)}); X31.hatchStuck(tl, "hatchW", ${t(TM.exitp + 0.5)}); pop("#lb-hw", ${t(TM.exitp + 0.6)});
      // ===== L4 就算数据发了，也不是永远都在。
      out("#lb-wh, #lb-doc, #lb-cage, #lb-chal, #lb-hw", ${t(LS[4] - 0.2)});
      cam(${t(LS[4])}, "blobC", 1.3);
      [0, 1, 2, 3, 4, 5].forEach((i) => { X3.fillDrawer(tl, "cab", i, ${t(LS[4] + 1.2)} + i * 0.22); X3.mark(tl, "cab", i, ${t(LS[4] + 1.2)} + i * 0.22, "teal"); });
      // ===== L5 以太坊 EIP-4844 的 Blob，按协议约 18 天后，会被共识层自动修剪。
      pop("#ev-4844", ${t(LS[5] + 0.2)}); pop("#lb-hour", ${t(LS[5] + 0.6)}); KIT.sand(tl, "hour", ${t(LS[5] + 0.6)}, 4.5);
      [0, 1].forEach((i) => { X3.drawer(tl, "cab", i, ${t(TM.prune)} + i * 0.3, true, 0.5); X3.clearDrawer(tl, "cab", i, ${t(TM.prune + 0.6)} + i * 0.3); X3.mark(tl, "cab", i, ${t(TM.prune + 0.6)} + i * 0.3, "red"); });
      X6.burn(tl, "burn", ${t(TM.prune + 0.7)}, 0); X6.burn(tl, "burn", ${t(TM.prune + 1.1)}, 1); pop("#lb-burn", ${t(TM.prune + 0.4)});
      // ===== L6 如果运营方，区块浏览器，交易所，都没有自己归档，
      out("#ev-4844", ${t(LS[6] - 0.2)});
      pop("#ck6-0", ${t(TM.op)}); pop("#ck6-1", ${t(TM.exp)}); pop("#ck6-2", ${t(TM.ex)});
      // ===== L7 新节点就无法只靠 L1，从头重放 L2 的状态。
      out("#ck6-0, #ck6-1, #ck6-2", ${t(LS[7] - 0.2)});
      fadeIn("#rline", ${t(TM.node + 0.2)}, 0.4); KIT.broke(tl, "rack", ${t(TM.replay)}, { ghost: 0.6 }); pop("#lb-rack", ${t(TM.replay + 0.2)});
      // ===== L8 所以关键业务，要自己归档历史 Blob，保存超过 18 天。
      fadeIn("#h-blk", ${t(TM.arch)}, 0.25); X3.moveUV(tl, "blk", ${t(TM.arch + 0.2)}, 0, 0, -90, 0.7);
      pop("#lb-bkt", ${t(TM.arch + 0.8)}); pop("#lb-18", ${t(TM.over)});
      // ===== L9 再看数据放在 L1 之外的方案，信任差别很大。
      out("#lb-hour, #lb-burn, #lb-rack, #lb-bkt, #lb-18", ${t(LS[9] - 0.2)});
      cam(${t(LS[9])}, "dacC", 1.3);
      [0, 1, 2].forEach((i) => pop("#ck9-" + i, ${t(LS[9] + 1.4)} + i * 0.35));
      // ===== L10 第一种，数据可用性委员会，靠成员签名背书，我们存了数据。
      bump("#ck9-0", ${t(LS[10])}, 1.06);
      [0, 1, 2, 3, 4].forEach((i) => fadeIn("#h-sig" + i, ${t(TM.sign)} + i * 0.18, 0.3));
      pop("#lb-sig", ${t(TM.said)});
      // ===== L11 签名够数的成员一串通，就能扣留数据。
      [0, 1, 2].forEach((i) => fadeIn("#h-sgnR" + i, ${t(TM.coll)} + i * 0.2, 0.3));
      out("#lb-sig", ${t(TM.coll + 0.4)}); pop("#lb-col", ${t(TM.coll + 0.6)});
      // ===== L12 第二种，数据可用性采样。
      out("#lb-col, #ck9-0", ${t(LS[12] - 0.2)}); bump("#ck9-1", ${t(LS[12])}, 1.06); out("#ck9-1, #ck9-2", ${t(TM.das + 0.1)});
      fadeIn("#h-byte", ${t(TM.das)}, 0.4); pop("#lb-byte", ${t(TM.das + 0.4)});
      // ===== L13 轻节点随机抽查，配合纠删码，在概率上确认数据完整。
      [0, 1, 2].forEach((i) => { fadeIn("#h-mag" + i, ${t(TM.rand)} + i * 0.4, 0.3); pop("#lb-mag" + i, ${t(TM.ec)} + i * 0.3); });
      pop("#lb-prob", ${t(TM.prob)});
      // ===== L14 前提是诚实的轻节点足够多，而且没有被日蚀攻击隔离。
      [0, 1, 2].forEach((i) => fadeIn("#h-ecl" + i, ${t(LS[14] + 1.5)} + i * 0.2, 0.3));
      fadeIn("#eclRing", ${t(TM.ecl - 0.3)}, 0.4); out("#lb-mag2", ${t(TM.ecl - 0.3)}); pop("#lb-ecl", ${t(TM.ecl)});
      // ===== L15 第三种风险，在证明桥。
      out("#lb-byte, #lb-mag0, #lb-mag1, #lb-prob, #lb-ecl", ${t(LS[15] - 0.2)}); out("#eclRing, #h-ecl0, #h-ecl1, #h-ecl2", ${t(LS[15] + 0.2)}, 0.4);
      cam(${t(LS[15])}, "bridgeC", 1.3);
      pop("#lb-pb", ${t(LS[15] + 1.4)}); flash("#pb-booth-led", ${t(LS[15] + 1.6)}, 3);
      // ===== L16 L1 合约靠证明桥，确认外部数据已经落盘，比如 Blobstream。
      pop("#lb-ext", ${t(LS[16])}); pop("#lb-l1", ${t(LS[16] + 0.3)}); pop("#lb-mtr", ${t(LS[16] + 0.6)});
      fadeIn("#h-pcG", ${t(LS[16] + 0.5)}, 0.3); X3.moveUV(tl, "pcGm", ${t(TM.land - 0.6)}, ${pDu}, ${pDv}, 0, 1.6, 70);
      out("#lb-pb", ${t(TM.bs - 0.2)}); pop("#lb-bs", ${t(TM.bs)});
      // ===== L17 证明桥的多签一失守，攻击者就能伪造，数据已可用的证明。
      out("#h-pcG, #lb-bs", ${t(LS[17] - 0.1)}, 0.3);
      fadeIn("#h-mtrR", ${t(TM.lost)}, 0.35); out("#lb-mtr", ${t(TM.lost)}); pop("#lb-mtrR", ${t(TM.lost + 0.2)});
      fadeIn("#h-pcR", ${t(TM.forge)}, 0.3); X3.moveUV(tl, "pcRm", ${t(TM.forge + 0.4)}, ${pDu}, ${pDv}, 0, 1.6, 70);
      fadeIn("#pass", ${t(TM.forge + 2.1)}, 0.3); pop("#lb-pass", ${t(TM.forge + 2.3)});
      // ===== L18 所以评估 L2 或 Validium 之前，先在 L2BEAT，核对它的数据可用性类别。
      out("#lb-ext, #lb-l1, #lb-mtrR, #lb-pass", ${t(LS[18] - 0.2)});
      cam(${t(LS[18])}, "assessC", 1.3);
      [0, 1, 2].forEach((i) => fadeIn("#h-pl" + i, ${t(LS[18] + 1.2)} + i * 0.25, 0.35));
      pop("#ev-l2b", ${t(TM.l2b)});
      X3.moveUV(tl, "magA", ${t(TM.l2b + 0.2)}, ${-mDu}, ${-mDv}, 0, 0.8); X3.moveUV(tl, "magA", ${t(TM.l2b + 1.0)}, ${mDu}, ${mDv}, 0, 1.4); X3.moveUV(tl, "magA", ${t(TM.l2b + 2.4)}, 0, 0, 0, 0.8);
      // ===== L19 是 L1 Blob，外部数据层，还是委员会。
      out("#ev-l2b", ${t(LS[19] - 0.2)});
      fadeIn("#glow0", ${t(TM.c0)}, 0.3); fadeIn("#glow1", ${t(TM.c1)}, 0.3); fadeIn("#glow2", ${t(TM.c2)}, 0.3);
      // ===== L20 再查清楚，数据被扣留时，逃生舱还能不能用。
      pop("#lb-hc", ${t(TM.hatch)}); X31.hatchSpin(tl, "hatchC", ${t(TM.hatch + 0.6)}, 1, 0.9); pop("#lb-hcok", ${t(TM.hatch + 1.6)});
      // ends static on CAMS.assessC
`,
});
