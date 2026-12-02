# ep30 补充拟物物件（kit-ext）

本集 BRIEF 第 2 节"需要新补的拟物物件"表里的 2 个物件：联合曲线坡道 `bondingRamp`、手套箱 `gloveBox`。它们和 `../../kit/` 用同一个投影（方位 35°、仰角 30°），接口也一样：`fn(origin, opts) → { svg, anchors }`。

`opts.id` 是 id 前缀，`opts.state` 取 `normal` / `broken` / `attacker` 之一，`opts.glow` 控制地光（默认关），`opts.scale` 以地面原点等比缩放（anchors 已换算）。DOM 骨架同样是 `ID` → `ID-glow / ID-solid / ID-wire / ID-x`，`KIT.grow` 可以直接用；骨架里多一层 `ID-mv`（整件包一层）。坐标约定、颜色语义见 `../../kit/README.md`。

**注意**：
- `bondingRamp` 的 broken 是 kit 惯例（整件变虚 + 红虚线框 + 红叉，`KIT.broke` 可用）；它的 attacker 是坡面红虚线，用 `KITX33.rampAtk` 开关。
- `gloveBox` 的 broken 只标"缺的那一处"（取件口红虚线框 + 红叉 = 没配 ACL），整件不变虚，`ID-wire` 是空的。不要对它用 `KIT.broke`，改用 `KITX33.hatchBad`。
- id 不要取 `cam` / `root`。

样张：`showcase.png`，来自 `demo/`（10 秒，两屏）。每行是一屏，左列是动作前，右列是动作后。两屏都放了 kit `person` 0.4 做比例对照。

| 文件 | 作用 |
| --- | --- |
| `objects-ext.mjs` | `bondingRamp`、`gloveBox`，另有 `CATALOG_EXT` 和 `runtimeExtJs()` |
| `runtime-ext.js` | 浏览器端动画助手 **`window.KITX33`**。全部排进 `tl`，只用确定性逻辑，可以任意 seek |
| `demo/` | 临时样张工程：`node src/build.mjs`，然后 `npx hyperframes@0.9.46 check` / `snapshot` |

## 接入

```js
// segN/src/build-story.mjs
import { bondingRamp, gloveBox, runtimeExtJs as rt33 } from "../../kit-ext/objects-ext.mjs";
// segbase 写法：import * as X from "../../kit-ext/objects-ext.mjs"; segInit(…, { ext: [X, …] }) 后在 SHOTS 里用 X33.xxx
// 手写 <script>：先 kit 的 runtime，再其他集的 ext，最后本集的
//   ${runtimeJs()}
//   ${rt01()}
//   ${rt33()}
//   KITX33.level(tl, "ramp", 2.0, 0.9, 1.2);
```

- **调用名一律用 `KITX33.xxx`**（segbase 里是 `X33.xxx`）。它也会合并进 `window.KITX`，但合并时**已存在的名字一律不覆盖**（`lamp`、`flag`、`level` 之类很可能已被别集占用）。
- 所有助手签名都是 `(tl, id, t, …)`；同一部件多次调用按时间顺序写，每次从上一次的终值开始。
- 运行时直接写 `transform` 的部件只交给助手去动，不要再对它们用 GSAP 的 x/y/rotation/scale：`ID-cursor`、`ID-glove-0`、`ID-glove-1`。

## 物件清单

### `bondingRamp(o, opts)`：联合曲线坡道

约 300×80，高度沿 +u 从 20 升到 160（旗杆顶约 236）。原点 = 坡道底面中心（坡脚在 u −150，坡顶在 u +150）。木质长坡道，坡面是下凸上升的曲线（越往右越陡）；+v 侧板刻刻度（沿曲线的短刻线 + 三条淡横虚线）并写 `label`；坡面中线上一枚金色圆形游标（= 已售位置）；坡顶插一面青蓝小旗"毕业"；坡脚前方地面一块小牌"价格"。

| opts | 默认 | 说明 |
| --- | --- | --- |
| `level` | `0.25` | 游标位置 0–1（沿 u 均匀，0 = 坡脚，1 = 坡顶） |
| `grad` | `false` | 旗子已变绿（毕业） |
| `label` | `"联合曲线"` | 侧板字；`""` 不画 |
| `flag` | `"毕业"` | 旗面字 |
| `sign` | `"价格"` | 坡脚小牌字；`""` 不画 |

