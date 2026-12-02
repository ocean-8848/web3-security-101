# X24 DEX 现货与 Intent 路由：AMM、Hooks、前端防劫持与应急运营

> 学习目标：读完本章，你能——
> 1. 拆解经典 AMM/CLAMM、Singleton + Hooks 与 Intent/RFQ 三类现货 DEX 的信任边界与运营攻击面。
> 2. 为外围路由、Permit2 授权、Hook 白名单与 Solver 结算制定可执行的工程门禁与 P0 负向测试。
> 3. 在核心池不可暂停的前提下，设计覆盖链上异常、前端报价哨兵与授权撤回的分钟级应急止血流程。
>
> 适用角色：现货 DEX 架构师、协议与路由工程师、安全运营负责人、前端与风控工程师
> 前置章节：[08 预言机与闪电贷](../chapters/08-oracle-flashloan.md)、[09 MEV 与签名安全](../chapters/09-mev-signatures.md)、[11 DeFi 经济安全](../chapters/11-defi-economic-security.md)、[22 前端、DNS 与供应链](../chapters/22-frontend-dns-supply-chain.md)、[B18 DEX 与 AMM](../bootcamp/B18-dex-amm.md)、[B36 Uniswap V2](../bootcamp/B36-case-uniswap-v2.md)、[B37 集中流动性与 V4 Hooks](../bootcamp/B37-clamm-v4.md)、[X28 DeFi 项目方安全运营](X28-defi-project-ops.md)
> 相关章节：[X25 DEX 永续与订单簿](X25-dex-perp-clob-ops.md)、[X04 研发交付与供应链](X04-delivery-supply-chain.md)、[X07 检测与响应工程](X07-detection-response-engineering.md)、[X13 漏洞披露、赏金与安全社区协作](X13-disclosure-bounty-ops.md)
> 交互实验：[AMM 价格与滑点实验](../interactive/audit-amm.html)、[抢跑与三明治实验](../interactive/audit-frontrun.html)
> 最后核对：2026-12-02

> 💡 注意：分工。合约级重入、现货预言机数学和 AMM 逐行代码实现见 [08](../chapters/08-oracle-flashloan.md)、[B18](../bootcamp/B18-dex-amm.md)、[B36](../bootcamp/B36-case-uniswap-v2.md) 与 [B37](../bootcamp/B37-clamm-v4.md)；多签与时间锁治理运营见 [X28](X28-defi-project-ops.md)；永续合约与订单簿撮合见 [X25](X25-dex-perp-clob-ops.md)。本章聚焦**现货 DEX 的路由、扩展沙盒、Intent/RFQ 调度、前端防劫持与不可暂停核心的应急运营**。

---

## 开场：核心池毫发无损，用户授权却在十分钟内被抽干

2023 年 4 月，某头部现货 DEX 上线了新版聚合路由合约。核心资金池代码多年未动，经过多轮审计。但外围路由为了兼容多协议流动性，允许调用者传入自定义池子地址，并在兑换回调中直接根据参数执行 `transferFrom`。

攻击者没有碰资金池。他部署了一个假池子合约，把目标写成曾给该路由授予无限额度的真实用户，触发一次回调就把用户钱包里的代币转走。几乎同一时期，另一家现货 DEX 的核心合约同样零漏洞，但前端 DNS 被劫持，报价接口返回的路由目标被换成钓鱼合约，普通用户签下一笔看似正常的兑换交易就失去了资产。而在 Singleton + Hooks 架构普及后，一个带恶意 `beforeSwap` 逻辑的第三方 Hook 甚至能通过前端无差别路由把普通用户的兑换变成定向抽水。

<details class="predict"><summary>🤔 先猜再看：为什么现货 DEX 事故越来越少发生在核心池公式，而集中在路由、前端与扩展层？</summary>

核心池（如恒定乘积或集中流动性 Singleton）通常不可升级、状态面窄，且经过多年公开博弈检验。但现货 DEX 的真实业务链路远不止核心池：外围路由持有大量用户的 ERC-20 或 Permit2 授权；前端与报价 API 决定用户签名时的 calldata；Hook 与 Solver 扩展了外部执行面。**攻击者永远挑权限最集中、变更最频繁、验证最弱的那一层下手。**

</details>

---

## 1. 一句话理解

**现货 DEX 安全运营，是用“不可变核心 + 无残余状态外围 + 白名单扩展沙盒 + 可验证报价与结算”隔离授权风险，并在核心池无法暂停时通过前端、授权与社区通道完成止血。**

外围路由（Periphery Router）：帮用户完成多跳兑换、拆单与资产打包的辅助合约，不长期保管资金。
Permit2：通过链下签名授予按次、限额、带过期时间的代币转移许可的通用授权合约。
Hook：在 Singleton 池生命周期节点（如兑换前后、加减流动性前后）被调用的外部扩展合约。
Intent（意图订单）：用户只签署“愿意以不低于某价格卖出 A 换取 B”的约束条件，由链下 Solver 竞争履约。
Solver（求解器）：参与订单竞价、组合链上与私有流动性并提交链上结算交易的专业执行方。
OFA（Order Flow Auction，订单流拍卖）：把用户订单流引导至受控竞价通道，将 MEV 价值返还给用户的机制。

