# ep28 补充拟物物件（kit-ext）

本集 BRIEF 第 2 节"需要新补的拟物物件"表里的 3 个物件：排版机 `typesetter`（编译器）、芯片板 `chipBoard`（硬件钱包内部）、浏览器扩展块 `extPiece`。它们和 `../../kit/` 用同一个投影（方位 35°、仰角 30°），接口也一样：`fn(origin, opts) → { svg, anchors }`。

`opts.id` 是 id 前缀，`opts.state` 取 `normal` / `broken` / `attacker` 之一，`opts.glow` 控制地光（默认关），`opts.scale` 以地面原点等比缩放（anchors 已换算）。DOM 骨架同样是 `ID` → `ID-glow / ID-solid / ID-wire / ID-x`，`KIT.grow` 可以直接用；骨架里多一层 `ID-mv`（整件包一层）。坐标约定、颜色语义见 `../../kit/README.md`。

**注意**：
- **id 不要取 `cam` 或 `root`**。建议 `ts` / `vyper` / `solc`、`mcu` / `se`、`extA` 之类。
- 三个物件的 broken / attacker 都只改局部（版本牌变红 / 板子红虚线框 / 红底），整件不变虚，`ID-wire` 为空，不要用 `KIT.broke`。
- 物件上的字（铭牌、版本牌、板上印字、扩展块小字）在倍率 1 左右只是质感；要观众读的字用 `wlab` 贴 `anchors.plate` / `anchors.ver` / `anchors.center` / `anchors.top`。

样张：`showcase.png`，来自 `demo/`（10 秒，两屏）。每行是一屏，左列是动作前，右列是动作后。第一屏：Vyper 排版机（版本牌变红 → 送纸 → 出纸带 → 一格变红 → 版本牌换"≥0.3.1"绿）、solc 0.7（拨杆扳下）、broken 0.5，kit `person` 0.45 做比例对照。第二屏：mcu 芯片板 + 探针（波形下陷 → 读保护灯熄 → 数据块飞出）、se 芯片板 0.9、kit `hwWallet`、kit `browserWin` 顶边插三块扩展（第三块 attacker 伸出注入虚线）、地面上一块 1.4 倍的扩展块（变红 + 注入虚线）。彩点是 anchors 的静止位置。

| 文件 | 作用 |
| --- | --- |
| `objects-ext.mjs` | `typesetter`、`chipBoard`、`extPiece`，另有 `CATALOG_EXT` 和 `runtimeExtJs()` |
| `runtime-ext.js` | 浏览器端动画助手 **`window.KITX32`**。全部排进 `tl`，只用确定性逻辑，可以任意 seek |
| `demo/` | 临时样张工程：`node src/build.mjs`，然后 `npx hyperframes@0.9.46 check` / `snapshot` |

## 接入

```js
// segN/src/build-story.mjs
import { typesetter, chipBoard, extPiece, runtimeExtJs as rt32 } from "../../kit-ext/objects-ext.mjs";
// segbase 写法：import * as X from "../../kit-ext/objects-ext.mjs"; segInit(…, { ext: [X, …] }) 后在 SHOTS 里用 X32.xxx
// 手写 <script>：先 kit 的 runtime，再其他集的 ext，最后本集的
//   ${runtimeJs()}
//   ${rt32()}
//   KITX32.feed(tl, "vyper", 2.0);
```

- **调用名一律用 `KITX32.xxx`**（segbase 里是 `X32.xxx`）。它也会合并进 `window.KITX`，但合并时**已存在的名字一律不覆盖**（`lamp`、`tape` 之类很可能已被别集占用）。
- 所有助手签名都是 `(tl, id, t, …)`；同一部件多次调用按时间顺序写，每次从上一次的终值开始。
- 运行时直接改写的部件只交给助手去动，不要再对它们用 GSAP 的 x/y/rotation/scale：`ID-tape-s`、`ID-lever`、`ID-paper`、`ID-wave`、`ID-data-0..2`、`ID-tendril-m`。`ID-mv` 可以自由平移。

## 物件清单

### `typesetter(o, opts)`：排版机（编译器）

约 235×150×170（纸带再伸到 u ≈ +165）。老式铸铁印刷排版机：底座 + 机身 + 顶罩 + 黄铜顶钮；左侧（−u）进纸托盘上一张源码纸，正面（+v）白底铭牌 + 小版本牌 + 一排铅字，右侧（+u）出纸架上一条字节码纸带（墨色小方格，从机身后面伸出）；正面右端可选拨杆（红球头，下方小牌写字）。

| opts | 默认 | 说明 |
| --- | --- | --- |
| `name` | `"编译器"` | 铭牌字（字号按长度自动缩） |
| `ver` | `"0.3.0"` | 版本牌字 |
| `verColor` | 墨色（broken 红） | 版本牌字色 |
| `lever` | `""` | 拨杆小牌字；`""` = 没有拨杆 |
| `leverOn` | `false` | 拨杆已扳下（向 +u 倒） |
| `tape` | `1` | 纸带伸出比例 0–1（要演"印出"就给 0，再用 `feed` / `tape`） |
| `cells` | `8` | 纸带格数 |

