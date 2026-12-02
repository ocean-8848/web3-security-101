start: CAMS.assessC (= seg3 end; C plates / L2BEAT magnifier / escape hatch placed + labelled for the first frames)
end: CAMS.protectD (static, = seg5 cam0)

# ep19 seg4 ④ 排队与出块 — review

- Subtitle: 谁先排队谁动手
- Term cards: 术语卡 7 张：Relay@9.96s×3.6s，捆绑包@20.79s×3.6s，订单流拍卖@36.57s×3.6s，ePBS@63.29s×3s，包含列表@66.44s×3.6s，预确认@77.63s×3.6s，罚没@95.29s×3.6s；注意：包含列表 推迟 1.34s
- Camera: assessC → relayD (L0) → D (L6, the four numbered windows) → ofaD (L7) → pbsD (L12) → l2D (L19) → protectDc (L23, segment-only: protectD framing shifted right to leave room for code card A) → protectD (L25, static end).
- hyperframes check: 0 errors; warnings: composition_file_too_large, dead_stretch ×2 (58.7–63.2 s camera move, 81.4–84.7 s; both have SVG-attribute motion inside #cam that the sampler cannot see).
- layout_lint: 版面检查通过.
- Images viewed: 3 (contact sheets: 10 frames + 1-frame sheet, then a 2-frame sheet at 70 / 88 s).

## Unresolved / notes
- L14 junk envelopes and the L17 swap envelopes are all plain white kit envelopes and sit close together in front of the inclusion list / safe; readable via the labels ("免费期权 · 垃圾填满", "违约：重排") but not crisp.
- L4 dots fly from the bot to DOTS_D; DOTS_D sits at the far left of relayD, so the matrix is partly at the frame edge in later D wide shots (hidden after L5 labels out, dots stay — harmless).
- Code card A row 3 → pipe exit readout, row 4 → a segment-local small clock (CLK2) at the pipe exit, since CLOCK_D (pbsD) is off-frame in protectD.