> 🎯 打个比方：核心资金池像机场的坚固跑道，外围路由、报价 API 和 Hook 像塔台、摆渡车与外包地勤。跑道本身不轻易改动，但塔台发错指令或假地勤混进停机坪，乘客一样会登错飞机。
>
> 比喻的局限：机场可以立即封锁跑道并扣留摆渡车。不可升级的现货核心池没有总闸，任何人都能绕过官方前端直接调用链上合约，运营团队只能切断官方入口、封堵外围授权面并协调链上救援。

---

## 2. 保护目标与信任边界

现货 DEX 运营团队必须守住五个目标：**核心池账务守恒**、**路由零残余授权与资金**、**报价到签名的数据完整**、**Hook 与 Solver 风险隔离**、**不可暂停核心下的快速止血能力**。

```mermaid
flowchart TB
  U["用户钱包与签名器"] --> FE["官方前端 / 报价 API / 路由引擎"]
  FE -->|"生成 calldata 或 Intent 签名"| RT["外围路由 / 聚合器"]
  U -. "Permit2 限额签名 / ERC-20 授权" .-> P2["Permit2 授权边界"]
  P2 --> RT
  RT -->|"CREATE2 池地址校验"| CORE["链上核心池 / Singleton Vault"]
  CORE <-->|"仅按位标志调用"| HK["第三方 Hooks 沙盒"]
  U -->|"签署限价 Intent"| AUC["Intent / RFQ 竞价与 OFA 中继"]
  AUC -->|"竞价履约 + 保证金约束"| SOL["Solver 结算合约"]
  SOL -->|"校验 userMinOut"| CORE
  SOL -. "私有提交防夹" .-> MEV["MEV / Builder 私有中继"]
  ADM["管理多签 / 时间锁 / 费用与暂停控制"] -. "仅控协议费/白名单/外围暂停" .-> CORE
  ADM -. "路由下线 / 域名锁" .-> FE
```

读图要点：
- **数据与资金流向**：用户通过两条路径成交——直接经前端和外围路由调核心池，或签署 Intent 经 OFA 与 Solver 结算合约成交；所有资产划转必须在 Permit2 或最小授权边界内完成。
- **高危边界**：外围路由回调、`CORE ↔ HK` 扩展边界、前端到钱包的 calldata 拼接、Solver 结算的最低成交价校验，是四处最易失守的信任边界。
- **控制面隔离**：管理多签与时间锁只控制协议费开关、前端路由白名单和外围模块暂停，不触碰核心池用户本金。
- **局限**：图未展开 RPC 节点与第三方代币合约（如带转账税、回调或黑名单的 ERC-20）带来的外部状态漂移，需配合 [07 外部调用与代币](../chapters/07-external-calls-tokens.md) 和 [X07](X07-detection-response-engineering.md) 监控。

**不能被信任的五类输入：**
- **路由调用参数中的池子地址**：回调必须校验 `msg.sender` 由工厂合约和 `CREATE2` 参数唯一派生。
- **前端或报价 API 返回的原始 calldata**：上线与运行时都必须经独立仿真验证滑点、收款人与目标合约。
- **任意用户注册的 Hook 合约**：Hook 可消耗极高 Gas、收取隐蔽动态费用或篡改净余额差额（Delta）。
- **链下 RFQ / Solver 报价承诺**：Solver 在行情不利时可能拒不成交，形成免费的看涨/看跌期权。
- **旧版外围路由的历史授权**：即使官方前端已切换新版路由，未撤回的无限授权仍可被旧路由漏洞抽干。

---

## 3. 参考架构

### 3.1 三类现货 DEX 运营面对比

| 维度 | 经典 AMM / CLAMM（如 Uniswap v2/v3） | Singleton + Hooks（如 Uniswap v4） | Intent / RFQ 与聚合器（如 CoW / 1inch / UniswapX） |
|---|---|---|---|
| **核心资产存放** | 每个交易对独立池合约 | 单一 Singleton 合约集中托管多池资金 | 资金留于用户钱包，结算瞬间经 Permit2/Vault 原子划转 |
| **授权与路由面** | 用户授权外围路由或 Permit2 | 用户授权 Universal Router / PositionManager | 用户签 EIP-712 Intent，结算合约仅在满足限价时划扣 |
| **外部代码风险** | 主要来自非标准 ERC-20 代币 | **第三方 Hook 直接嵌入核心生命周期** | 外部 DEX 聚合路径与 Solver 自定义交互逻辑 |
| **链下关键依赖** | 前端、报价路径计算、子图索引 | 前端 Hook 识别与风控标签、路由引擎 | 报价 API、订单簿/竞价服务、Solver 网络、OFA 中继 |
| **故障爆炸半径** | 单池漏洞隔离在单池；路由漏洞波及全部授权用户 | Singleton 账务缺陷波及全协议；恶意 Hook 波及选池用户 | 结算合约漏洞波及在途授权；Solver 违约导致成交率下降 |
| **核心运营控制** | 不可变核心 + 可替换外围路由 + 报价仿真 | Hook 白名单、权限位审计与前端风险分级 | Solver 准入保证金、违约罚没与链上限价硬约束 |

### 3.2 路由、聚合器与 Permit2 授权隔离

现货 DEX 的首要架构铁律是**核心与外围彻底解耦**：核心池保持不可升级、无用户授权沉淀；所有多跳拆单、跨 DEX 聚合和手续费返佣放在无状态外围路由中。

