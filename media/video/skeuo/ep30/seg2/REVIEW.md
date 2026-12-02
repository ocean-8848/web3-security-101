start: CAMS.seamA (= seg1 end; L0 moves to the local cam curveAll)
end: CAMS.fixB (static from 101.5 s; = seg3 cam0)

# ep30 seg2 自审

- 镜头：seamA → curveAll（局部：curveA + 排队散户）L0–L4 → gradB L5–L12 → honeyB L13–L16 → fixB L17 → gradFix（局部：迁移线 + 修复角）L18 → fixB L19–L20 → abWide（局部：A 特权角 + 焊缝环 ① 到 B 修复角）L21 → fixB（101.5 s 起静止）。
- 开场把 seamA 看得到的 A 区物件都摆上了（链段、焊缝环 ①（红虚线）、管道、曲线资金、题卡、区牌、坡道、散户、前员工、钥匙、工牌、闪电贷柜台），所以前 2 秒不是空网格。题卡在 L0 淡出。
- 术语卡 report：`术语卡 5 张：MEV 机器人@14.4s×3.6s，流动性@48.59s×3.6s，蜜罐@74.84s×3.6s，多签@89.62s×3s，时间锁@92.77s×3.6s；注意：时间锁 推迟 2.45s`（因为同一时间只出一张）。
- hyperframes check：0 个 error。warning 有两条：composition_file_too_large（kit 的通病）和 dead_stretch 62.5–65.6 s（动作都在 #cam 里的 SVG 上，取样器看不到；kit-ext README 写过这个已知问题）。
- layout_lint：通过。之前 L18 拉到 gradFix 时“时间锁”和“模拟买入加卖出”两个标签重叠，现在这段时间把这两个标签收起来，L19、L20 再弹出。
- 抽帧（3 张拼图）：A 区开场 / curveAll，狙击机器人冲到坡脚，关键画面（歪池子、跳过的“检查”、本该在这里的灰虚线框、抽向攻击者），蜜罐，gradFix 改道，fixB，abWide 焊缝环变绿，末帧 fixB。

## 未解决 / 注意
- seg1 末帧的物件和标签具体长什么样我没看（按要求不读别段），这里的焊缝环红虚线、题卡文字、区牌都是按 BRIEF 重画的，可能和 seg1 有细小差别，靠交叉淡入盖过去。
- E03 signboard 就算 `blank` 也印着行名“误解 / 事实 / 影响”，所以“卖出税 99%”是用世界标签贴在牌子上面的。
- L21 的 abWide 镜头倍率约 0.45，A 区的物件看起来小，焊缝环变绿 + 标签能看清。
