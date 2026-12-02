# ep28 分镜：签名之前：编译器、连接层与硬件钱包

统一视觉（画面、物件、颜色、字幕、术语卡、结束卡、版面分区、独立成片）见 `PIPELINE.md` 第 0 节，这里不重抄。讲稿 `script.json`，多音字表 `pron.json`（通用条目加在 `tools/pron.json`）。

**结束卡**（seg6 末尾，`endCard`）：标题"编译器、连接层与硬件钱包"；收束句"安全不只在源码里，也在源码变成字节码、请求走到屏幕的每一环"；下一集 · "AI 与 Web3 安全"。最后 2.5 秒静止。

## 1. 本集骨架

- **一句话核心观点**：审过的源码和正版硬件钱包之间，还隔着三层常被忽略的底层：把源码变成字节码的编译器与构建工具、把网页连到钱包的通信层、保管私钥并显示交易原文的硬件终端。任何一环改了交易参数或字节码，而屏幕又只能盲签，芯片再安全也拦不住用户亲手批准。
- **支撑结构**：
  1. 钩子：2023 年 7 月 Curve 几个资金池被抽走约 6200 万美元；源码写了同名重入锁、审计过，问题在 Vyper 旧版本编译器给同名锁分了不同槽位。问题：审过的合约 + 正版硬件钱包，为什么签名那刻还会失守？
  2. 三层盲区的准确表述 → 支票比喻（审计 = 查条款，编译器 = 排版机，连接层 = 跑腿员，硬件屏幕 = 验钞机；不成立处：芯片攻击需物理接触）→ 两条风险线（构建线、签名线）→ 盲签是共同的失效点。
  3. 编译器：重入锁原理与 Vyper 缺陷 → 两层修复（升级 + CEI）→ Solidity via IR 优化器差异与工程准则 → 构建工具投毒（插件、依赖、FFI）→ 三项防御（锁版本对照 Bug 列表、禁 FFI 锁依赖、字节码验证可复现）。
  4. 连接层四处：WalletConnect 会话钓鱼与 Verify API → 全局钱包入口竞态与 EIP-6963（及它拦不住的页面篡改）→ 浏览器扩展注入劫持 RPC 响应 → Blinks / Frames 社交签名卡片 → 钱包侧白名单注册表 + 强制模拟。
  5. 硬件钱包：供应链拆封（真伪证明、现场生成助记词）→ 无安全芯片的 MCU 被电压故障注入 → 侧信道与安全芯片防护 → 强 Passphrase 最后防线 → 盲签到 ERC-7730 清晰签名。
  6. 收尾：三种角色各一件事 + 用户三件事 → 回答开头 → 成立前提 → 收束 + 下一集。
- **关键术语**：重入锁、字节码、存储槽位、CEI、via IR、FFI、字节码验证、WalletConnect、Verify API、EIP-6963、Content Script / 浏览器扩展、RPC 响应、Blinks、Frames、Action、交易模拟、安全芯片、微控制器、电压故障注入、读保护、侧信道、Passphrase、盲签、ERC-7730、描述符。
- **成立条件、例外和风险**：比喻不成立处 seg2 L11–L12。解读（灰标签"解读"）：seg6 L11–L14（"答案的前提"是对资料防御闭环的改写）。seg3 L10 来自资料思考题的设问，画面标灰标签"解读"。**只讲机制与防御**：Curve 只画"同名锁 → 两个槽位 → 回调进了另一扇门"，不画攻击合约的具体调用参数；电压故障注入只画"电压曲线一个下陷 → 读保护灯熄 → 种子被导出"，不画接线点和参数；WalletConnect、扩展、Blinks 只画"请求被换掉 / 域名对不上"，不画恶意 URI 或脚本。
- **不确定之处**：见文末"事实口径"。

## 2. 世界与主角（全片固定）

一个连续的等距世界，叫"**签名之路**"：一条沿 u（左→右）展开的街区，从左边的资金池现场，经过印支票的车间、跑腿的街道，到右边的验钞实验室和签名台。地面上两条平行的路线（原生 SVG 虚线）：靠后（−v）一条墨色"构建线"（源码 → 编译器 → 字节码），靠前（+v）一条青蓝"签名线"（网页 → 连接层 → 硬件屏幕），在 F 区汇合到签名台。每区地面一块区牌（原生 SVG）。**主角是一张支票**（E09 `cheque`，`title` "交易"）：seg2 在 B 区登场，seg3 被排版机印出，seg4 被跑腿员递送（半路字段被换），seg5 显示在硬件屏幕上，seg6 回到签名台被用户读懂。

攻击者 kit `person` role attacker；开发者、钱包团队 role engineer；审计员 role signer；用户 `person` 默认。

