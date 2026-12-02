// Builds compositions/showcase.html — ep19 kit-ext showcase (2 screens, 10 s).
// Run: node src/build.mjs
import fs from "node:fs";
import { G, camAt, worldSvg, gridSvg, wlab, kitCss, runtimeJs } from "../../../../kit/iso.mjs";
import * as O from "../../../../kit/objects.mjs";
import * as X from "../../objects-ext.mjs";

const CAMS = { s1: camAt([740, 500], 960, 600, 1.9), s2: camAt([3180, 520], 960, 600, 1.75) };
const Y_ = (o) => -o.u * Math.sin(35 * Math.PI / 180) * 0.5 + o.v * Math.cos(35 * Math.PI / 180) * 0.5;

const items = [];
// ---- screen 1 · escape hatch: wheel turns, lid opens; stuck one judders; attacker 0.6
items.push([X.escapeHatch, G(560, 520), { id: "h1" }, "逃生舱门"]);
items.push([X.escapeHatch, G(860, 450), { id: "h2", stuck: true }, "stuck · 转不动"]);
items.push([X.escapeHatch, G(980, 640), { id: "h3", state: "attacker", scale: 0.6, label: "L1 强制退出" }, "attacker · scale 0.6", "lab-r"]);
items.push([O.person, G(380, 640), { id: "ps1" }, "person"]);
// ---- screen 2 · notice board: row value changes, row 1 tampered (red); broken 0.6 board recovers
items.push([X.noticeBoard, G(3060, 560), { id: "nb", title: "索引器读数", rows: [["余额", "1,000"], ["授权", "0"], ["价格", "1.00"]] }, "电子公告牌"]);
items.push([X.noticeBoard, G(3440, 500), { id: "nbB", state: "broken", scale: 0.6, rows: [["余额", "1,000", "0"], ["授权", "0", "∞"]] }, "broken · scale 0.6", "lab-r"]);
items.push([O.person, G(2840, 700), { id: "ps2", role: "engineer" }, "person"]);

const built = items.map(([fn, o, opts, label, cls]) => ({ Y: Y_(o), o, opts, label, cls, r: fn(o, opts) }));
const objSvg = built.slice().sort((a, b) => a.Y - b.Y).map((b) => b.r.svg).join("\n");
const labels = built.filter((b) => b.label).map((b) => wlab("lb-" + b.opts.id, b.r.anchors.top, b.label, (b.cls ?? "") + " lab-sm", "b")).join("");

const world = worldSvg("world-svg", gridSvg({ u0: -3000, u1: 6000, v0: -4000, v1: 5000 }) + objSvg, [-600, -1000, 5200, 3000]);
const titles = ["逃生舱门 · 手轮 / 舱盖掀起 / 卡死", "电子公告牌 · 换读数 / 被篡改的行变红"];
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
      <div id="kit-sub">ep19 补充拟物物件 · 与 person 比例对照</div>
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
      KITX31.hatchSpin(tl, "h1", 0.6, 2, 1.0);
      KITX31.hatchOpen(tl, "h1", 1.8, true, 0.9);
      KITX31.hatchJam(tl, "h2", 1.0);
      KITX31.hatchJam(tl, "h2", 2.4);
      KITX31.hatchStuck(tl, "h3", 1.6, true);
      KITX31.hatchLabel(tl, "h3", 1.6, "退出失败", "red");
      // ---- screen 2
      KIT.cam(tl, 4.6, CAMS.s2, 0.8);
      KIT.swap(tl, "#ttl-0", "#ttl-1", 4.8, 0.3);
      KITX31.boardRow(tl, "nb", 5.8, 0, null, "980");
      KITX31.boardBad(tl, "nb", 6.6, 1, true, "无限");
      KITX31.boardTitle(tl, "nb", 7.4, "读数被篡改", "red");
      KITX31.boardBad(tl, "nbB", 8.0, 0, false);
      window.__timelines["showcase"] = tl;
    })();
  </script>
</template>
`;
fs.writeFileSync(new URL("../compositions/showcase.html", import.meta.url), html);
console.log("wrote compositions/showcase.html", html.length);
