// Builds compositions/showcase.html — ep30 kit-ext showcase (2 screens, 10 s).
// Run: node src/build.mjs
import fs from "node:fs";
import { G, camAt, worldSvg, gridSvg, wlab, kitCss, runtimeJs } from "../../../../kit/iso.mjs";
import * as O from "../../../../kit/objects.mjs";
import * as X from "../../objects-ext.mjs";

const CAMS = { s1: camAt([700, 480], 960, 640, 1.55), s2: camAt([3060, 520], 960, 640, 1.6) };
const Y_ = (o) => -o.u * Math.sin(35 * Math.PI / 180) * 0.5 + o.v * Math.cos(35 * Math.PI / 180) * 0.5;

const items = [];
// ---- screen 1 · bonding ramp: cursor climbs, flag turns green; attacker (red dashed slope); small one at 0.5
items.push([X.bondingRamp, G(560, 520), { id: "ramp", level: 0.1 }, "联合曲线坡道"]);
items.push([X.bondingRamp, G(1000, 380), { id: "rampA", state: "attacker", level: 0.6, scale: 0.6, label: "" }, "attacker · 0.6", "lab-r"]);
items.push([O.person, G(300, 680), { id: "ps1", scale: 0.4 }, "person 0.4"]);
items.push([O.person, G(380, 720), { id: "ps2", scale: 0.4 }, ""]);
// ---- screen 2 · glove box: gloves sway, lamp, hatch opens (paper); broken = hatch unguarded
items.push([X.gloveBox, G(2900, 540), { id: "gb" }, "手套箱 FHE"]);
items.push([X.gloveBox, G(3320, 420), { id: "gbB", state: "broken", scale: 0.6, hatch: "open" }, "broken · 没配 ACL", "lab-r"]);
items.push([X.gloveBox, G(3320, 720), { id: "gbA", state: "attacker", scale: 0.5 }, "attacker · 0.5", "lab-r"]);
items.push([O.person, G(2640, 720), { id: "ps3", role: "attacker", scale: 0.4 }, "person 0.4"]);

const built = items.map(([fn, o, opts, label, cls]) => ({ Y: Y_(o), o, opts, label, cls, r: fn(o, opts) }));
const objSvg = built.slice().sort((a, b) => a.Y - b.Y).map((b) => b.r.svg).join("\n");
const labels = built.filter((b) => b.label).map((b) => wlab("lb-" + b.opts.id, b.r.anchors.top, b.label, (b.cls ?? "") + " lab-sm", "b")).join("");

const world = worldSvg("world-svg", gridSvg({ u0: -3000, u1: 6000, v0: -4000, v1: 5000 }) + objSvg, [-600, -1000, 5200, 3000]);
const titles = ["联合曲线坡道 · 游标沿曲线上坡 / 毕业旗 / 坡面红虚线", "手套箱 · 手套 / 指示灯 / 取件口翻盖"];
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
      <div id="kit-sub">ep30 补充拟物物件 · 与 person 0.4 比例对照</div>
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
      KITX33.level(tl, "ramp", 0.6, 0.55, 1.4);
      KITX33.level(tl, "ramp", 2.2, 1.0, 1.0);
      KITX33.flag(tl, "ramp", 3.2, true);
      KITX33.rampAtk(tl, "rampA", 1.2, false);
      KITX33.rampAtk(tl, "rampA", 2.4, true);
      KITX33.level(tl, "rampA", 0.8, 0.95, 1.6);
      // ---- screen 2
      KIT.cam(tl, 4.6, CAMS.s2, 0.8);
      KIT.swap(tl, "#ttl-0", "#ttl-1", 4.8, 0.3);
      KITX33.gloves(tl, "gb", 5.6, 1.6, 2);
      KITX33.lamp(tl, "gb", 7.3, "red");
      KITX33.hatch(tl, "gb", 7.8, true);
      KITX33.lamp(tl, "gb", 8.8, "green");
      KITX33.hatchBad(tl, "gbB", 6.4, false);
      KITX33.hatch(tl, "gbB", 6.4, false);
      KITX33.gloves(tl, "gbA", 5.8, 1.4, 3);
      window.__timelines["showcase"] = tl;
    })();
  </script>
</template>
`;
fs.writeFileSync(new URL("../compositions/showcase.html", import.meta.url), html);
console.log("wrote compositions/showcase.html", html.length);