1. **外围路由零残余不变量**：任何一笔交易结束后，路由合约对任意 ERC-20 的持仓余额和原生币残余都必须归零（或仅留显式白名单协议费账户），防止后续交易扫走滞留资金。
2. **回调源严格 `CREATE2` 校验**：路由实现 `uniswapV3SwapCallback` 等回调时，必须用本地常量工厂地址、`token0/token1/fee` 和 `POOL_INIT_CODE_HASH` 现算预期池地址并校验 `msg.sender`，禁止信任调用者传入的池地址。
3. **Permit2 授权卫生**：优先使用 `SignatureTransfer`（单次签名、带 `nonce` 与短 `deadline`）替代长期无限 ERC-20 `approve`；对多步路由使用带 `witness` 的签名，把收款人、最低输出量 `minAmountOut` 和目标链绑定进签名摘要，防篡改机制见 [09 MEV 与签名安全](../chapters/09-mev-signatures.md)。
4. **前端与报价完整性**：前端构建启用不可变产物哈希、SRI 与严格 CSP（见 [22](../chapters/22-frontend-dns-supply-chain.md) 与 [X04](X04-delivery-supply-chain.md)）；报价 API 下发的 `to`、函数选择器与 `minAmountOut` 在客户端弹窗签名前必须通过白名单合约表与二次校验，拒绝将用户资产导向未登记地址。

> 🧪 动手验证：打开 [AMM 价格与滑点实验](../interactive/audit-amm.html) 与 [抢跑与三明治实验](../interactive/audit-frontrun.html)，分别把滑点上限设为 `0.5%` 与 `5%`，记录大额单跳交易在浅池中的价格冲击与被夹损失，验证前端强制设置合理 `minAmountOut` 和 `deadline` 的必要性。

### 3.3 Hooks 与外部扩展的权限沙盒

Singleton + Hooks 架构用单一账本合约和闪电记账（Flash Accounting）大幅降低多跳 Gas，但把外部代码直接引入了核心执行路径（合约机制见 [B37 集中流动性与 V4 Hooks](../bootcamp/B37-clamm-v4.md)）。运营侧必须把 Hook 当作**半可信插件**治理：

1. **Hook 地址权限位校验**：在 Uniswap v4 模型中，Hook 地址低位比特声明其启用的回调（如 `beforeSwap`、`beforeSwapReturnDelta`、`afterSwapReturnDelta`）。上架前端与路由索引前，必须自动解析权限位并记录最小权限声明。
2. **Delta 记账与 Gas 恶意消耗隔离**：带 `ReturnDelta` 权限的 Hook 能改写用户实际兑换数量；无上限循环的 Hook 可造成全路径 Gas 耗尽（Griefing）。路由引擎必须为含自定义 Hook 的路径设定独立 Gas 上限，并在仿真时对比无 Hook 基准价。
3. **Hook 分级白名单与前端风险标签**：将 Hook 分为三档——**官方审计白名单**（默认路由）、**社区验证灰名单**（需用户二次确认并展示费率与升级能力）、**未验证黑盒**（默认禁止聚合路由自动经过，仅允许直连访问并弹出高危警示）。
4. **建池初始化与毕业迁移防抢跑**：新池初始化（`initialize`）或发射台流动性毕业迁移（如 Bonding Curve 迁往 AMM）若允许无保护公开调用，攻击者可抢跑以极端初始价格建池并吃掉首笔流动性。生产部署必须采用**原子建池 + 初始流动性注入**，或在迁移合约内校对目标池当前 `sqrtPriceX96` 偏离度，超出阈值立即回滚。

### 3.4 Intent / Solver 与 RFQ 运营安全

Intent 与 RFQ（Request for Quote）把路由复杂度和 MEV 博弈移到链下，但引入了对手方信用与竞价公平性问题（MEV 底层原理见 [09 MEV 与签名安全](../chapters/09-mev-signatures.md)）：

1. **链上结算硬约束**：无论链下竞价多复杂，结算合约必须直接验证用户 EIP-712 签名、订单 `nonce`、`deadline`、收款人以及**净到手数量 ≥ 用户签名限价**。如果 Solver 返回更优成交价，盈余（Surplus）必须归用户或按公开比例分配。
2. **Solver 保证金与违约罚没（Bonding & Slashing）**：接入生产竞价的 Solver 必须质押链上保证金。如果 Solver 签发确定性 RFQ 报价后拒不履约、故意拖延至过期或提交回滚交易，运营调度层自动记录违约率，达到阈值后扣罚保证金并降权封禁。
3. **防免费期权与报价过期控制**：确定性 RFQ 报价有效期应压缩至数秒级（示例：10–30 秒），结合单笔限额与频率限制，避免套利者同时向多家做市商索价、只在行情单边移动时选择性成交（Free Option）。
4. **OFA 竞价公平与私有提交通道**：订单流拍卖必须防止单一 Solver 窥探其他竞争者报价（采用密封竞价或提交后公开）。获胜交易通过私有 RPC / Builder 中继上链，降低被公共内存池三明治攻击的概率，同时监控获胜 Solver 是否存在长期异常负滑点或定向偏袒。

---

## 4. 控制清单

优先级：P0 必须上线前就绪；P1 规模化必备；P2 成熟运营强化。