| 区 | 位置 | 主要物件 | 用在 |
|---|---|---|---|
| **A · 资金池现场** | 最左 | E08 `ammPool` ×4（`labelL`/`labelR` 写四个池名的两侧资产：pETH/ETH、msETH/ETH、alETH/ETH、CRV/ETH，原生 SVG 小签"池 1–4"）；kit `doc` standing（`title` "源码"，`lines` ["nonreentrant('lock')"]）+ kit `seal`（"审计通过"）；kit `padlock` ×2（"lock"，同名，挂在两扇门上：原生 SVG 两扇门"移除流动性""添加流动性"）；E03 `slotCabinet`（"存储槽位"，n 4）；新物件 `typesetter`（"Vyper"，小，在池子后方）；E04 `callbackArm`（红，回调臂，只在 L7 一闪）；题卡（原生 SVG） | seg1 全段；seg2 L0 |
| **B · 支票之路** | 中左 | E09 `cheque`（主角，`title` "交易"）+ kit `magnifier`（"审计 · 查条款"）+ kit `person` signer（审计员）；新物件 `typesetter`（"编译器 · 排版机"）；kit `person` engineer（"跑腿员"）；kit `hwWallet`（大，"验钞机"，屏幕 `screenText` "核对金额"）；比喻不成立角：kit `person` attacker 灰 + 原生 SVG 手形"必须拿到设备"；两条风险线：后排 kit `doc`（"源码"）→ `typesetter` → kit `chain`（n 3，"链上字节码"）；前排 kit `browserWin`（"网页"）+ kit `phone`（"社交卡片"）→ kit `rpc`（"连接层"）→ kit `hwWallet`；一张 `cheque` 沿前排走，字段被换（红）；hwWallet 屏幕"0x…"（盲签） | seg2 全段；seg3 L0 |
| **C · 编译车间** | 中间 | Vyper 角：`typesetter`（大，版本牌"0.2.15–0.3.0"红 → "≥0.3.1"绿）+ E03 `slotCabinet`（"存储槽位"，两格分别亮）+ kit `padlock` ×2 + E08 `ammPool`（"池子"）+ E04 `callbackArm`（"外部回调"）+ kit `doc` ×3（"检查""改状态""交互"，CEI 三张排成一排）；Solidity 角：第二台 `typesetter`（"solc"，侧面一个拨杆"via IR"）+ E03 `byteBlock` ×2（"旧流水线""via IR"）+ E01 `balance`（比对两段字节码）+ kit `clock`（"发布不到 1 个月"）；投毒角：E07 `parcel` ×3（"Hardhat 插件""Foundry 依赖""测试脚本"，各一个红）+ kit `laptop`（"CI"，屏幕"FFI"）+ kit `doc`（"本机文件"）+ kit `key`（"部署私钥"，被红色虚线拖出）；防御角：kit `doc` standing（`title` "已知 Bug 列表"）+ kit `padlock`（锁在版本牌上）+ E14 `gradingMachine`（"字节码验证"，`title` "Sourcify / Etherscan"） | seg3 全段；seg4 L0 |
| **D · 连接街** | 中右 | WalletConnect 角：kit `browserWin`（页面画一个二维码，原生 SVG 方块阵）+ kit `phone`（"钱包"）+ kit `rpc`（"中继 · 会话"）+ E01 `letter` ×2（签名请求，一封红"Permit2 授权"）+ E20 `dnsSignpost`（"Verify · 域名"，`domain` 写"官网？"）；全局入口角：第二台 `browserWin`（顶上一个原生 SVG 插槽"全局钱包入口"）+ 新物件 `extPiece` ×3（扩展拼图块，"钱包 A""钱包 B""恶意扩展"红）+ E01 `letter`（收款地址被换）；EIP-6963 角：E01 `signBoard` plate ×3（每个钱包各自一块"我是钱包 A / B / C"）；扩展角：`extPiece`（"翻译插件"，红）插在第三台 `browserWin` 上，页面上"合约地址""安全检查 ✓"被盖上一层红色虚线伪装框；社交角：kit `phone` ×2（信息流 + 一张卡片按钮"铸造"，原生 SVG）+ kit `rack`（"Action 后端"）+ kit `doc` standing（`title` "白名单注册表"）+ E14 `gradingMachine`（"交易模拟"，`screen` 写"结果：清空钱包"红） | seg4 全段；seg5 L0 |
| **E · 验钞实验室** | 右 | 供应链角：E07 `parcel`（"快递"，开箱红）+ kit `hwWallet`（小）+ kit `doc`（"预置助记词卡"，红叉）+ E02 `proofCard`（`text` "真伪证明"）+ E02 `mnemonicPlate`（"现场生成"）；芯片角：新物件 `chipBoard` ×2（`kind` "mcu"（"普通微控制器 · 闪存"）、`kind` "se"（"安全芯片"，防护网格））+ `chipBoard` 的电压探针与波形（`probe`，红）+ kit `hourglass`（"15 分钟"）+ E02 `seedJar`（"加密种子"）；Passphrase 角：kit `padlock`（"Passphrase · 第 25 个词"）+ E02 `deriveTree`（"派生地址"，无 Passphrase 时枝头空）；屏幕角：kit `hwWallet`（大，主屏，`screenText` 先"Data: 0x095ea7b3…"后"授权 500 USDC → Uniswap Router"）+ kit `doc` standing（`title` "ERC-7730 描述符"）+ kit `seal`（"签名 · 注册表"）+ E09 `cheque`（主角，字段逐个亮） | seg5 全段；seg6 L0 |
| **F · 签名台** | 最右 | kit `desk`（"签名台"）+ kit `person`（用户）+ kit `browserWin`（"干净配置"，顶上没有扩展块）+ kit `hwWallet` + E09 `cheque`（主角，可读）+ E01 `signBoard` plate ×3（"做 dApp 的""写合约的""做钱包的"）+ kit `doc` standing（`title` "用户三件事"）；E01 `signBoard` plate（"签名台"） | seg6 全段 |

**镜头路线（段首 = 上段段尾）**：

| 段 | 起始区 | 结束区 |
|---|---|---|
| seg1 | A（`CAMS.poolsA`：四个池子） | A（`CAMS.hookA`：池子 + 源码 + 题卡） |
| seg2 | A（`CAMS.hookA`，L0 右移到 `chequeB`） | B（`CAMS.linesB`：两条风险线全景） |
| seg3 | B（`CAMS.linesB`，L0 右移到 `vyperC`） | C（`CAMS.guardC`：Bug 列表 + 验证机） |
| seg4 | C（`CAMS.guardC`，L0 右移到 `wcD`） | D（`CAMS.socialD`：社交卡片 + 模拟机） |
| seg5 | D（`CAMS.socialD`，L0 右移到 `supplyE`） | E（`CAMS.screenE`：大硬件屏幕 + 描述符） |
| seg6 | E（`CAMS.screenE`，L0 右移到 `deskF`） | 全景（`CAMS.wide` + 结束卡） |

