# ep19 补充拟物物件（kit-ext）

本集 BRIEF 第 2 节"需要新补的拟物物件"表里的 2 个物件：逃生舱门 `escapeHatch`、电子公告牌 `noticeBoard`。它们和 `../../kit/` 用同一个投影（方位 35°、仰角 30°），接口也一样：`fn(origin, opts) → { svg, anchors }`。

`opts.id` 是 id 前缀，`opts.state` 取 `normal` / `broken` / `attacker` 之一，`opts.glow` 控制地光（默认关），`opts.scale` 以地面原点等比缩放（anchors 已换算）。DOM 骨架是 `ID` → `ID-mv` → `ID-glow / ID-solid / ID-wire`，`KIT.grow` 可以直接用。

**注意**：
- 两个物件都**没有** kit 的大红叉，`ID-wire` 为空，不要用 `KIT.broke`。逃生舱门的 `ID-x` 是"手轮卡死"标记（红虚线圈 + 小红叉），用 `KITX31.hatchStuck`；公告牌的坏行用 `KITX31.boardBad`。
- id 不要取 `cam`、`root`。

样张：`showcase.png`，来自 `demo/`（10 秒，两屏）。上行是逃生舱门（左：动作前；右：手轮转两圈后舱盖掀起，stuck 那只抖了两下，attacker 那只卡死 + 铭牌变红），下行是公告牌（左：动作前；右：余额换成 980、授权行变红"无限"、标题变红，broken 的小牌第 0 行恢复）。两屏都放了 kit `person` 做比例对照。

| 文件 | 作用 |
| --- | --- |
| `objects-ext.mjs` | `escapeHatch`、`noticeBoard`，另有 `CATALOG_EXT` 和 `runtimeExtJs()` |
| `runtime-ext.js` | 浏览器端动画助手 **`window.KITX31`**。全部排进 `tl`，只用确定性逻辑，可以任意 seek |
| `demo/` | 临时样张工程：`node src/build.mjs`，然后 `npx hyperframes@0.9.46 check` / `snapshot` |

## 接入

```js
// segN/src/build-story.mjs
import { escapeHatch, noticeBoard, runtimeExtJs as rt31 } from "../../kit-ext/objects-ext.mjs";
// segbase 写法：import * as X from "../../kit-ext/objects-ext.mjs"; segInit(…, { ext: [X, …] }) 后在 SHOTS 里用 X31.xxx
// 手写 <script>：先 kit 的 runtime，再其他集的 ext，最后本集的
//   ${runtimeJs()}
//   ${rt31()}
//   KITX31.hatchJam(tl, "hatch", 2.0);
```

- **调用名一律用 `KITX31.xxx`**（segbase 里是 `X31.xxx`）。它也会合并进 `window.KITX`，但已存在的名字一律不覆盖。名字都带 `hatch` / `board` 前缀，基本不会撞。
- 所有助手签名都是 `(tl, id, t, …)`；同一部件多次调用按时间顺序写，每次从上一次的终值开始。
- 运行时直接写 `transform` 的部件只交给助手去动，不要再对它们用 GSAP 的 x/y/rotation/scale：`ID-lid`（及其中带 `data-n` 的各层）、`ID-wheel`。

## 物件清单

### `escapeHatch(o, opts)`：逃生舱门

约 124×124×20（舱座），盖顶手轮最高约 z 39。地面上一圈铸铁舱口座（顶面一圈螺栓），上面一扇圆形厚钢舱盖（半径 54、厚 7），盖顶中心一只三辐手轮（轮缘一颗红色小把手，看得出转动）；舱盖后沿（−v）一只铰链座，开启时舱盖绕铰链向后掀起约 70°，露出黑色井口和梯级；舱座前沿（+v）一块白底青蓝边小铭牌。

| opts | 默认 | 说明 |
| --- | --- | --- |
| `label` | `"强制退出"` | 铭牌字（4–6 个字最合适） |
| `open` | `false` | `true` = 舱盖已掀起约 70° |
| `stuck` | `false`（broken `true`） | 手轮上红虚线圈 + 小红叉 = 转不动 |
| `scale` | `1` | 等比缩放 |

