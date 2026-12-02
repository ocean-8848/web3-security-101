start: CAMS.poolsA (first segment, no previous segment)
end: CAMS.hookA (static from ~52.6 s; = seg2 cam0)

# ep28 seg1 review

- 术语卡 report: 术语卡 2 张：重入锁@18.32s×3.6s，字节码@26.18s×3.6s
- `npx hyperframes check`: passed, 0 errors (warnings: title card on screen 1.54 s < read floor — segbase standard title timing; composition file length; narration 54.04 s vs slot 54.12 s).
- `layout_lint`: 版面检查通过.
- Snapshot contact sheet (8 frames, 1 image) viewed.

Shots: L0–L1 poolsA (4 ammPool levels drop, event card, 62-dot matrix + labels) → L2–L8 local cam `lockLo` (= lockA framing pushed to y 480–880 so code card A sits top-right) → L9–L12 hookA (small hwWallet "正版 ✓", title card "签名那一刻 / 为什么还会失守？").
Key frame L7: two doors + two "lock" padlocks, red world dashes lock→槽位 1 / 槽位 2, card rows 0/2 → same drawers, callbackArm presses into door 2 ("照样能进 ✕"), pool 4 drains.

Unresolved / deviations:
- L12 "B 区 cheque 淡入": the B cheque is ~2700 px off-screen right in hookA, so it is not placed; L12 just bumps the title card. Title card stays in world (not shrunk under the pill) so the last frame equals seg2's hookA start.
- End frame also shows doors, padlocks, slot cabinet, Vyper typesetter, 62-dot matrix and the two ground routes; seg2 should place these A objects (layout.mjs positions) for exact continuity.
