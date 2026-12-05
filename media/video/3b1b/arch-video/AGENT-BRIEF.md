# 架构篇一集的制作说明（给制作者）

你负责把《Web3 安全架构与安全运营》的**一章**做成一集 3b1b 风格讲解视频，外加一套跟视频主线一致的幻灯。样片“生产基础设施安全”（`arch-video/X03-production-infra/`）已经通过作者验收，它就是质量标准。作者已经批准按这个标准做完全部章节，**分镜不用等作者过目**，写完直接往下做。

所有路径都相对于 `media/video/3b1b/`。仓库根目录是它往上三层。

## 0. 先读这些（按顺序）

1. `arch-video/README.md`：目标与验收标准。全部适用；其中的第 1 步（分镜先给作者过目）由本说明改为“不等过目”。
2. 本章原文：`../../../handbook/architecture/XNN-*.md`。
3. 样片：
   - `arch-video/X03-production-infra/STORYBOARD.md`：分镜怎么写；
   - `src/scenes/*.html`：场景代码，至少读 `cover.html`、`hook.html`、`machine.html`、`people.html`、`answer.html`；
   - `src/lib.js` 和 `src/build.py`：工具函数和组装方式。
4. 现有全覆盖幻灯 `arch/XNN.json`。可以参考它的取材和画面，**但不要改它**。

## 1. 工程目录

在 `arch-video/XNN-<slug>/` 下建工程，`<slug>` 取原文文件名去掉 `.md`，例如 `X04-delivery-supply-chain`。

- 复制样片的这些文件，并把里面的名字改成本集的：
  - `package.json`（`name` 改为 `arch-xnn-<slug>`）
  - `hyperframes.json`
  - `meta.json`（`id` 和 `name` 改为 `arch-XNN-<slug>`）
  - `src/build.py`（index.html 里的注释改成本集章名）
  - `src/lib.js`
- `src/map.svg` 是本集的**常驻底图**，必须自己画，不要沿用样片的生产地图（见第 2 节）。如果本集确实不需要常驻底图，写一个空的 `<g id="{P}map"></g>`。
  - `lib.js` 里的 `MAPFULL / RED / CNT / ZOOM` 依赖样片地图上的 id。用不上就删掉；要用，就在你的底图里放同名的 id。
- 字体：`python3 tools/subset_font.py tools/.cache/NotoSansSC.ttf arch-video/XNN-<slug>`。**每次改了画面文字，渲染前都要重跑。**
- 读音：只写本集自己的 `arch-video/XNN-<slug>/pronounce.json`（格式同 `tools/pronounce.json`，`{"rules": [[正则, 替换], ...]}`）。**不要改 `tools/` 下的任何文件**，也不要动其他章的目录。

## 2. 叙事：每集一个常驻画面隐喻

样片用的是“一张生产地图 + 红点扩散 + 每场装一道墙 + 右上角计数器”。每一集都要有**自己的**一个贯穿全片的画面隐喻，来自本章的主干问题。

- 例子：
  - 交付链：一条从提交到上线的传送带，每道门禁拦下一种被篡改的制品；
  - 检测响应：一条时间轴，量“发现时间”；
  - 储备证明：一架天平；
  - 治理：一个提案的状态机。
- 开场钩子用原文里的真实事故，抛出一个核心问题，钉在画面左上角，结尾回到原位作答，并说明成立条件。
- 8–12 个场景，再加一个封面。每个场景只推进一个想法。
- 主干只取原文最重要的部分。略去的内容写进 `STORYBOARD.md`“取舍”一节，并说明它们留在全覆盖幻灯和手册里。
- `STORYBOARD.md` 按样片的结构写：概要、颜色语义表、常驻画面规格、叙事结构、逐镜分镜表、材料的观点与解读者的判断、成立条件与风险。

## 3. 封面（每集必须有）

- `narration.json` 的第一个场景是封面：`{"id": "cover", "hold": 4.2, "lines": []}`。`tools/tts.py` 会把它做成 4.2 秒无声画面。
- `src/scenes/cover.html` 要求如下：
  - 第一行是 `//NOMAP` 也可以；如果用常驻底图的缩影，就不写。
  - 所有元素在 0.7 秒内到位，之后**静止 3 秒以上**，最后由 `END()` 淡出。