| ID | 控制项 | 要防什么 | 优先级 | 怎么验证 |
|---|---|---|---|---|
| DXS-C01 | 核心池合约不可升级或受时间锁严格隔离，与外围路由零资金耦合 | 外围变更波及核心本金 | P0 | 核对核心池 proxy/owner 状态与路由余额不变量 |
| DXS-C02 | 外围路由所有回调严格按工厂 + `CREATE2` 校验 `msg.sender` | 假池子回调抽干用户授权 | P0 | 跑负向测试 `DXS-T02` 与源码/字节码审查 |
| DXS-C03 | 外围路由交易结束保持零代币残余，且禁止对任意目标执行未校验 `call` | 残余资产扫荡与任意调用盗币 | P0 | Foundry 不变量测试 + `DXS-T01` |
| DXS-C04 | 用户授权默认走短有效期 Permit2 `SignatureTransfer` + `witness` 绑定 | 无限授权长期暴露与参数替换 | P0 | 检查前端签名结构与 EIP-712 域分隔符 |
| DXS-C05 | 建池初始化与发射台毕业迁移原子化，且校验初始价格偏离 | 抢跑建池劫持初始价格 | P0 | 主网分叉回放 `DXS-T06` |
| DXS-C06 | 报价 API 返回的路由目标、选择器与滑点下限经客户端白名单 + 仿真复核 | 报价接口被攻破篡改 calldata | P0 | 注入篡改报价响应，验证前端拦截（`DXS-T05`） |
| DXS-C07 | 前端启用注册局锁、硬件 MFA、SRI/CSP 及 5 分钟产物哈希巡检 | DNS/CDN 劫持替换钓鱼页面 | P0 | 查域名锁、CSP 响应头与巡检告警日志 |
| DXS-C08 | Hook 上架执行权限位审计、白名单分级与默认路由隔离 | 恶意 Hook 暗扣费用或耗尽 Gas | P0 | 查 Hook 登记表与 `DXS-T03` 仿真拦截 |
| DXS-C09 | Intent/RFQ 结算合约链上强制校验用户签名限价、收款人与 `deadline` | 恶意 Solver 负滑点成交或重放 | P0 | 执行 `DXS-T04` 与 `DXS-T08` 负向用例 |
| DXS-C10 | Solver 接入实行链上保证金、违约率熔断与自动降权罚没 | 免费期权违约与恶意抢单不履约 | P1 | 模拟 Solver 连续违约，验证自动踢出与罚没记录 |
| DXS-C11 | OFA 竞价采用密封报价与私有中继提交，并按周审计成交盈余分布 | 订单流泄露与三明治夹击 | P1 | 抽检最近 7 天成交回执与公共内存池暴露率 |
| DXS-C12 | 协议费金库与运营多签隔离，且费率开关受上限约束与时间锁保护 | 恶意调高费率抽水或金库被盗 | P0 | 查合约 `MAX_FEE` 常量与多签/时间锁配置（`DXS-T07`） |
| DXS-C13 | 链上实时监控池子 TVL 骤降、异常价差、路由残留与大额 `approve` | 漏洞被利用数小时后才察觉 | P0 | 测试网回放攻击交易，确认 5 分钟内出 P1 告警 |
| DXS-C14 | 针对不可暂停核心池维护应急手册（前端熔断、授权撤回工具与 SEAL 联络） | 事发无总闸时手足无措 | P0 | 每季度完成 1 次桌面或测试网止血演练 |

---

## 5. 分级落地

| 档位 | 适用阶段 | 必须落地的控制项 | 建议人力与周期 |
|---|---|---|---|
| **最小可行（MVP）** | 新上线现货 AMM / 单链 DEX | `DXS-C01`–`DXS-C07`、`DXS-C12`–`DXS-C14`：不可变核心 + `CREATE2` 回调校验 + Permit2 短签名 + 域名锁与前端哈希巡检 + 核心异常告警 + 不可暂停止血手册 | 1 名协议工程师 + 1 名安全/前端工程师，约 3–4 周 |
| **标准（Standard）** | 多链 CLAMM / 引入 Hooks 或聚合路由 | 全部 P0 + `DXS-C08`、`DXS-C09`：Hook 分级白名单与仿真护栏、报价 API 独立仿真哨兵、Intent 链上限价硬校验、季度演练与赏金对接（[X13](X13-disclosure-bounty-ops.md)） | 2–3 名安全与路由工程师，约 2–3 个月 |
| **成熟（Mature）** | 头部多链现货 DEX / 完整 Intent 与 OFA 网络 | 全部 P0 + P1（`DXS-C10`、`DXS-C11`）：Solver 保证金与自动罚没、密封 OFA 竞价公平审计、多链 7×24 自动熔断前端路由、常态化白帽与 SEAL 联动 | 专职协议安全 + 交易风控 + 值班团队，持续运营 |

---

## 6. 落地做法与工程验收门禁

### 6.1 发布与路由门禁配置（示例）

每次升级外围路由、新增 Hook 白名单或变更报价引擎前，流水线自动校验以下门禁清单，任何 P0 项失败即阻断发布（通用上线评审见 [T04 上线门禁清单](../templates/T04-go-live-gate.md)）：