seg1：L0–L1 `poolsA` → L2–L8 `lockA` → L9–L12 `hookA`。seg2：L0–L4 `chequeB` → L5–L12 `metaphorB` → L13–L17 `linesB`。seg3：L0–L10 `vyperC` → L11–L15 `solcC` → L16–L19 `poisonC` → L20–L23 `guardC`。seg4：L0–L5 `wcD` → L6–L14 `injectD` → L15–L18 `extD` → L19–L25 `socialD`。seg5：L0–L4 `supplyE` → L5–L14 `chipE` → L15–L23 `screenE`。seg6：L0–L8 `deskF` → L9–L11 `wide` → L12–L13 `deskF` → L14 `wide` + 结束卡。

**预计需要的 CAMS 名**（`shared/layout.mjs`）：`wide`（A–F 整条签名之路全景，两条路线可见）、`poolsA`（A 四个池子）、`lockA`（A 源码 + 两扇门两把同名锁 + 槽位柜 + 小排版机）、`hookA`（A 池子 + 源码 + 题卡）、`chequeB`（B 支票 + 三层标签）、`metaphorB`（B 放大镜 → 排版机 → 跑腿员 → 验钞机）、`linesB`（B 两条风险线）、`vyperC`（C 大排版机 + 槽位柜 + 回调臂 + 池子 + CEI 三张纸）、`solcC`（C solc 排版机 + 拨杆 + 天平 + 两段字节码 + 时钟）、`poisonC`（C 三个包裹 + CI 笔记本 + 私钥）、`guardC`（C Bug 列表 + 版本锁 + 验证机）、`wcD`（D 二维码网页 + 手机 + 中继 + 路牌）、`injectD`（D 全局入口 + 三块扩展 + 三块声明牌）、`extD`（D 翻译插件 + 被伪装的页面）、`socialD`（D 两部手机 + Action 后端 + 注册表 + 模拟机）、`supplyE`（E 快递 + 真伪证明 + 助记词板）、`chipE`（E 两块芯片板 + 探针波形 + 沙漏 + Passphrase 锁 + 派生树）、`screenE`（E 大硬件屏幕 + 描述符 + 公章 + 支票）、`deskF`（F 签名台 + 用户 + 三块角色牌）。

### 物件比例（复用物件，按 `kit/SEGBASE.md` 常见坑第 1 条）

- **支持 `opts.scale`**：kit `person`（B 审计员 0.45、跑腿员 0.45、攻击者 0.4；F 用户 0.5）、kit `ledgerBook`（本集不用）；E04 `callbackArm`（A 0.5；C 0.6）；E07 `parcel`（C ×3 各 0.8；E 0.9）；E08 `ammPool`（A ×4 各 0.45；C 0.5）；E09 `cheque`（B 0.8；E 0.6；F 0.6）；E10+ 物件（`opts.scale` 可用）：E14 `gradingMachine`（C 0.55；D 0.5）、E20 `dnsSignpost`（D 0.6）。新物件 `typesetter`、`chipBoard`、`extPiece` 要求写成支持 `scale`。
- **不支持 scale，原尺寸用；要缩小就绕地面点包一层并换算 anchors**：kit `doc`（用 `w` `h`）、`seal`（A 0.5；E 0.5）、`padlock`（A ×2 各 0.5；C ×3 各 0.5；E 0.6）、`magnifier`（原尺寸，用 `z`）、`hwWallet`（B 0.9；E 供应链 0.5、主屏 1.0；F 0.6）、`browserWin`（B 0.5；D ×3 各 0.55；F 0.5）、`phone`（B 0.45；D ×3 各 0.5）、`rpc`（B 0.6；D 0.6）、`chain`（B n 3 0.4）、`laptop`（C 0.55）、`key`（C 0.5）、`clock`（C 0.45）、`hourglass`（E 0.5）、`rack`（D 0.5）、`desk`（F 0.7）；E01 `letter`（原尺寸）、`balance`（C 0.6）、`signBoard`（用 `size` `w`）；E02 `proofCard`（E 原尺寸）、`mnemonicPlate`（E 0.5）、`seedJar`（E 0.5）、`deriveTree`（E 0.6，此物件支持 scale）；E03 `slotCabinet`（A 0.5；C 0.6）、`byteBlock`（C 用 `cell` `n`）。

### 需要新补的拟物物件

| 物件 | 写在 | 外观 | opts | 可动 / anchors |
|---|---|---|---|---|
| `typesetter` 排版机（编译器） | `ep28/kit-ext/objects-ext.mjs` | 老式铸铁印刷排版机（约 220×150×180）：左侧（−u）进纸托盘放一张源码纸，机身正面一块白底铭牌（`name`，如 "Vyper""solc"）+ 一块小版本牌（`ver`），右侧（+u）出纸口吐出一条字节码纸带（墨色小方格一排）；侧面可选一根拨杆（`lever` 文字，如 "via IR"） | `scale` `state`（normal / broken = 版本牌红 + 机身红色虚线框由画面加） `name` `ver` `verColor` `lever` `leverOn` | 可动：ID-tape（出纸带，可沿 +u 伸出）、ID-lever（拨杆）；anchors：top center ground inTray out plate ver lever |
| `chipBoard` 芯片板（硬件钱包内部） | 同上 | 一块绿色小电路板平放（约 120×90×20），中间一颗方形芯片：`kind` "mcu" = 普通黑色芯片 + 旁边一块小闪存片；`kind` "se" = 金属顶盖芯片 + 顶面细密网格纹（主动防护网格）+ 小锁徽；可选 `probe`：一根红色探针夹从 −u 侧夹到供电脚，旁边立一块小示波屏（一条电压线，中间一个下陷）；芯片旁一盏小灯（`lamp` "读保护"） | `scale` `state` `kind` `label` `probe` `lamp`（on / off） | 可动：ID-wave（示波屏波形下陷）、ID-lamp（读保护灯）、ID-data（从芯片飞出的小数据块）；anchors：top center ground chip lamp probe screen |
| `extPiece` 浏览器扩展块 | 同上 | 一块厚拼图形的扩展图标（约 50×20×50，立着，正面朝 +v），白底青蓝边，正面一个小图标位 + 下方小字 `label`；`state` attacker 时红底；底部一个插脚，可插在 kit `browserWin` 顶边 | `scale` `state` `label` | 可动：ID-tendril（从插脚伸进页面的一条红色虚线，表示注入脚本）；anchors：top center ground plug |

