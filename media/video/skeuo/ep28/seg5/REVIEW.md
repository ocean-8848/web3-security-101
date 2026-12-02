start: CAMS.socialD (= seg4 end; D social corner objects placed so the first 2 s show phones / Action rack / registry / simulator) → L0 supplyE
end: CAMS.screenE (static from L15; = seg6 cam0)

# seg5 ⑤ 验钞机屏幕 · review

- 术语卡 report：术语卡 5 张：安全芯片@26.34s×3.6s，电压故障注入@35.46s×3.6s，侧信道@49.25s×3.6s，Passphrase@65.61s×3.6s，ERC-7730@85.96s×3.6s
- Starter build failure fixed: 「安全芯片」is not in L5 (第二种风险在芯片里) → anchored to L6；「电压故障注入」never spoken → anchored to「拉低」in L7.
- Subtitle: 芯片守私钥，屏幕守意图
- hyperframes check: 0 errors, passed (dead_stretch warnings only; kit known issue — motion lives on SVG attrs).
- layout_lint: 版面检查通过（0.5 s step, to 114.1 s）.
- Snapshot: 12 frames, 2 contact sheets viewed (2 images).
- Camera route: socialD → supplyE (L0) → chipE (L5) → screenE (L15).
- Segment-local extras: E_IFACE doc stack "接口定义" and E_FAKE small red browserWin (inside the screenE frame).

## Unresolved / notes
- Code card D (x 60–620, y 300) sits over the left edge of the screenE frame (seed jar / tree / Passphrase lock visible there); lint finds no overlap, but it is busy.
- hwWallet screen is only 70×40 local, so readable text is carried by world labels (Data: 0x095ea7b3… → 授权 / 500 USDC / Uniswap Router); the in-device screen swaps too.
- L23 "字段对不上 ✕" replaces the "Uniswap Router" label (the field the fake front-end tried to change).