```yaml
# dex-spot-gate.yaml（示例）
release: "spot-router-v3.2"
commit: "<git-commit-hash>"
chain: "ethereum"
p0_gates:
  router_callback_create2_verified:  {status: pass, test: "DXS-T02"}
  router_zero_residual_invariant:    {status: pass, test: "DXS-T01"}
  permit2_witness_and_short_ttl:     {status: pass, max_deadline_sec: 1800}
  hook_allowlist_flags_audited:      {status: pass, disallowed_flags: ["UNAUDITED_RETURN_DELTA"]}
  quote_api_sim_sentinel_enabled:    {status: pass, interval_sec: 300}
  fee_cap_and_timelock_verified:     {status: pass, max_protocol_fee_bps: 25}
  frontend_sri_csp_dns_lock:         {status: pass, evidence: "dns-lock-2026-12-01.txt"}
decision: "approve"
```

### 6.2 核心不变量验证门禁（Foundry 示例）

在 CI 合并和主网分叉回归中，把“路由零残留、结算限价、回调防伪造”写成机器自动执行的不变量测试：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface ISpotRouter {
    function uniswapV3SwapCallback(int256 amount0Delta, int256 amount1Delta, bytes calldata data) external;
}

/// 工程验收门禁示例：验证路由零残余与回调调用者校验（占位接口需替换为真实合约）
contract SpotDexInvariantGate {
    // ✅ 不变量 1：任何兑换或聚合调用结束后，路由不应滞留用户代币或意外授权余额
    function checkRouterZeroResidual(address router, address[] calldata tokens) external view {
        for (uint256 i = 0; i < tokens.length; i++) {
            (bool ok, bytes memory ret) = tokens[i].staticcall(
                abi.encodeWithSignature("balanceOf(address)", router)
            );
            require(ok && abi.decode(ret, (uint256)) == 0, "ROUTER_RESIDUAL_BALANCE");
        }
    }

    // ✅ 不变量 2：未从工厂 CREATE2 派生的假池子直接触发回调必须回滚
    function checkSpoofedCallbackReverts(ISpotRouter router, bytes calldata spoofData) external {
        try router.uniswapV3SwapCallback(1e18, 0, spoofData) {
            revert("SPOOFED_CALLBACK_NOT_BLOCKED");
        } catch {}
    }

    // ✅ 不变量 3：Intent 结算后用户净到账必须大于等于签名限价
    function checkSettlementLimit(uint256 actualReceived, uint256 signedMinOut) external pure {
        require(actualReceived >= signedMinOut, "NEGATIVE_SLIPPAGE_FILL");
    }
}
```

### 6.3 P0 负向验证测试表（DXS-T01–DXS-T10）

上线前必须在主网分叉环境全部跑通以下 10 条负向验证用例，并归档测试报告：

| 用例 ID | 攻击/失效场景 | 构造方式 | 预期结果（必须通过） | 对应控制 |
|---|---|---|---|---|
| DXS-T01 | 路由残余额度抽干 | 预设用户对路由有残余 ERC-20 授权，第三方构造 `multicall` 或任意目标调用尝试转走用户资产 | 路由拒绝任意外部 `call`，非本人授权无法被他人动用 | DXS-C03 |
| DXS-T02 | 伪造池子回调 | 攻击合约冒充 V3/V4 池子直接调用路由回调并指定受害者为付款人 | `CREATE2` 校验失败并立即回滚 | DXS-C02 |
| DXS-T03 | 恶意 Hook 改写 Delta 或耗尽 Gas | 部署返回异常 Delta 或死循环的 Hook 接入路由仿真与执行测试 | 路由仿真识别偏离/超 Gas 并拒绝经该 Hook 自动路由 | DXS-C08 |
| DXS-T04 | Solver 负滑点履约 | Solver 提交低于用户 EIP-712 签名 `minAmountOut` 1 wei 的结算交易 | 结算合约直接回滚，用户资产零扣划 | DXS-C09 |
| DXS-T05 | 前端路由 calldata 遭篡改 | 在测试环境篡改报价 API 响应中的 `to` 或 `recipient` 地址 | 前端白名单与本地校验拦截签名并触发 P1 告警 | DXS-C06 |
| DXS-T06 | 建池初始化价格抢跑 | 模拟攻击者先以 100 倍偏移价调用 `initialize` 再让迁移交易上链 | 原子建池或价格偏离校验触发回滚，流动性不失血 | DXS-C05 |
| DXS-T07 | 暂停与升级越权越界 | 用紧急守护者尝试升级核心池、提取用户本金或把协议费设超 `MAX_FEE` | 全部回滚；守护者仅能停外围路由/新池索引 | DXS-C01 / C12 |
| DXS-T08 | Permit2 过期或重放签名 | 复用已消耗 `nonce` 或修改 `witness` 收款人后重放用户签名 | Permit2 校验失败回滚，签名无法跨单或跨链复用 | DXS-C04 / C09 |
| DXS-T09 | 非标准代币（转账税/零返回）路由滞留 | 用收 2% 税代币执行多跳兑换并验证路由余额 | 路由按实际到账差额记账，结束后余额归零 | DXS-C03 |
| DXS-T10 | Solver 确定性报价违约逃单 | 模拟行情偏移 1% 后 Solver 连续 3 次拒不履约 | 调度层自动降权摘除并记录可罚没证据 | DXS-C10 |

---

## 7. 运营、监控与应急恢复

### 7.1 链上异常与前端 5 分钟哨兵

现货 DEX 的检测系统必须同时盯住**链上账务**与**链下入口**（通用告警引擎见 [X07 检测与响应工程](X07-detection-response-engineering.md)）：

| 监控对象 | 规则逻辑（示例阈值） | 级别 | 自动或值班动作 |
|---|---|---|---|
| **池子 TVL 骤降** | 单池 5 分钟净流出超该池 TVL 10%，且无对应 LP 正常赎回事件 | P1 | 立即拉起响应群，前端摘除受影响池路由 |
| **价格冲击异常** | 核心池即时价与外部基准价偏离超 5% 持续 3 个区块，或同块内出现多笔反向大额套利 | P1 | 排查预言机/舍入/Hook 异常，暂停依赖该池的聚合路由 |
| **路由余额与授权异常** | 外围路由任一主流代币余额 > 0，或出现大额批量 `transferFrom` 集中转往新 EOA | P1 | 判定路由回调或授权被利用，触发路由撤权应急预案 |
| **Hook 与协议费变更** | 白名单 Hook 代理实现变更、费率突变或未知高权限 Hook 交易量激增 | P1 | 前端自动降级该 Hook 路由并弹出高危横幅 |
| **前端 5 分钟哈希与报价仿真哨兵** | 每 5 分钟从多地域无头节点抓取生产前端 HTML/JS 哈希、DNS/TLS 证书，并用固定交易对请求报价 API 后在独立 RPC 节点做 `eth_call` 仿真，核对 `to`、`recipient` 与实际到手金额 | P1 | 任一哈希不匹配、DNS 变更或仿真资金流向非白名单地址，立即切维护页并呼叫安全值班 |

下面给出前端 5 分钟哈希与报价仿真哨兵的最小校验脚本骨架（示例），用于独立监测入口是否遭劫持：

```bash
#!/usr/bin/env bash
# dex-frontend-quote-sentinel.sh（示例，每 5 分钟独立节点执行）
set -euo pipefail
APP_URL="https://app.example-dex.xyz"
QUOTE_API="https://quote.example-dex.xyz/v1/quote?in=USDC&out=WETH&amt=1000000000"
ALLOW_ROUTERS="0x1111111111111111111111111111111111111111,0x2222222222222222222222222222222222222222"