- 封面内容（参考样片 `cover.html`）：
  - 小字系列名：`Web3 安全架构与安全运营 · <分组名>`，分组名见任务里给的值；
  - 大字章名：本集的简短章名，**不带章号**；
  - 一句话主题：通常就是钉住的核心问题；
  - 2–3 个关键词胶囊；
  - 右侧放本集常驻画面的一个缩影，要能一眼看出这一集讲什么。

## 4. 制作步骤

1. 写 `STORYBOARD.md`，再从分镜表的旁白列整理出 `narration.json`（格式同样片：`voice`、`rate`、`pitch`、`scenes`）。
2. 合成配音：`python3 tools/tts.py arch-video/XNN-<slug>`。它会写出 `cues.json`。**总时长不超过 20 分钟**，按内容定，常见是 8–14 分钟。超了就删内容，不要加快语速。
3. 画 `src/map.svg`，再逐个写 `src/scenes/<id>.html`。然后在工程目录下运行：
   ```bash
   python3 src/build.py
   npx --yes hyperframes@0.9.46 check
   ```
   - 必须 0 个错误。`content_overlap` 一律修掉；对比度警告只允许出现在刻意调暗的背景上。
4. 抽帧：`npx --yes hyperframes@0.9.46 snapshot --at <每句旁白结束前 0.3 秒,...>`。
   - 读每一张 contact sheet，修重叠、出框、空画面、残留元素和时序错误。
   - 每个场景至少看 3 帧。改完再抽一次帧。
5. **渲染前的遮挡检查（硬性关卡，作者要求，避免渲染后返工）**：
   - 对**每一句旁白**都抽一帧：取该句结束前 0.3 秒，封面取 3.5 秒。不能只抽样。用 `cues.json` 生成时间列表，分批跑 `snapshot --at`。
   - 逐张看 contact sheet，查下面这些情况：
     - 文字压在文字、图形或连线上；
     - 后出现的面板盖住还要讲的内容；
     - 文字出框或被裁切；
     - 被缩放或平移的底图压到前景；
     - 该退场的元素残留；
     - 钉住的问题框被遮住；
     - 前景面板下面透出淡化底图的文字或方框（“鬼影”）。前景内容压在底图区域上时，底图要压到 0.03–0.04 或直接 0。0.06 以上就会看得见：前几集复查时，这是最常见的返工原因。
   - 修一处，就重新 build，并对受影响的句子再抽帧确认。
   - 检查结果写进 `.tmp/prerender-review.md`：抽了多少帧、发现什么、怎么修的，最后一行写“无遮挡，可渲染”。**这一行写出来之前不许渲染。**
   - `check` 的 `content_overlap` 只能查出文字压文字，查不出图形挡字，所以这一步不能省。
6. 渲染（在工程目录下运行，约 4–6 分钟，会占满 CPU）。同一个用户账号同一时间只能跑一个渲染，其他章的渲染会排在前面，你的可能要等很久。**要等它渲染完，再自己做完压字幕、幻灯和编号检查**，不要在渲染完成前结束任务：
   ```bash
   npx --yes hyperframes@0.9.46 render . -o ../../output/raw/XNN-<slug>.mp4
   ```
7. 压字幕（在 `media/video/3b1b` 下运行）：
   ```bash
   python3 tools/burn_subs.py arch-video/XNN-<slug> output/raw/XNN-<slug>.mp4 output/XNN-<slug>.mp4 output/XNN-<slug>.srt
   ```
8. 写 `deck.json`，生成幻灯：
   ```bash
   python3 tools/make_deck.py arch-video/XNN-<slug> --out output/deck-arch --sheet arch-video/XNN-<slug>/deck-sheet.png
   ```
   - `deck.json` 的格式见样片。`chapter` 写成小写的 `xNN`，输出文件是 `output/deck-arch/xNN-video.html`。
   - **第一页是封面**：`{"scene": "cover", "cover": true, "title": 章名, "points": [核心问题, 关键词]}`。`sections` 里加 `"cover": "封面"`。
   - 其余每页 1–3 个要点，按旁白句分页，一般 20–35 页。
   - 截图取在该页最后一句结束后 0.35 秒（场景最后一句是 0.55 秒）。工具提示“picture is nearly empty”时，用 `frame_line` 换一句。
   - `quiz` 恰好 3 道，每个答案 120–300 字，写出判断依据和成立条件。
   - 生成后读 `deck-sheet.png`，确认每页的图都在讲这一页的内容。