- 状态：normal 墨灰钢 + 青蓝铭牌边；attacker 铭牌红边红字；broken = stuck，整件不变虚。
- 可动：
  - `KITX31.hatchOpen(tl, ID, t, open=true, dur=0.8)`：舱盖绕后沿铰链掀起（`true` = 70°，也可以给角度数）/ 关上（`false`）。过 35° 后自动换成看见盖底。返回结束时间。`ID-lid`。
  - `KITX31.hatchSpin(tl, ID, t, turns=1, dur=0.8)`：手轮转 turns 圈（负数反转）。返回结束时间。`ID-wheel`。
  - `KITX31.hatchJam(tl, ID, t, dur=0.6)`：想转但只抖几度又弹回（一次性），配 `hatchStuck` 表示"卡死"。返回结束时间。
  - `KITX31.hatchStuck(tl, ID, t, on=true)`：手轮上的红虚线圈 + 小红叉出现 / 消失。`ID-x`（按舱盖关着时的位置画，舱盖掀开时先关掉它）。
  - `KITX31.hatchLabel(tl, ID, t, text, tone)`：铭牌换字；`tone` 为 `"red"` 时红字。`ID-plate-t`。
- anchors：`top`、`center`（舱口中心，z 20）、`ground`、`hinge`（铰链）、`wheel`（手轮中心）、`plate`（铭牌）、`hole`（井口中心）。

### `noticeBoard(o, opts)`：电子公告牌

约 212×28×188。两根墨色立柱（带底脚）夹着一块横向黑色 LED 屏（192×20×110，屏面朝 +v），屏上最多 3 行青蓝字（左栏字段名、右栏数值，压一层点阵网格）；顶上一条白底青蓝框小标题条。

| opts | 默认 | 说明 |
| --- | --- | --- |
| `title` | `"公告牌"` | 标题条文字（≤ 7 个汉字） |
| `rows` | `[["余额","1,000"],["授权","0"],["价格","1.00"]]` | 最多 3 行 `[字段, 数值, 篡改后数值?]`；第三项是红色层显示的值，省略 = 同原值 |
| `bad` | `[]`（broken = 全部行） | 开局就显示红色篡改层的行下标 |
| `scale` | `1` | 等比缩放 |

- 状态：normal 墨色 + 青蓝字；attacker 标题条红框红字；broken 全部行红，整件不变虚。
- 可动：
  - `KITX31.boardRow(tl, ID, t, i, key, val, badVal)`：第 i 行换字段 / 数值（`null` = 不变）；`badVal` 同时改红色层的数值。`ID-row-i-k` / `ID-row-i-v` / `ID-row-i-bv`。
  - `KITX31.boardBad(tl, ID, t, i, on=true, badVal)`：第 i 行切到红色篡改层（深红底 + 红字）/ 切回。`ID-row-i` / `ID-row-i-bad`。
  - `KITX31.boardTitle(tl, ID, t, text, tone)`：标题换字；`tone` 为 `"red"` 时红字。`ID-title-t`。
- anchors：`top`、`center`、`screen`（屏面中心）、`ground`、`title`（标题条）、`rows[]`（每行数值处）。

## runtime-ext.js · window.KITX31

| 调用 | 物件 |
| --- | --- |
| `hatchOpen` / `hatchSpin` / `hatchJam` / `hatchStuck` / `hatchLabel` | 逃生舱门 |
| `boardRow` / `boardBad` / `boardTitle` | 电子公告牌 |

离散切换（换字）在 seek 回去时会恢复成之前的状态。

## 已知不足

- `hyperframes check` 报 `dead_stretch`，原因同 kit：动作都在 `#cam` 里的 SVG 属性上，取样器看不到，snapshot 可确认在动。
- 舱门铭牌、公告牌屏上的字在倍率 1 左右只是质感；要观众读的字用 `wlab` 贴 `anchors.plate` / `anchors.rows[i]` / `anchors.screen`。
- 手轮立在舱盖上，舱盖掀过 35° 后看见的是盖底，手轮随之隐去；`ID-x` 不跟着舱盖转，"卡死"和"掀开"不要同时出现。
- 舱门很矮（约 z 20–39），和 `person` 放一起显得小；当主角用时可以 `scale` 1.2–1.5，或镜头推近。
- 公告牌屏面只朝 +v；要"对着"某物件，靠摆位解决。
