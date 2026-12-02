// Builds compositions/showcase.html — ep28 kit-ext showcase (2 screens, 10 s).
// Run: node src/build.mjs
import fs from "node:fs";
import { G, camAt, worldSvg, gridSvg, wlab, kitCss, runtimeJs } from "../../../../kit/iso.mjs";
import * as O from "../../../../kit/objects.mjs";
import * as X from "../../objects-ext.mjs";

const CAMS = { s1: camAt([560, 470], 960, 600, 1.75), s2: camAt([2560, 470], 960, 620, 1.3) };
const Y_ = (o) => -o.u * Math.sin(35 * Math.PI / 180) * 0.5 + o.v * Math.cos(35 * Math.PI / 180) * 0.5;

const items = [];
// ---- screen 1 · typesetters: Vyper (paper fed in, tape out, one cell red, version plate red → green), solc 0.7 (lever via IR), broken 0.5
items.push([X.typesetter, G(330, 470), { id: "ts1", name: "Vyper", ver: "0.2.15–0.3.0", tape: 0 }, "typesetter"]);
items.push([X.typesetter, G(760, 380), { id: "ts2", name: "solc", ver: "0.8.x", lever: "via IR", scale: 0.7 }, "0.7 · lever", "lab-r"]);
items.push([X.typesetter, G(820, 620), { id: "ts3", name: "编译器", state: "broken", scale: 0.5 }, "broken 0.5", "lab-r"]);
items.push([O.person, G(560, 640), { id: "ps1", role: "engineer", scale: 0.45 }, "person 0.45"]);
// extPieces lifted onto the browser top edge (opts.z) are drawn after the browser
// ---- screen 2 · chip boards (mcu + probe: glitch → lamp off → data leaks; se) + browser window with three extension pieces
items.push([X.chipBoard, G(2080, 420), { id: "cb1", kind: "mcu", probe: true, label: "普通微控制器" }, "chipBoard mcu · probe"]);
items.push([X.chipBoard, G(2160, 640), { id: "cb2", kind: "se", label: "安全芯片", scale: 0.9 }, "se 0.9"]);
items.push([O.hwWallet, G(2340, 520), { id: "hw" }, "hwWallet"]);
items.push([O.browserWin, G(2800, 520), { id: "bw", title: "dApp" }, ""]);
const ZT = 314;
items.push([X.extPiece, G(2800 - 120 * 0.819, 520 + 120 * 0.287), { id: "ex1", label: "钱包 A", z: ZT }, "extPiece"]);
items.push([X.extPiece, G(2800, 520), { id: "ex2", label: "钱包 B", z: ZT }, ""]);
items.push([X.extPiece, G(2800 + 120 * 0.819, 520 - 120 * 0.287), { id: "ex3", label: "恶意扩展", z: ZT, state: "attacker", reach: 150 }, "attacker", "lab-r"]);
items.push([X.extPiece, G(3150, 640), { id: "ex4", label: "翻译插件", scale: 1.4 }, "1.4 · ground", "lab-r"]);

const built = items.map(([fn, o, opts, label, cls]) => ({ Y: Y_(o) + (opts.z ? 1000 : 0), o, opts, label, cls, r: fn(o, opts) }));
const objSvg = built.slice().sort((a, b) => a.Y - b.Y).map((b) => b.r.svg).join("\n");
const labels = built.filter((b) => b.label).map((b) => wlab("lb-" + b.opts.id, b.r.anchors.top, b.label, (b.cls ?? "") + " lab-sm", "b")).join("");
const A = Object.fromEntries(built.map((b) => [b.opts.id, b.r.anchors]));
const dot = (q, c) => (q ? `<circle cx="${q[0]}" cy="${q[1]}" r="2.6" fill="${c}"/>` : "");
const dots = ["ts1", "ts2"].map((k) => dot(A[k].inTray, "#1f9d55") + dot(A[k].out, "#e0453a") + dot(A[k].plate, "#2aa3c9") + dot(A[k].ver, "#e0453a") + dot(A[k].lever, "#1f9d55")).join("") +
  ["cb1", "cb2"].map((k) => dot(A[k].chip, "#2aa3c9") + dot(A[k].lamp, "#e0453a") + dot(A[k].probe, "#1f9d55") + dot(A[k].screen, "#2aa3c9") + dot(A[k].data, "#e0453a")).join("") +
  ["ex1", "ex3", "ex4"].map((k) => dot(A[k].plug, "#1f9d55") + dot(A[k].tendril, "#e0453a")).join("");