# 1. 校验首页入口哈希与发布清单是否一致
LIVE_HASH=$(curl -fsSL "$APP_URL" | sha256sum | awk '{print $1}')
if [ "$LIVE_HASH" != "$EXPECTED_INDEX_HASH" ]; then
  echo "P1 ALERT: frontend HTML hash drift: $LIVE_HASH"
fi

# 2. 拉取报价并校验目标路由合约是否在白名单内，再用独立 RPC 做 eth_call 仿真
QUOTE_JSON=$(curl -fsSL "$QUOTE_API")
TARGET_TO=$(echo "$QUOTE_JSON" | jq -r '.tx.to')
CALLDATA=$(echo "$QUOTE_JSON" | jq -r '.tx.data')
if [[ ",$ALLOW_ROUTERS," != *",$TARGET_TO,"* ]]; then
  echo "P1 ALERT: quote API returned non-allowlisted router: $TARGET_TO"
fi
cast call "$TARGET_TO" "$CALLDATA" --from "$PROBE_WALLET" --rpc-url "$INDEPENDENT_RPC" >/dev/null
```

> 💡 注意：哨兵必须跑在独立于前端 CDN 和主业务 RPC 的网络环境中，避免与受害前端共享同一条被污染的解析或节点链路。

### 7.2 核心池不可暂停时的应急止血流程

如果核心 AMM 池不可升级且无暂停开关（如 Uniswap v2/v3 或过期暂停窗口的池子），团队绝不能陷入“无开关就不作为”的误区，必须按以下 5 步在 30 分钟内收窄损害面（通用响应协作见 [A09 事件响应](../assessment/A09-incident-response.md) 与 [X13 漏洞披露、赏金与安全社区协作](X13-disclosure-bounty-ops.md)）：

```mermaid
sequenceDiagram
  participant S as 监控与报价哨兵
  participant O as 安全值班
  participant FE as 官方前端与聚合器
  participant G as 守护者多签
  participant C as SEAL / 社区渠道
  S->>O: P1 路由残余抽干或池子骤降
  O->>FE: 下线受影响路由与池子入口
  O->>G: 暂停可控外围模块并隔离费金库
  O->>C: 发布核验地址的撤权指引并联动 SEAL 911
  C-->>O: 协同追踪、冻结与白帽救援复核