- 状态：normal 铸铁灰 + 白铭牌；broken / attacker 版本牌红底红字（机身红色虚线框由画面加）。
- 助手：
  - `KITX32.feed(tl, ID, t, dur=1.6)`：源码纸送进机身（滑入并淡出），然后纸带伸出到满。返回结束时间。
  - `KITX32.paperBack(tl, ID, t)`：源码纸瞬间回到托盘。
  - `KITX32.tape(tl, ID, t, q=1, dur=0.8)`：纸带伸到 / 缩到 q。返回结束时间。`ID-tape-s`。
  - `KITX32.tapeCell(tl, ID, t, i, on=true)`：第 i 格变红 / 恢复。`ID-tape-r<i>`。
  - `KITX32.lever(tl, ID, t, on=true, dur=0.4)`：拨杆扳下 / 扳回。返回结束时间。`ID-lever`。
  - `KITX32.ver(tl, ID, t, text, tone)`：版本牌换字（`text` 为 null 只换色）；`tone` `"red"` = 红底红字，`"green"` = 绿字，否则墨色。`ID-ver-t` / `ID-ver-red`。
- anchors：`top`（顶钮上方）、`center`、`ground`、`inTray`（托盘上的纸）、`out`（纸带末端，按满长）、`plate`（铭牌）、`ver`（版本牌）、`lever`（拨杆球头，按初始位置；没有拨杆时是那块位置）。

### `chipBoard(o, opts)`：芯片板

约 120×90，芯片顶 z ≈ 15；带 `probe` 时 −u 后方多一台约 50×66 高的小示波器。绿色电路板平放，金色走线和四角焊盘；`kind: "mcu"` 黑色芯片四边引脚 + 旁边一块 FLASH 小片；`kind: "se"` 金属顶盖 + 细密网格纹 + 青蓝锁徽。芯片右前方一盏读保护灯（亮 = 绿）。

| opts | 默认 | 说明 |
| --- | --- | --- |
| `kind` | `"mcu"` | `"mcu"` / `"se"` |
| `label` | `""` | 板子近边的小字 |
| `probe` | `false` | 示波器 + 红色探针线夹到芯片供电脚 |
| `lamp` | `"on"` | 读保护灯初始 `"on"` / `"off"` |
| `dip` | `false` | 波形已下陷 |
| `leaked` | `false` | 数据块已飞出 |

- 状态：normal；broken / attacker 板子外缘一圈红色虚线框（`ID-bad`）。
- 助手：
  - `KITX32.dip(tl, ID, t, on=true, dur=0.35)`：示波屏波形中间下陷 / 恢复。返回结束时间。`ID-wave`。
  - `KITX32.lamp(tl, ID, t, on)`：读保护灯亮 / 熄（`false` 或 `"off"` 熄）。`ID-lamp`。
  - `KITX32.leak(tl, ID, t, on=true, dur=1)`：三个红色数据块从芯片依次飞到 `anchors.data`（停在那里）/ 消失复位。返回结束时间。`ID-data-0..2`。
  - `KITX32.boardBad(tl, ID, t, on)`：红色虚线框。`ID-bad`。
- anchors：`top`、`center`（板面中心）、`ground`、`chip`（芯片顶面）、`lamp`、`probe`（探针夹点）、`screen`（示波屏中心，只有 probe 时有）、`data`（数据块飞出后的位置）。

### `extPiece(o, opts)`：浏览器扩展块

约 50×20×50 + 14 高的插脚。厚拼图形图标立着，正面朝 +v：白底青蓝边，顶上和右侧各一个凸起，正面一个小图标位 + 下方小字；底部金属插脚。

| opts | 默认 | 说明 |
| --- | --- | --- |
| `label` | `"扩展"` | 正面小字 |
| `z` | `0` | 抬高（插脚底端的高度）。插在 kit `browserWin` 顶边：`z: 314`，位置取浏览器地面点沿 u 偏移（−190..190）；浏览器包了一层 k 倍缩放时，扩展块位置偏移也乘 k、`scale: k`、`z` 仍写 314 |
| `reach` | `110` | 注入虚线向下伸的长度（世界画布 px，未乘 scale） |
| `tendril` | `false` | 注入虚线已伸出 |

- 状态：normal 白底青蓝；attacker 红底红边红图标；broken 正面红色虚线框。
- 画在 `browserWin` **之后**（否则注入虚线被浏览器盖住）。
- 助手：
  - `KITX32.tendril(tl, ID, t, on=true, dur=0.7)`：红色虚线从插脚伸进页面（末端红点）/ 收回。返回结束时间。`ID-tendril`。
  - `KITX32.extRed(tl, ID, t, on=true)`：正面切成红底（侧面厚度仍是青蓝，只有 `state: "attacker"` 才整块红）。`ID-face-red`。
- anchors：`top`（凸起上方）、`center`（正面中心）、`ground`（地面点，不含 z）、`plug`（插脚底端，含 z）、`tendril`（虚线末端）。

## runtime-ext.js · window.KITX32

| 调用 | 物件 |
| --- | --- |
| `feed` / `paperBack` / `tape` / `tapeCell` / `lever` / `ver` | 排版机 |
| `dip` / `lamp` / `leak` / `boardBad` | 芯片板 |
| `tendril` / `extRed` | 扩展块 |

离散切换（换字）在 seek 回去时会恢复成之前的状态。

## 已知不足

- `hyperframes check` 报 `dead_stretch`，原因同 kit：动作都在 `#cam` 里的 SVG 属性上，取样器看不到，snapshot 可确认在动。
- 纸带从机身右后方（+u，看不见的那一面）伸出，倍率小时只露出一截；要强调"吐出字节码"，配 `feed` 加 `wlab` 贴 `anchors.out`。
- 数据块是 14 px 小方块，倍率 1 以下不显眼；要强调就镜头推近到 `chipE` 或在 `anchors.data` 贴标签。
- 扩展块的拼图侧面由一叠平面拼成，倍率很大（> 2）时能看出层次。