const world = worldSvg("world-svg", gridSvg({ u0: -2000, u1: 5000, v0: -2000, v1: 3000 }) + objSvg + dots, [-400, -800, 4200, 2200]);
const titles = ["排版机 · 送纸 / 出纸带 / 格子变红 / 版本牌 / 拨杆", "芯片板 · 电压下陷 / 读保护灯熄 / 数据飞出 · 扩展块 · 注入虚线"];
const titleHtml = titles.map((t, i) => `<div class="ttl${i ? " hide" : ""}" id="ttl-${i}">${t}</div>`).join("");
const html = `<template>
  <style>
${kitCss()}
    #root { position: absolute; inset: 0; overflow: hidden; background: #efebe3; font-family: "Noto Sans SC", sans-serif; color: #1c1c1c; }
    #ttl-wrap { position: absolute; left: 56px; top: 34px; }
    .ttl { position: absolute; left: 0; top: 0; white-space: nowrap; font-size: 40px; font-weight: 900; }
    #kit-sub { position: absolute; left: 56px; top: 96px; font-size: 28px; font-weight: 700; color: #6d685e; white-space: nowrap; }
  </style>
  <div id="root" data-composition-id="showcase" data-width="1920" data-height="1080">
    <div class="k-stage" id="stage">
      <div id="cam" data-layout-allow-overflow data-layout-ignore>
        ${world}
        <div class="k-layer" id="labels">${labels}</div>
      </div>
      <div id="ttl-wrap">${titleHtml}</div>
      <div id="kit-sub">ep28 补充拟物物件 · 与 person / hwWallet / browserWin 比例对照（彩点 = anchors）</div>
    </div>
  </div>
  <script>
${runtimeJs()}
${X.runtimeExtJs()}
    (function () {
      const CAMS = ${JSON.stringify(CAMS)};
      const tl = gsap.timeline({ paused: true });
      KIT.camSet(tl, CAMS.s1);
      // ---- screen 1
      KITX32.ver(tl, "ts1", 0.6, null, "red");
      KITX32.feed(tl, "ts1", 0.9, 1.6);
      KITX32.tapeCell(tl, "ts1", 2.7, 5, true);
      KITX32.lever(tl, "ts2", 1.2, true);
      KITX32.ver(tl, "ts1", 3.4, "≥0.3.1", "green");
      KITX32.tapeCell(tl, "ts1", 3.4, 5, false);
      KITX32.ver(tl, "ts3", 3.4, "≥0.3.1", "green");
      // ---- screen 2
      KIT.cam(tl, 4.4, CAMS.s2, 0.8);
      KIT.swap(tl, "#ttl-0", "#ttl-1", 4.6, 0.3);
      KITX32.dip(tl, "cb1", 5.6, true);
      KITX32.lamp(tl, "cb1", 6.0, false);
      KITX32.leak(tl, "cb1", 6.4, true, 1.0);
      KITX32.tendril(tl, "ex3", 5.8, true, 0.8);
      KITX32.extRed(tl, "ex4", 6.2, true);
      KITX32.tendril(tl, "ex4", 6.5, true, 0.7);
      tl.to({}, { duration: 0.01 }, 9.9);
      window.__timelines["showcase"] = tl;
    })();
  </script>
</template>
`;
fs.writeFileSync(new URL("../compositions/showcase.html", import.meta.url), html);
console.log("wrote compositions/showcase.html", html.length);
