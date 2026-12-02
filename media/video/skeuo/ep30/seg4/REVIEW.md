start: CAMS.proofC (= seg3 end; C 证明角物件已摆好：高度链 / 证明卡 / 阅卷机 / 两台模型机 / 权重哈希 / 沙漏), L0 pans to fieldD
end: CAMS.defD (static from ~74.6 s)

# ep30 seg4 自审

- 术语卡 report：`术语卡 5 张：DePIN@4.38s×3.6s，TEE@33.76s×3.14s，侧信道@37.05s×3.6s，代理转发@42.95s×3.6s，罚没@71.28s×3.6s`
  - 罚没卡提前到 L14 开头 + 0.6 s（原定在"罚没"一词上，离片尾太近，check 报 line_unread）。
- `npx hyperframes check`：0 error；warning：composition_file_too_large（segbase 通病）、dead_stretch 23.0–27.2 s（L5 的侧盖 / 私钥 / 标签都在 #cam 里，取样器看不到；快照 25.8 s 确认标签与私钥已出现）。
- `layout_lint`：版面检查通过。
- 镜头：proofC → fieldD(L0) → forgeD(L4) → forgeSeamD(L6，段内镜头 = 拆机角 + 焊缝环 ③) → forgeD(L7) → spoofD(L8) → econD(L9) → defD(L11)。
- 关键画面 L6（32.6 s 快照）：红克隆热点排亮起，焊缝环 ③ 变红虚线，四条红虚线 + 金币从环流向克隆排。
- 看图：contact sheet ×1 + 单帧 32.6 s ×1。

## 未解决 / 取舍
- L12 "私钥收进安全芯片"：hsm 在拆机角，defD 镜头里看不到，改为右侧台阶第一层"安全芯片"变绿；吊销列表用"✕ 过期证书"标签代替划线。
- L13 GPU 应答绿勾：gpuRig 不在 defD 画面里，改为骰子下"随机挑战 ✓"。
- L14 焊缝环 ③ 变绿发生在画面外（defD 看不到环）。
- L6 金币沿直线飞向克隆排，红虚线是弧线，二者不完全重合。