```

读图要点：
- **先断新增，再缩存量**：前端与聚合器摘除在 5 分钟内阻断新受害者，紧接着通过外围暂停与授权撤回压缩已有 `allowance` 暴露面。
- **核心不可停不等于无作为**：费用金库隔离、高危授权清单通知和 SEAL/交易所联动都在链上无暂停开关的情况下直接减少最终损失。
- **局限**：对已签署无限授权且长期不看公告的冷钱包用户，项目方无法代为撤销授权，因此事前默认推行 Permit2 单次签名才是治本方案。

具体执行节奏（示例）：

1. **切断官方路由与入口（0–5 分钟）**：立即在官方前端下线受影响池或外围路由版本，禁止新用户继续授权或注入流动性，并同步通知主流聚合器（如 1inch、CoW、Matcha）与钱包商屏蔽受影响路由地址。
2. **隔离可控外围与金库（5–15 分钟）**：若外围路由、费用收集器或 Solver 结算合约具备守护者开关，立即按权限手册暂停；将尚未归集的协议费金库隔离或切换至安全多签。
3. **封堵残余授权暴露面（10–25 分钟）**：如果漏洞在外围路由而非核心池，立即核查仍有剩余授权的高价值用户地址，在官方渠道发布带校验合约地址的一键撤销授权指引（如 Revoke 工具与独立核对方法）；对已获授权的白帽救援方案，先完成多签法务与技术复核再执行。
4. **联动行业安全网络（15–30 分钟）**：通过 [X13](X13-disclosure-bounty-ops.md) 预置通道联系 SEAL 911、赏金平台、主流 CEX 充提风控与跨链桥团队，共享攻击者地址、资金流向与合约特征，协助追踪冻结和抢先救援。
5. **证据留存与分阶段恢复**：固定攻击交易哈希、前端构建产物与报价日志；修复版本必须重新走完第 6 节门禁与 `DXS-T01`–`DXS-T10` 全部负向测试，并在公开复盘中明确已修复边界与用户遗留授权清理进度。

> ⚠️ 警告：发布撤销授权公告时，严禁只发短链或第三方陌生页面。攻击者会在事故后 5 分钟内投放高仿“官方撤权页面”二次钓鱼。官方公告必须附完整合约地址、区块浏览器校验链接与只读核对步骤。

---

## 8. 失效案例映射

以下案例均基于公开复盘与安全分析核对，完整技术复盘见 [32 事故案例库](../chapters/32-incident-casebook.md) 与 [C00 以太坊](../chains/C00-ethereum.md)。

| 时间与事件 | 影响与公开口径（事发时估值） | 失效架构层与绕过控制 | 对现货 DEX 运营的核心教训 |
|---|---|---|---|
| **2023-04 SushiSwap RouteProcessor2**（以太坊等 14 条链） | 约 330 万美元（项目方与安全分析公开口径；含后续白帽救援） | 外围路由回调缺少工厂/`CREATE2` 校验，绕过 `DXS-C02` / `DXS-C03` | 核心池安全不代表外围安全；路由绝不能信任调用者传入的池地址，长期无限授权是最大放大器 |
| **2023-11 KyberSwap Elastic**（以太坊等多链） | 受影响资产约 5,620 万美元（官方口径） | CLAMM 边界舍入缺陷 + 核心池不可暂停，凸显 `DXS-C13` / `DXS-C14` 价值 | 不可暂停核心池一旦失守，毫秒级监控、秒级前端熔断和 LP 撤资引导是唯一防线 |
| **2023-09 Balancer 前端 DNS 劫持** & **2025-11 Balancer v2**（多链） | 2023 前端事件约 23.8 万美元（公开报道）；2025 v2 约 9,480 万至 1.28 亿美元（项目方与早期报道口径差异） | 2023 绕过域名与前端监控（`DXS-C07`）；2025 舍入累积且老池超出暂停窗口（`DXS-C14`） | 前端入口与链上合约同等致命；必须盘点老池是否仍可暂停并预设无开关止血方案 |
| **2024-03 ParaSwap AugustusV6**（以太坊等多链） | 约 2.4 万美元被攻击者取走，白帽抢先救援约 340 万美元（项目方与安全公司公开披露） | 新版路由回调校验缺陷波及新授权用户，命中 `DXS-C02` / `DXS-C04` / `DXS-C14` | 新路由上线必须限流灰度、走 Permit2 单次授权并具备实时路由下线与白帽协同机制 |

> 💡 注意：案例事实以公开项目方复盘与安全机构分析为准，不同统计时点与白帽归还口径会导致金额存在差异。

---

## 9. 评估检查点

- [ ] **DXS-1** 核心池升级/权限边界已书面化并与外围路由资金隔离。
- [ ] **DXS-2** 外围路由全部回调已通过工厂 + `CREATE2` 校验，无用户可控池地址。
- [ ] **DXS-3** 外围路由满足零代币残余不变量，且不存在未校验目标的任意外部 `call`。
- [ ] **DXS-4** 前端默认启用 Permit2 短有效期单次签名并绑定 `witness`（收款人、最低输出）。
- [ ] **DXS-5** 新池建池与毕业迁移采用原子化或价格偏离校验，防初始化抢跑。
- [ ] **DXS-6** 报价 API 返回的路由目标与 calldata 在客户端经白名单与仿真双重校验。
- [ ] **DXS-7** 域名启用注册局锁与硬件 MFA，前端部署 SRI/CSP 及 5 分钟哈希巡检。
- [ ] **DXS-8** Hook 上架前完成权限位审计、白名单分级，未验证 Hook 不进入默认聚合路由。
- [ ] **DXS-9** Intent/RFQ 结算合约在链上硬性校验用户签名限价、收款人与过期时间。
- [ ] **DXS-10** Solver 具备链上保证金、违约率监控与自动降权/罚没机制。
- [ ] **DXS-11** OFA 订单流竞价采用密封报价与私有提交，定期审计成交盈余公平性。
- [ ] **DXS-12** 协议费率存在不可绕过的链上硬上限，费金库与路由权限分离。
- [ ] **DXS-13** 已部署池子 TVL 骤降、异常价差、路由残留与前端报价哨兵四类 P1 告警。
- [ ] **DXS-14** 已制定不可暂停核心池的 30 分钟应急手册，并在最近 90 天内完成演练。

**把检查结果写进报告（对照表）：**

| 检查结果 | 报告结论写法 | 严重性建议 |
|---|---|---|
| DXS-2 / DXS-3 / DXS-9 任一不通过 | “路由回调校验或结算限价约束缺失，可导致用户授权资产直接被抽干” | 严重 |
| DXS-5 / DXS-6 / DXS-7 任一不通过 | “建池入口或前端报价链路可被劫持，存在用户盲签失资风险” | 高 |
| DXS-8 / DXS-12 不通过 | “Hook 扩展沙盒或协议费上限失控，存在定向抽水或 DoS 风险” | 高 |
| DXS-4 / DXS-10 / DXS-11 缺失 | “授权暴露窗口过长或 Intent/OFA 竞价机制存在免费期权与公平性缺陷” | 中到高 |
| DXS-13 / DXS-14 缺失或超 90 天未演练 | “不可暂停架构下检测与应急止血能力不足” | 中到高 |

---

## 10. 常见误区

| 误区 | 事实 |
|---|---|
| “核心 AMM 合约不可升级、审计完美，DEX 就安全了” | 外围路由、Permit2 授权、Hook 插件与前端报价接口占据了近年现货 DEX 事故的绝大多数入口。 |
| “路由只是转发工具，不存钱，风险很小” | 路由虽不存钱，却持有成千上万用户的 `approve` 额度，一个回调校验缺陷就能跨池抽干用户钱包。 |
| “支持无许可 Hook 就不能做任何前端限制” | 链上无许可不等于官方前端必须无差别路由；分级白名单与风险提示是前端最基本的责任边界。 |
| “Intent 订单由 Solver 竞价，一定对用户更安全” | 如果没有链上限价硬校验、短有效期与保证金罚没，Solver 照样能通过违约选单和负滑点收割用户。 |
| “核心池没有暂停开关，出事只能发推等死” | 下线官方与聚合器路由、发布核验后的撤权指引、隔离费金库并联动 SEAL 仍能大幅减少后续损失。 |

---

## 11. 术语表

| 术语 | 说明 |
|---|---|
| 外围路由（Periphery Router） | 负责多跳拆单与资产打包的无状态辅助合约，不应长期持有资金 |
| Permit2 | 支持链下签名、单次限额与短过期时间的通用代币授权合约 |
| Witness 签名 | 在 Permit2 签名摘要中附加业务约束（如收款人与最低输出量）的校验字段 |
| Singleton 架构 | 将全部资金池账本合并至单一合约以节省多跳转账 Gas 的 DEX 架构 |
| 闪电记账（Flash Accounting） | 交易内先记录各代币净差额（Delta），结束前一次性净额结清的记账方式 |
| Hook | 在 Singleton 池生命周期钩子点执行的外部扩展合约 |
| Intent（意图订单） | 用户签署结果约束而非具体执行路径的声明式交易订单 |
| Solver（求解器） | 竞争履约 Intent 并提交链上结算交易的链下执行主体 |
| OFA（订单流拍卖） | 将用户订单流导向受控竞价通道以返还 MEV 价值的拍卖机制 |
| 免费期权（Free Option） | 对手方拿到确定性报价后只在行情有利时履约、不利时违约的非对称套利 |

> 🪞 反思：查一下你最近用过或负责维护的现货 DEX——你的钱包还留着几个已废弃旧版本路由合约的无限 ERC-20 授权？如果你的报价 API 今天被换成恶意返回地址，前端能在用户弹窗签名前自动拦住吗？

---

## 12. 动手练习与思考题

### 动手练习

1. **授权暴露面盘点（15 分钟）**：选一个你常用的测试或主网地址，在区块浏览器检查所有对 DEX 路由或聚合器的 `Approval` 记录，区分“仍在使用的 Permit2 / 新路由”与“已废弃旧路由”，列出应立即清零的条目。
2. **报价仿真哨兵原型（25 分钟）**：为你熟悉的现货 DEX 报价 API 写一个定时检查脚本，每 5 分钟拉取一次固定金额 `USDC → WETH` 报价，验证返回 `to` 是否在路由白名单中，并输出 `minAmountOut` 与参考价的偏离百分比。
3. **30 分钟无开关止血推演**：假设核心池不可暂停，外围路由刚刚出现 `DXS-T02` 类回调漏洞。按第 7.2 节五步写出你的团队分工清单、聚合器屏蔽通知名单与防二次钓鱼的撤权公告草稿。

### 思考题

1. 团队把现货 AMM 核心池设为不可升级且无暂停开关，同时把多跳聚合路由做成可升级外围合约。如果某天外围路由被曝出回调函数缺少池子地址校验，且有 5,000 名用户对其授予了无限 ERC-20 额度，你在 30 分钟内应按什么顺序止血？为什么单靠下线前端不够？
2. 你在运营一个支持自定义 Hooks 的 Singleton DEX（类似 Uniswap v4）。某项目申请把一个带 `beforeSwap` 动态费率和外部收益逻辑的 Hook 加入官方前端白名单。你会从哪四个维度审查该 Hook 的风险？如果协议本身允许无许可建池，前端应如何做风险分层而不是“一刀切”禁止或放行？
3. 在 Intent / RFQ 现货架构中，某个头部 Solver 长期靠略优报价拿下 70% 的订单流，随后被监测到在行情剧烈波动时频繁对不利报价选择违约不履约，只在行情有利时成交。这暴露了什么机制缺陷？你会从结算合约、保证金罚没与竞价调度三层如何堵住它？