其余全部复用（导入见 `kit/OBJECTS.md`）：
- **kit（O）**：`doc`、`seal`、`padlock`、`key`、`magnifier`、`hwWallet`、`browserWin`、`phone`、`laptop`、`rpc`、`chain`、`rack`、`clock`、`hourglass`、`desk`、`person`。
- **E01**：`letter`、`balance`、`signBoard`。**E02**：`proofCard`、`mnemonicPlate`、`seedJar`、`deriveTree`。**E03**：`slotCabinet`、`byteBlock`。**E04**：`callbackArm`。**E07**：`parcel`。**E08**：`ammPool`。**E09**：`cheque`。**E14**：`gradingMachine`。**E20**：`dnsSignpost`。
- 金额点阵：seg1 L1 约 6200 万美元做点阵（1 点 = 100 万美元，62 点，右上角小签"事发时估值 · 后部分追回"）。
- 区牌、两条路线、二维码、全局入口插槽、门、题卡、红虚线框、连线、电压曲线以外的示意：原生 SVG。
- 物件 id 不许用 `cam`、`root`。

## 3. 代码卡（每张只放关键 3–5 行，kit 代码卡样式，红色虚线从某一行连到场景物件；全部标灰标签"示意"）

- **卡 A · 同名重入锁**（seg1 L3–L7、seg3 L1–L3）：
  ```
  @nonreentrant('lock')
  def remove_liquidity(): ...
  @nonreentrant('lock')
  def add_liquidity(): ...
  ```
  第 1 行连到槽位柜第 1 格，第 3 行连到第 2 格（受影响版本：两条线指向不同格，红）；修复后两条线指向同一格（绿）。
- **卡 B · CEI 顺序**（seg3 L8–L9）：
  ```
  self.balances[msg.sender] = 0         # 先改状态
  raw_call(msg.sender, b"", value=amt)  # 再外部调用
  ```
  第 1 行连到"改状态"纸，第 2 行连到回调臂。
- **卡 C · 构建配置**（seg3 L21–L22）：
  ```
  solc_version = "0.8.x"   # 锁定，对照已知 Bug 列表
  ffi = false              # CI 里禁用
  ```
  第 1 行连到版本牌上的锁，第 2 行连到 CI 笔记本。
- **卡 D · 描述符**（seg5 L18–L21）：
  ```
  "function": "approve(address,uint256)"
  "intent":   "授权"
  "spender" → "授权给"   "amount" → "数量"
  ```
  第 2 行连到硬件屏幕上的"授权"，第 3 行连到"Uniswap Router""500 USDC"两个字段。字段名为示意，不是 ERC-7730 原文格式。

## 4. 各段分镜（按句写；句号见 timing.json 的 lines，从 0 开始）

### seg1 ① 锁写了却没锁
目标：观众能说出"Curve 的合约源码写了同名重入锁、审计过，可 Vyper 旧版本编译器给同名锁分了不同槽位，锁形同虚设"，并带着"审过的合约加正版硬件钱包，签名那刻为什么还会失守"往下看。
副标题：源码没错，锁却没锁上
**关键画面**：L7 A 区两扇门"移除流动性""添加流动性"各挂一把同名锁"lock"，两把锁各连到槽位柜的不同格（红色虚线）；回调臂伸进第二扇门，门没锁，池子水位下降。
镜头：起于 A（`CAMS.poolsA`），止于 A（`CAMS.hookA`）。
- L0 2023 年 7 月，Curve 几个资金池几小时内被抽走：镜头 `poolsA`；四个 `ammPool` 罐里水位依次下降；事件卡"Curve Finance · 2023 年 7 月"。
- L1 约 6200 万美元，事发时估值，部分追回：点阵 62 点（1 点 = 100 万美元）；小签"约 6200 万美元 · 事发时估值 · 后部分追回"。
- L2 这些合约都审计过：镜头到 `lockA`；`doc`"源码"旁 `seal`"审计通过"盖下（绿）。
- L3 关键函数都加了重入锁：两扇门上各挂一把 `padlock`"lock"；代码卡 A 出现。
- L4 锁的名字一样，本该是同一把锁：两把锁之间一条绿色虚线"同名"；槽位柜一格亮（预期）。
- L5 问题在编译器：后方小 `typesetter`"Vyper"亮起，红色虚线框。
- L6 旧版本给同名锁分配了不同存储位置：两条红色虚线从两把锁分别连到槽位柜两格；版本牌小字"0.2.15–0.3.0"。
- L7 各锁各的，锁住一个，另一个照样能进：**关键画面**。
- L8 Vyper 官方公告和 BlockSec 复盘：来源卡"Vyper 官方公告 · BlockSec 复盘"。
- L9 再往下想一步：镜头拉到 `hookA`。
- L10 合约审过了，硬件钱包也是正版：右侧淡入一台小 `hwWallet`，绿勾"正版"；`seal` 绿勾。
- L11 签名那刻为什么还会失守：题卡"签名那一刻，为什么还会失守？"。
- L12 从一张支票说起：题卡缩到右上胶囊下方；右侧 B 区 `cheque` 淡入。
术语卡：重入锁（"防止函数执行中被再次进入的锁"，L3）；字节码（"编译后真正部署在链上的机器指令"，L5）。

