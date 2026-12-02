start: CAMS.hookA (= seg1 end; A 区物件已放：4 池、小 Vyper 排版机、源码、审计章、小硬件钱包、题卡、区牌)
end: CAMS.linesB (static from ~74.5 s; = seg3 cam0)

# ep28 seg2 「② 三道盲区」review

- 副标题："从源码到确认，隔着三层"（11 字）
- 镜头：hookA → L0 chequeB → L5 metaphorB → L13 linesB（静止结尾）。grid/box 已放宽，覆盖 A、B 两区。
- 物件：E08 ammPool ×4、E09 cheque（主角 hq + 三张小支票 aq/tq/rq + 沿签名线走的 rq2）、ep28 typesetter ×3（avy/ts/tsl）、kit doc/seal/hwWallet/magnifier/person/chain/browserWin/phone/rpc（不支持 scale 的都包了一层，anchors 已换算）。路线 = 原生 SVG 虚线，用 clipPath 宽度依次画出。
- 未用 extPiece（seg2 用不到）。
- 术语卡 report：`术语卡 1 张：盲签@71.58s×3.6s`
- hyperframes check：0 error；warnings = composition_file_too_large、title 副标题 line_unread（标题卡时长由 segbase 固定）、dead_stretch 7.87–12.38 / 12.64–15.74（L2–L4 期间世界层标签 bump，取样器看不到 #cam 内 SVG 变化，同 kit-ext 已知不足）。
- layout_lint：版面检查通过。
- 抽帧：3 张拼图（contact sheet），已确认：开场 A 区不空；比喻角四个物件 + 标签可读；关键画面（支票被换 → 盲签 → 芯片 ✓ → 亲手批准 + 支票红虚线框）成立。
- 未解决：攻击者用灰度滤镜表示"灰"；"参数被换"标签留在连接层位置，支票走到硬件钱包后与之分开（有意保留，表示在哪一环被换）。
