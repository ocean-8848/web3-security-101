start: CAMS.isoE
end: CAMS.wide (series finale; end card, no next line)

# ep30 seg6 review

- Start: cam0 `isoE` with E-zone isolation corner placed from layout.mjs (fence, small tellerCounter "隔离池", knifeSwitch, whitelist doc), so the title card is not over an empty grid. L0 pans to a segment-local camera `deskN` (F front row, tighter than CAMS.deskF; it leaves out the back chain, the roleBoard and the zone tag).
- Shots: L0–L4 deskN (labels on the phone/checkpoint/RWA/miner); L5–L7 wide (question card, 4 weld rings light in narration order, C ring has two tags 密文/证明, five-cell 接缝清单 strip on top); L8–L9 deskN metaphor corner (gloveBox with hatch open + gloves, rocking phone on a cradle, sealed deed moved into the small pawn counter, two dashed dividers); L10–L13 wide (teal dashed curves from each hall's hero to its ring, "外部信任假设 → 链上账本", strip gets green ticks at L11, "解读" closing card at L12, end card at LS[12]+3.4).
- World: all six zones have representative objects for the wide shot (A ramp/safe/buyers, B belt/pool/vend/checkpoint, C gloveBox/3 racks, D 5 rpc/gpuRig, E certs/gate/pool/custody/iso corner, F full desk), back chain per zone + joining line, 4 pipes + native weld rings, visitor route.
- End card: title "前沿赛道安全", line from BRIEF, `next: ""`, no nextAt (no "下一集" in narration).
- termCards report: 术语卡 1 张：滑点@15.83s×3.6s
- check: 0 errors. Warnings: composition_file_too_large (whole world in one file), dead_stretch 55.65–58.83s (motion is the phone rocking inside #cam SVG, which the sampler can't see; known kit limitation).
- layout_lint: 版面检查通过.
- Images viewed: 2 contact sheets.

Unresolved / notes
- In wide (scale 0.113) individual objects are tiny; the rings/strip/curves are screen-layer overlays at S.scr("wide", …) points.
- The roleBoard in the F world is decorative (keys mode, 5 hooks); the readable checklist is the screen-layer strip.
- seg5's exact end-state labels at isoE are not reproduced (only objects); the crossfade + title card cover it.