### seg2 ② 三道盲区
目标：观众能说出三层底层盲区（编译器与构建工具、连接层、硬件钱包），能用支票比喻对应它们并说出比喻不成立处，并说出"任何一环改了参数，屏幕又只能盲签，芯片再安全也没用"。
副标题：从源码到确认，隔着三层
**关键画面**：L16–L17 两条风险线全景：后排构建线、前排签名线；前排一张支票走到 `rpc` 时金额字段变红（被换），走到 `hwWallet` 时屏幕只显示"0x…"，用户小人按下确认键，芯片绿灯照亮，但支票整体红色虚线框。
镜头：起于 A（`CAMS.hookA`，L0 右移到 `CAMS.chequeB`），止于 B（`CAMS.linesB`）。
- L0 先给准确的说法：镜头右移到 `chequeB`；区牌"支票之路"。
- L1 从源码到按下确认，三层常被忽略：主角 `cheque`"交易"立起；上方三个空标签位。
- L2 第一层，编译器和构建工具：第一个标签"编译器 · 构建工具"。
- L3 第二层，通信层：第二个标签"连接层"。
- L4 第三层，硬件钱包：第三个标签"硬件钱包"。
- L5 打个比方：镜头到 `metaphorB`；小标签"比方"。
- L6 审计像检查支票条款：审计员拿 `magnifier` 扫过支票条款（绿）。
- L7 编译器是排版机，出错就少一条限制：`typesetter` 吐出一张支票，其中一行"限制"空着（红色虚线空位）。
- L8 连接层是跑腿员，半路被换内容：跑腿员拿着支票走，半路一个字段被换（红）。
- L9 硬件屏幕是验钞机：大 `hwWallet` 屏幕"核对金额"。
- L10 只显示乱码，前面全白搭：屏幕变成"0x095ea7b3…"，红色虚线框。
- L11 比方有一处不成立：小标签"比方不成立"。
- L12 攻击芯片是实验室手段，必须拿到设备：灰色攻击者伸手到 `hwWallet`，标签"物理接触"。
- L13 两条线并排走：镜头到 `linesB`；地面两条路线依次画出。
- L14 上面一条，出错时悄无声息：后排 `doc`"源码"→ `typesetter` → `chain`"链上字节码"；字节码一块变红，没有任何警报（`beacon` 不用，标签"无报错"）。
- L15 下面一条，网页或社交卡片到硬件屏幕：前排 `browserWin`、`phone` → `rpc`"连接层"→ `hwWallet`。
- L16 有一环改了参数，屏幕只能盲签：**关键画面**前半。
- L17 芯片再安全，也拦不住亲手批准：**关键画面**后半。
术语卡：盲签（"看不懂交易内容也只能点确认"，L16）。

### seg3 ③ 排版机出错
目标：观众能说出 Vyper 重入锁失效的机制、两层修复（升级 + CEI）、via IR 的工程准则，以及构建工具投毒的三种入口和三项防御。
副标题：排版机出错，源码再对也没用
**关键画面**：L5–L6 C 区 Vyper 角：池子向外转账，回调臂从池子伸出，绕过已锁的"移除流动性"门，推开没锁的"添加流动性"门；池子上方的状态牌还是旧数字（灰），红色虚线框"未更新就被读取"。
镜头：起于 B（`CAMS.linesB`，L0 右移到 `CAMS.vyperC`），止于 C（`CAMS.guardC`）。
- L0 先看排版机：镜头右移到 `vyperC`；区牌"编译车间"；大 `typesetter`"Vyper"。
- L1 同名锁的函数共用一个槽位：代码卡 A；两条绿线指向槽位柜同一格。
- L2 进了一个函数，槽位标成占用：那一格亮红灯"占用"，第二扇门锁上（绿）。
- L3 受影响版本各分了一个槽位：版本牌"0.2.15–0.3.0"变红；两条线分到两格（红）。
- L4 移除流动性时先向外转账：`ammPool` 出料口吐出一枚币，飞向回调臂托盘。
- L5 外部回调时再次进入：**关键画面**前半，`callbackArm` 伸向第二扇门。
- L6 状态还没更新就被读取：**关键画面**后半。
- L7 升级到修复后的版本：版本牌换成"≥0.3.1"（绿）；两条线合到同一格。
- L8 先改状态，再外部调用：代码卡 B。
- L9 CEI，先检查，再改状态，最后交互：三张 `doc`"检查""改状态""交互"依次亮起；小签"CEI"。
- L10 遵守 CEI 的池子损失能避免或大幅降低：回调臂再伸，池子状态牌已更新（绿），臂缩回；灰标签"解读"。
- L11 Solidity 也有类似风险：镜头到 `solcC`；第二台 `typesetter`"solc"。
- L12 via IR 能解决栈太深、省 Gas：拨杆"via IR"扳下；小标签"栈太深 ✓ · Gas ↓"。
- L13 出现过和旧流水线不一致的优化器缺陷：两段 `byteBlock`"旧流水线""via IR"放上 `balance`，秤杆倾斜（红）。
- L14 刚发布不到 1 个月的版本别上主网：`clock`"发布不到 1 个月"，旁边主网小签划掉。
- L15 切换后重跑不变量测试，核对字节码：小标签"不变量测试 · 全部重跑"绿勾；`balance` 回平（绿）。
- L16 构建工具也会被投毒：镜头到 `poisonC`；三个 `parcel`。
- L17 伪造的 Hardhat 插件，恶意的 Foundry 依赖：前两个包裹变红，面单"Hardhat 插件""Foundry 依赖"。
- L18 CI 里诱导执行带 FFI 的测试脚本：`laptop`"CI"屏幕"FFI"，第三个包裹"测试脚本"红。
- L19 偷走部署私钥，或篡改编译产物：`key`"部署私钥"沿红色虚线从 `doc`"本机文件"被拖出；`typesetter` 出纸带一格变红。
- L20 防御是三件事：镜头到 `guardC`。
- L21 锁定版本，对照已知 Bug 列表：`doc`"已知 Bug 列表"逐行比对版本牌，`padlock` 锁在版本牌上；代码卡 C 第 1 行。
- L22 禁用不必要的 FFI，锁死依赖哈希：代码卡 C 第 2 行；三个包裹贴上绿色"哈希锁定"小签。
- L23 Sourcify 或 Etherscan 做字节码验证，可复现：`gradingMachine`"字节码验证"吃进出纸带，判定灯绿；小签"可复现"。
术语卡：存储槽位（"合约存放状态的固定位置"，L1）；CEI（"先检查、再改状态、最后外部交互"，L9）；via IR（"先转成中间表示再优化的编译方式"，L12）；FFI（"让测试脚本调用本机命令的选项"，L18）。