- 状态：normal 木色 + 金游标 + 青蓝旗；attacker 坡面红虚线描边 + 游标红圈；broken 整件变虚 + 红叉。
- 可动：
  - `KITX33.level(tl, ID, t, to, dur=1, ease)`：游标沿曲线移到 `to`（0–1），返回结束时间。`ID-cursor`。
  - `KITX33.flag(tl, ID, t, on=true, dur=0.35)`：旗子青蓝 → 绿（`on=false` 变回）。`ID-flag-t` / `ID-flag-g`。
  - `KITX33.rampAtk(tl, ID, t, on=true, dur=0.3)`：坡面红虚线出现 / 消失。`ID-atk`。
- anchors：`top`（旗杆顶上方）、`center`、`ground`、`start`（坡脚，坡面中线）、`end`（坡顶，坡面中线）、`cursor`（游标中心，按初始 level）、`flag`（旗面中心）、`sign`（价格牌）。

### `gloveBox(o, opts)`：手套箱

约 200×120×150（+u 侧传递舱再伸出 44；指示灯顶约 166）。原点 = 箱底中心。墨灰金属底柜（两扇柜门 + 白底铭牌 `label`）+ 上半深色烟玻璃罩（前面斜，看不见里面），罩子前斜面两只圆形手套口，各垂下一只黑色橡胶手套；罩顶左后角一盏指示灯；+u 侧一只小传递舱 = "取件口"，口朝 +v：方窗 + 小盖（盖上贴小签 `tag`），翻开时盖子翻到窗下，窗里露出一张小纸（`paper`，= 解密结果）。

| opts | 默认 | 说明 |
| --- | --- | --- |
| `hatch` | `"closed"` | `"open"` = 盖子翻开、露出小纸 |
| `lamp` | `"green"`（attacker `"red"`） | 指示灯 `"green"` / `"red"` / `"off"` |
| `label` | `"FHE"` | 底柜铭牌字 |
| `tag` | `"ACL"` | 盖上小签；`""` 不画 |
| `paper` | `"明文"` | 小纸上的字（倍率 1 左右只是质感） |

- 状态：normal 墨灰 + 绿灯；attacker 红灯 + 玻璃罩红描边；broken 取件口红虚线框 + 红叉（= 没配 ACL），整件不变虚。
- 可动：
  - `KITX33.hatch(tl, ID, t, open=true, dur=0.3)`：盖子翻开（小纸淡入）/ 合上。`ID-hatch-c` / `ID-hatch-o` / `ID-paper`。
  - `KITX33.hatchBad(tl, ID, t, on=true)`：取件口红虚线框 + 红叉。`ID-hatch-bad`。
  - `KITX33.lamp(tl, ID, t, color)`：指示灯 `"green"` / `"red"` / `"off"`。`ID-lamp-green` / `-red`。
  - `KITX33.gloves(tl, ID, t, dur=1.2, swings=2)`：两只手套来回晃（= 有人在箱里操作），返回结束时间。`ID-glove-0` / `-1`。
- anchors：`top`、`center`、`ground`、`hatch`（取件口中心）、`paper`（同位置，翻开后小纸中心）、`gloves`（两只手套中点）、`lamp`、`label`（铭牌）。

## runtime-ext.js · window.KITX33

| 调用 | 物件 |
| --- | --- |
| `level` / `flag` / `rampAtk` | 联合曲线坡道 |
| `hatch` / `hatchBad` / `lamp` / `gloves` | 手套箱 |

离散切换都用透明度交叉淡入，seek 回去时会恢复成之前的状态。

## 已知不足

- `hyperframes check` 报 `dead_stretch`，原因同 kit：动作都在 `#cam` 里的 SVG 属性上，取样器看不到，snapshot 可确认在动。
- 侧板字、旗面字、铭牌、小签、小纸上的字在倍率 1 左右只是质感；要观众读的字用 `wlab` 贴 `anchors.flag` / `anchors.hatch` / `anchors.label`。
- 坡道只朝 +u 升高；坡顶的 +u 端面是背面，不画。取件口只在 +u 侧（口朝 +v），要换边靠摆位。
- 游标沿坡面中线走，曲线是 40 段折线插值；倍率很大时能看出轻微折角。