9. 检查编号：画面、旁白、字幕里都不能出现 `X\d\d`、`§`，也不能出现本章的控制编号（形如 `INF-3`，前缀看原文控制清单）。用下面的命令查，必须查不到：
   ```bash
   grep -nE "X[0-9]{2}|§|[A-Z]{2,5}-[0-9]+" output/XNN-<slug>.srt arch-video/XNN-<slug>/src/scenes/*.html arch-video/XNN-<slug>/src/map.svg
   ```
   - 注意排除正常的英文缩写，例如 SHA-256、ERC-20。

## 5. 动画规矩与踩过的坑

- **密度**：
  - 每个场景 25–40 个动作，卡在旁白句内的进度上（`at(句, 比例)`）；
  - 一次只引入一个对象，旧对象变暗或退场；
  - 每个场景至少一个算式镜头或状态变化镜头；
  - 不能有超过约 3 秒的静止，封面除外。
- **颜色**（固定）：
  - 蓝 `#58C4DD`：系统
  - 金 `#F0B90B`：资产 / 签名
  - 红 `#FC6255`：攻击 / 损失
  - 橙 `#FF9F43`：边界 / 警示 / 问题
  - 绿 `#83C167`：控制 / 通过
  - 紫 `#B48EF0`：人 / 密钥 / 治理
  - 灰 `#8a8f99`：中性
  - 正文 `#e8e6df`，背景 `#0f1117`
- **字号**：正文 ≥ 28，次要标签 26。24 及以下只用于来源角标。估算宽度时，按一个汉字约等于字号的宽度算，文字不能出框。
- **字体只有 Noto Sans SC 子集**：
  - emoji 和不常见的符号会显示成空白，例如 🔒 和 ✂；
  - 可以用 ✓ ≠ → ← ≈ ≤ ≥ · ×。✕、–（短横）、↔ 在子集里常常缺字：用 ×、“至”、“与”代替。定稿后用脚本核对画面上每个字都在子集里。
- **GSAP 在可跳转渲染下的坑**：
  - 重复播放或 yoyo 的 `fromTo` 要加 `immediateRender: false`；
  - 数字计数器用叠放的多个 text 切换透明度（见样片 `CNT`），或用 `NUM`；
  - 元素本身带 `transform="translate(..)"` 属性时，不要再对它做 `y`/`x`/`scale` 动画，GSAP 会覆盖掉原来的 translate。要在外面套一层 `<g transform>`，动画加在里面那层；
  - 带 `x`/`y` 的缩放不要配 `svgOrigin`，用 `transformOrigin: "50% 50%"`；
  - 要淡出一组元素，就淡出它们的**外层 `<g>`**，不要拿逐个元素拼成的数组去淡出（样片里出现过淡出后又冒回来的情况）；
  - 用 `DRAW` 描线的元素必须带 `pathLength="1"`，否则会出现虚线；
  - `S()` 只把 `@id` 和 `%class` 加上场景前缀，选择器里写 `{P}` 的 id，由 build 统一替换。
  - `UP(s, t, y, d)` 的第三个参数是上浮像素，第四个才是时长。样片早期写成 `UP(x, t, 0.4, 14)` 是错的，会让淡入拖成 14 秒。现在 `lib.js` 会把这种写法自动换回来，但新代码请按正确顺序写。
- **幻灯截图**：一页的关键画面不要在该页最后一句结束后 0.4 秒内开始淡出，否则截到的是半透明画面。
- **内容边界**：
  - 数字、日期、事件都来自原文；解读者的计算和归类写进分镜的“解读者的判断”；
  - 示例值在画面上标“示例”；
  - 只讲防御与机制，不给针对真实系统的攻击步骤。

## 6. 不要做的事

- 临时文件放在本集目录下的 `.tmp/` 里。不要放共享的 scratchpad，各章是同时制作的，同名文件会互相覆盖。

- 不要 `git commit`，也不要改动 git 状态。
- 不要改 `tools/`、`arch/`、其他章的目录，或样片目录。
- 不要用 `tools/deck_to_video.py`。
- 不要为了凑时长加内容。

## 7. 完成后回报（简短）

- 成片时长和场景数；
- `check` 结果；
- 编号检查结果；
- 幻灯页数；
- 两张给审阅用的图的路径：一张全片抽帧 contact sheet（每个场景 1–2 帧，含封面），一张 `deck-sheet.png`；
- 你拿不准、需要作者判断的地方（如果有）。