### seg4 ④ 递支票的人
目标：观众能说出连接层的四处攻击面（WalletConnect 会话、全局钱包入口、浏览器扩展、社交签名卡片），说出 Verify API、EIP-6963 各解决了什么、EIP-6963 拦不住什么，以及钱包侧的白名单与强制模拟。
副标题：跑腿的路上，内容被换了
**关键画面**：L9–L10 D 区全局入口：浏览器顶上三块扩展挤在同一个插槽，红色"恶意扩展"抢先插进去；一封签名请求从页面飞向钱包，经过它时收款地址一栏变红（被换），钱包手机收到的已是红信封。
镜头：起于 C（`CAMS.guardC`，L0 右移到 `CAMS.wcD`），止于 D（`CAMS.socialD`）。
- L0 再看跑腿员，连接层：镜头右移到 `wcD`；区牌"连接街"。
- L1 第一处，WalletConnect 会话：`browserWin` 页面二维码，`phone` 对准。
- L2 扫了恶意配对码，会话一直挂着：手机与 `rpc`"中继"之间一条青蓝细线常亮，线上小签"会话"；二维码一角红。
- L3 对方推来签名请求，比如 Permit2 授权：一封红 `letter`"Permit2 授权"沿会话线飞到手机。
- L4 没接入 Verify API，没有域名警告：`dnsSignpost`"Verify · 域名"灰着不亮。
- L5 分不清官网还是仿冒域名：路牌两个方向"官网""仿冒域名"，手机上方红"?"；防御时路牌亮青蓝，仿冒方向挂红色警告。
- L6 第二处，全局钱包入口：镜头到 `injectD`；第二台 `browserWin` 顶上原生 SVG 插槽"全局钱包入口"；屏幕小字 `window.ethereum`。
- L7 钱包往全局变量上挂对象：`extPiece`"钱包 A"插进插槽。
- L8 几个扩展同时注入，互相覆盖：`extPiece`"钱包 B"挤进来，A 被顶出（灰）。
- L9 恶意扩展抢先接管：**关键画面**前半，红色"恶意扩展"占住插槽。
- L10 发到真钱包前换掉收款地址：**关键画面**后半。
- L11 EIP-6963 换了思路：小标签"EIP-6963"。
- L12 每个钱包通过浏览器事件声明自己：插槽消失，三块 `signBoard` plate"钱包 A""钱包 B""钱包 C"各自立起，各有一条独立细线连到页面。
- L13 不再争抢，覆盖竞态消失：原红色"覆盖"标签划掉（绿）。
- L14 拦不住恶意扩展篡改页面：页面内容上盖一层红色虚线；小签"页面内容 ✕"。
- L15 第三处，浏览器扩展本身：镜头到 `extD`。
- L16 能读写所有网站的翻译或比价插件，恶意或被收购：`extPiece`"翻译插件"插在第三台 `browserWin`；小签"所有网站 · 读写"；一张原生 SVG 小牌"已转手"。
- L17 注入脚本，劫持 RPC 响应：`extPiece` 伸出红色虚线触须进入页面；页面与 `rpc` 之间的回包被截住换色。
- L18 合约地址和安全检查结果伪装成正常：页面上"合约地址""安全检查 ✓"仍显示绿色，底下红色虚线框露出真实内容"红"。
- L19 第四处，社交平台签名卡片：镜头到 `socialD`；两部 `phone` 信息流。
- L20 Solana 的 Blinks，Farcaster 的 Frames：两部手机分别小签"Blinks""Frames"。
- L21 点一下卡片就拉起钱包签名：卡片按钮"铸造"被点，旁边钱包弹窗。
- L22 正常帖子里嵌入恶意 Action 链接：一张卡片外观正常，角上红点"Action 链接"。
- L23 劫持 Action 后端，把铸造换成清空钱包：`rack`"Action 后端"变红，返回的 `letter`"铸造"换成红"清空钱包"。
- L24 Action 域名对照白名单注册表：`doc`"白名单注册表"，域名逐行比对，不在表上的红叉。
- L25 强制模拟交易，先看结果：`gradingMachine`"交易模拟"屏幕"结果：清空钱包"（红），钱包弹窗被拦下。
术语卡：WalletConnect（"让手机钱包连接网页的中继协议"，L1）；Verify API（"WalletConnect 校验请求来源域名的服务"，L4）；EIP-6963（"多个钱包各自声明身份、互不覆盖的标准"，L11）；RPC 响应（"节点返回给网页的链上数据"，L17）；Action（"社交卡片背后生成交易的接口"，L22）。

