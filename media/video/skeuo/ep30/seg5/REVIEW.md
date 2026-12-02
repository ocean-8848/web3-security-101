start: CAMS.defD (seg4 end) → L0 E → tokenE
end: CAMS.isoE (static; = seg6 cam0)

# ep30 seg5 ⑤ 合规钩子 — REVIEW

## What was done
- Subtitle "功能也是隐患". Continuity: cam0 = defD, with D 防御角 objects (field, ranging circles, 5 hotspots, GPU, tower, revoke list, die, stake safe, slash seal, D zone tag) placed at layout.mjs positions so the title card is not over an empty grid. L0 pans to `E` (seam ring ④ bumps), then to `tokenE`.
- Shots: L0 `E`/`tokenE` → L7 `poolE` → L13 `custodyE` → L15 `isoE` (BRIEF route). grid/box cover D 防御角 through E 隔离池.
- Every L0–L16 beat follows BRIEF §4: the three ERC-3643 cards get 美债/基金份额/证券型代币 labels. Passport opens, ticks 3 boxes, gate arm lifts and the card passes. Padlock moves onto a card and the 强制 seal stamps, which sends a card flying. Labels go 功能 → 隐患, and ring ④ turns red.
- Key frame (L7–L11): collateral card on the pool counter, small padlock + 黑名单, liquidator lunges ×3 with 3 red rollback arrows + 交易回滚. The bot's lamp spins, it bounces off the gate twice and gets 不在白名单. Ledger swaps to red with a 坏账 label, red dashed lines run to the 4 depositors.
- L12: code card C (row 0 → balance, row 1 red + chip 不经 approve → 强制 seal), seal stamps, balance tilts −16 and breaks.
- L13–L14: 代币合约 ✓ / safe crack + 破产隔离不足 / audit broke + 审计造假 / 赎回权 greys + 赎回落空.
- L15–L16: fence ring + 隔离池, gold bars 蓝筹 outside; 清算机器人 ✓ on whitelist, knife switch closes (green lamp) + 熔断预案, ring ④ turns green (off-screen, for seg6).

## termCards report
术语卡 5 张：RWA@6.29s×3.6s，身份注册表@16.93s×3.6s，DeFi@29.94s×3.6s，清算@39.74s×3.6s，破产隔离@63.71s×3.6s

## Checks
- `hyperframes check`: 0 errors. 2 warnings: composition_file_too_large, which is shared by all segbase segs, and dead_stretch 36.24–39.37 s. The dead_stretch is the known kit false positive: the motion is an SVG move inside #cam, and the padlock bump at L8 sits there.
- `layout_lint`: passed (every 0.5 s through 81.6 s).
- Images viewed: 3 contact sheets.

## Unresolved / notes
- The balance's KIT.broke red frame was hard to make out in the contact sheet. The tilt is visible.
- The final code-card width fix (w 900, so the chip 不经 approve is not clipped) was checked by check/lint only, not by a new snapshot.
- Seam ring ④ is not in frame during L6/L16 (no preset frames it in the E close-ups), so its red/green states only show from seg6's wide shot on.
- The first frame matches seg4's defD frame only approximately: the D objects come from layout.mjs, and seg4's per-shot states (e.g. range circle colours) are not copied.