### seg5 ⑤ 验钞机屏幕
目标：观众能说出硬件钱包的三种底层风险（运输途中被动手脚、无安全芯片被电压故障注入、侧信道）及对应防护，说出强 Passphrase 为什么是最后防线，以及 ERC-7730 如何把盲签变成可读的清晰签名。
副标题：芯片守住私钥，屏幕守住意图
**关键画面**：L21–L22 E 区大硬件屏幕：屏幕从"Data: 0x095ea7b3…"翻成三行字段"授权 · 500 USDC · Uniswap Router"，`doc`"ERC-7730 描述符"带 `seal` 的签名经一条绿线进入设备；主角支票的三个字段同步亮绿。
镜头：起于 D（`CAMS.socialD`，L0 右移到 `CAMS.supplyE`），止于 E（`CAMS.screenE`）。
- L0 最后是验钞机，硬件钱包：镜头右移到 `supplyE`；区牌"验钞实验室"。
- L1 先说它自己的底层：小 `hwWallet` 外壳变半透明，露出里面的 `chipBoard`。
- L2 第一种风险在路上：`parcel`"快递"沿地面滑入。
- L3 被拆封，刷恶意固件，塞预置助记词卡：包裹胶带断开（红），设备屏幕闪一下"固件"红，`doc`"预置助记词卡"从箱里掉出，红叉。
- L4 官方渠道，真伪证明，现场生成：`proofCard`"真伪证明"立起绿勾；`mnemonicPlate`"现场生成"槽位逐个刻上。
- L5 第二种风险在芯片里：镜头到 `chipE`；两块 `chipBoard`"普通微控制器""安全芯片"。
- L6 没有安全芯片，私钥放在闪存里：MCU 板闪存片高亮，标签"私钥 · 闪存"。
- L7 微秒级瞬间拉低供电电压：`chipBoard` 探针夹上，示波屏电压线一个下陷（红）；只画波形，不写参数。
- L8 跳过读保护，导出种子，离线破解弱 PIN：读保护灯熄（红），一个小数据块飞进 `seedJar`"加密种子"；旁边小签"弱 PIN → 离线破解"。
- L9 Kraken Security Labs 等演示，15 分钟内：`hourglass`"15 分钟"；来源卡"Kraken Security Labs 等研究报告"。
- L10 还有侧信道：小标签"侧信道"。
- L11 功耗或电磁辐射推出私钥：示波屏换成一条起伏的功耗曲线，曲线下方一位一位亮出小方块。
- L12 安全芯片用随机掩码、恒定时间、防护网格抵御：SE 板网格纹亮起，曲线变平；三个小签"随机掩码""恒定时间""防护网格"。
- L13 最后防线，强 Passphrase，第 25 个词：`padlock`"Passphrase · 第 25 个词"挂到 `deriveTree` 根部。
- L14 芯片数据被提取也派生不出真实地址：被导出的种子接到 `deriveTree`，没有 Passphrase 时枝头空（灰"真实地址 ✕"）。
- L15 再说屏幕：镜头到 `screenE`；大 `hwWallet`。
- L16 算力小、屏幕小，装不下所有接口定义：屏幕边上一摞 `doc`"接口定义"塞不进（灰）。
- L17 只能盲签，一串十六进制：屏幕"Data: 0x095ea7b3…"，红色虚线框。
- L18 ERC-7730 定义 JSON 描述符：`doc` standing"ERC-7730 描述符"；代码卡 D 出现。
- L19 协议方发布，签名或注册表审核：`seal`"签名 · 注册表"盖在描述符上。
- L20 把函数和字段映射成可读意图：代码卡 D 第 2、3 行连到屏幕。
- L21 将 500 USDC 授权给 Uniswap Router：**关键画面**前半，屏幕翻成可读字段。
- L22 离线验签，在可信屏幕逐个字段显示：**关键画面**后半，字段逐个亮，主角支票同步。
- L23 被劫持的前端骗不过这块屏幕：屏幕旁一个红色网页（`browserWin` 小，红）想递一张改过的支票，屏幕字段对不上，红叉弹回。
术语卡：安全芯片（"专门防物理提取私钥的独立芯片"，L5）；电压故障注入（"瞬间拉低供电让芯片跳过检查"，L7）；侧信道（"从功耗、辐射或耗时推出密钥"，L10）；Passphrase（"助记词之外另设的密码，派生不同地址"，L13）；ERC-7730（"把交易数据显示成可读字段的标准"，L18）。

### seg6 ⑥ 回到签名那刻
目标：观众能按自己的角色说出今天能做的一件事，记住用户侧三件事，并能回答开头：源码和屏幕之间还隔着编译器、连接层和看不懂内容的屏幕；成立前提是编译器版本没有已知缺陷、屏幕显示可读意图、而且用户真的读了。
副标题：每一环都要能读懂
**关键画面**：L11 全景 `wide`：两条路线上三处同时亮起红色虚线圈：C 区排版机、D 区连接街、E 区硬件屏幕（"0x…"）；起点 A 区源码绿勾、终点 F 区用户；标签"源码和屏幕之间"。
镜头：起于 E（`CAMS.screenE`，L0 右移到 `CAMS.deskF`），止于全景（`CAMS.wide` + 结束卡）。
- L0 今天就能做的事，按角色分：镜头右移到 `deskF`；区牌"签名台"；三块 `signBoard`。
- L1 做 dApp 的，EIP-6963 和 WalletConnect Verify：第一块牌"做 dApp 的"下两个小签。
- L2 给核心合约提交 ERC-7730 描述符：小签"ERC-7730 描述符"。
- L3 写合约的，锁版本、对照 Bug 列表、换流水线全部重测：第二块牌下三个小签。
- L4 做钱包的，域名信誉检查和完整交易模拟：第三块牌下两个小签"域名信誉""交易模拟"。
- L5 用户这边三件事：`doc`"用户三件事"。
- L6 单独干净的浏览器配置，不装插件：`browserWin`"干净配置"顶上的扩展块一个个移走（翻译、截图、比价、广告划掉）。
- L7 官方渠道买，验固件真伪，设强 Passphrase：`hwWallet` 旁绿勾三连"官方渠道""固件真伪""Passphrase"。
- L8 关全局盲签，社交卡片大额回官网核对：开关"全局盲签"拨到关；小签"大额 → 回官网"。
- L9 回到开头的问题：镜头拉到 `wide`；题卡"签名那一刻，为什么还会失守？"回到画面。
- L10 审过的合约加正版硬件钱包，为什么还会失守：A 区源码绿勾、E 区硬件绿勾依次亮。
- L11 中间隔着编译器、连接层、看不懂的屏幕：**关键画面**。
- L12 前提：编译器版本无已知缺陷，屏幕显示可读意图：镜头回 `deskF`；两个小签依次绿"版本无已知缺陷""可读意图"；灰标签"解读"。
- L13 而你真的读了它：用户小人低头看 `hwWallet`，主角支票字段逐个亮绿；灰标签"解读"。
- L14 安全在每一环，下一集讲 AI 与 Web3 安全：镜头拉到 `wide`，两条路线全程亮一遍汇到签名台；结束卡（`endCard`）：标题"编译器、连接层与硬件钱包"，收束句"安全不只在源码里，也在源码变成字节码、请求走到屏幕的每一环"，下一集 · "AI 与 Web3 安全"，最后 2.5 秒静止。
术语卡：（无；EIP-6963、ERC-7730、盲签等已在前段出卡）

## 事实口径

- 开场 Curve：资料写 2023 年 7 月，Ethereum，损失约 6200 万美元（事发时估值，后部分追回）；四个池子 pETH/ETH、msETH/ETH、alETH/ETH、CRV/ETH；Vyper 0.2.15–0.3.0 编译导致重入锁失效；来源"Vyper 官方公告与 BlockSec 复盘"（开场段写"Vyper 官方复盘与安全公司分析"），来源卡"Vyper 官方公告 · BlockSec 复盘"。资料开场说"多个稳定币池"，案例段列出的四个池子都是 ETH 类池子，讲稿只说"几个资金池"，画面只写四个池名，不写"稳定币"。版本号只放画面，不进配音。修复版本：资料写"升级至 Vyper ≥ 0.3.1"。
- seg1 L7、seg3 L1–L6 的锁机制：资料写"给不同函数上的同名重入锁分配了不同的存储槽位"，"remove_liquidity 回调外部时可以重入 add_liquidity 或 exchange"。讲稿用"移除流动性""添加流动性""兑换"。
- seg3 L10：来自资料思考题的设问（"严格遵守 CEI 的池子即便使用了受影响的编译器，也能免于或大幅降低重入损失"），讲稿照这个口径说，画面标灰"解读"。
- seg3 L12–L15：via IR 优化器边界 Bug（资料举例：特定内联汇编与内存清理假设冲突、ABI 解码优化差异），讲稿只说"不一致的优化器缺陷"；"不到 1 个月"来自资料工程准则。
- seg3 L17–L19：资料写"伪造 Hardhat 验证插件""恶意 Foundry 依赖库""诱导在 CI 中执行带 --ffi 的测试脚本"，窃取 .env 中的部署私钥或篡改编译产物；讲稿说"本机文件"，画面可写 `.env`。
- seg4 L3：资料写静默推送 `eth_signTypedData_v4`（如 Permit2 授权）。讲稿说"推来一个签名请求"，画面小字可写"类型化签名"。
- seg4 L14：来自资料思考题（EIP-6963 不能解决恶意扩展篡改页面 DOM）。
- seg4 L16："能读写所有网站"即资料 `<all_urls>` 权限；"恶意或被收购的普通浏览器扩展（如翻译、比价插件）"。
- seg4 L24–L25：资料写"钱包端对 Action 域名的白名单注册表校验与强制交易模拟预览"。
- seg5 L3–L4：资料"供应链与 Evil Maid 攻击"；讲稿不用 Evil Maid 一词。
- seg5 L7–L9：资料案例写"2020–2023 年，公开来源：Kraken Security Labs、Unphishable 等硬件安全研究报告"，"在没有安全芯片保护的通用 MCU 设备上，物理接触 15 分钟内即可通过电压毛刺绕过读保护提取加密种子（强 Passphrase 仍可阻止离线爆破）"。来源卡"Kraken Security Labs 等研究报告"。没写具体厂商型号，画面不画品牌。
- seg5 L12："有高等级认证"即资料 EAL5+/6+，画面小字可写"EAL5+ / 6+"，配音不读。
- seg5 L18–L22：ERC-7730 描述符"由协议方发布并经签名/注册表审核"；例子"将 500 USDC 授权给 Uniswap Router"、盲签显示 `Data: 0x095ea7b3...` 都取自资料。代码卡 D 字段名为示意。
- seg6 L1–L4 来自资料分层防御；L6–L8 来自资料用户侧防护；L11–L14 是解读。
- 金额：只有 seg1 一处，约 6200 万美元，事发时估值，后部分追回。

## 多音字处理

- 本集 `pron.json`：`["重跑","虫跑"]`（seg3 L15）、`["重测","虫测"]`（seg6 L3）。建议加进通用表。
- 改稿避开：seg4 L14"管不了"（liǎo）改成"拦不住"。
- 通用表已覆盖：重入（seg1 L3、seg3 L1）、调用（seg3 L8）、回调（seg3 L5）、校验（seg4 L4）。
- 其余扫描标"?"的位置判断为不会读错，留给试听：几个 / 几小时、函数、一处 / 第三处、卡片、共用、好几个、另一种 / 第一种 / 第二种、种子、供电、不变量、尽量、强制 / 强 Passphrase、落在、清空、还隔着 / 还会、模式 / 模拟、为什么、加了 / 分了。
