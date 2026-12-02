# X00 架构与运营全景地图：全库知识矩阵与单点主讲索引

> 学习目标：读完本章，你能——
> 1. 用一张**全库知识总图**定位"主线原理（01–33）× 链专题（C00–C08）× 评估（A01–A11）× 架构运营（X01–X39）× 实战靶场"的完整对应关系。
> 2. 用**单点主讲索引**和**单章四层闭环**判断自己机构的哪个控制点是空白，并按角色排出阅读顺序。
> 3. 知道本篇哪些边界留给了外部官方规范，以及遇到这些情形时去哪里补。
>
> 适用角色：第一次打开本手册或架构组的读者、要给团队排学习计划的安全负责人
> 前置章节：无。建议先扫一眼 [X01 安全治理与控制矩阵](X01-security-program-controls.md) 的第 1 节
> 最后核对：2026-12-02

## 0. 全库知识覆盖总图（原理 × 链专题 × 评估 × 架构运营 × 靶场）

下表把本仓库全部五大模块收敛到同一张总图，方便按安全主题一站式定位对应章节与动手靶场：

| 安全主题 | 主线原理（01–33） | 链专题（C00–C08） | 评估与模板（A/T） | 架构与运营（X01–X39） | 动手靶场（`code/`） |
|---|---|---|---|---|---|
| EVM 合约、DEX 与 DeFi 经济安全 | [03](../chapters/03-evm-solidity-basics.md)–[11](../chapters/11-defi-economic-security.md)、[31](../chapters/31-audit-testing-workflow.md) | [C00](../chains/C00-ethereum.md)、[C01](../chains/C01-bnb-chain.md)、[C02](../chains/C02-tron.md) | [A04](../assessment/A04-defi-protocol-review.md)、[A08](../assessment/A08-reproduce-attacks.md) | [X24](X24-dex-spot-amm-intent-ops.md)、[X25](X25-dex-perp-clob-ops.md)、[X28](X28-defi-project-ops.md)、[X35](X35-nft-gamefi-ops.md)–[X38](X38-dao-governance-ops.md) | `snippets/`、`foundry-demos/`、`ranges/minilend/`、Echidna/Halmos |
| 非 EVM 与主流 Rollup / 跨链 | [12](../chapters/12-cross-chain-bridges.md)–[14](../chapters/14-zk-proof-systems.md) | [C03](../chains/C03-mantle.md)–[C08](../chains/C08-rollups-op-arb-zkevm.md) | [A04](../assessment/A04-defi-protocol-review.md)、[A05](../assessment/A05-listing-due-diligence.md) | [X26](X26-chain-foundation-client-ops.md)、[X27](X27-l2-bridge-oracle-ops.md) | `non-evm/solana-vault`、`sui-move-lending`、`zk-circom-underconstrained` |
| 链层、模块化 DA、MEV 与中间件 | [16](../chapters/16-consensus-chain-security.md)、[17](../chapters/17-node-rpc-infrastructure.md)、[18](../chapters/18-enterprise-blockchain-security.md)、[19](../chapters/19-modular-da-mev-middleware.md) | [C00](../chains/C00-ethereum.md)、[C08](../chains/C08-rollups-op-arb-zkevm.md) | [A11](../assessment/A11-blockchain-system-testing.md) | [X03](X03-production-infra-security.md)、[X26](X26-chain-foundation-client-ops.md)、[X30](X30-staking-validator-ops.md) | 交互实验 `rpc-quorum-lab`、`confirmation-depth-lab` |
| 研发环境、供应链、钱包与硬件底层 | [15](../chapters/15-account-abstraction-wallets.md)、[20](../chapters/20-wallet-key-management.md)–[24](../chapters/24-physical-account-security.md)、[28](../chapters/28-dapp-connector-compiler-hardware.md) | [C06](../chains/C06-ton-tma.md)、[C07](../chains/C07-bitcoin.md) | [A03](../assessment/A03-exchange-contracts-wallets.md)、[A06](../assessment/A06-operational-key-security.md) | [X04](X04-delivery-supply-chain.md)、[X05](X05-dev-env-ai-coding-security.md)、[X06](X06-mobile-client-security.md)、[X12](X12-tee-hsm-key-ceremony.md)、[X31](X31-wallet-vendor-security.md) | `non-evm/vyper-reentrancy`、`foundry-demos/test/EIP7702.t.sol` |
| 交易所、托管、签名架构与追回 | [25](../chapters/25-custody-exchange-ops.md)–[27](../chapters/27-fund-tracing-response.md)、[33](../chapters/33-signing-path-2026.md) | [C02](../chains/C02-tron.md)、[C07](../chains/C07-bitcoin.md) | [A03](../assessment/A03-exchange-contracts-wallets.md)、[A09](../assessment/A09-incident-response.md)、[T08](../templates/T08-control-matrix-risk-register.md)–[T12](../templates/T12-security-architecture-review.md) | [X14](X14-exchange-architecture-overview.md)–[X23](X23-cex-reserves-solvency.md)、[X32](X32-custodian-security.md)、[X33](X33-market-maker-security.md) | `offchain-ops/`（MiniEx 运营靶场，配 B70–B83） |
| AI 与前沿赛道（Agent/FHE/RWA/Meme） | [29](../chapters/29-ai-web3-security.md)、[30](../chapters/30-frontier-fhe-depin-rwa-memecoin.md) | — | [A05](../assessment/A05-listing-due-diligence.md)、[A10](../assessment/A10-case-binance-alpha-audit.md) | [X05](X05-dev-env-ai-coding-security.md)、[X29](X29-stablecoin-rwa-issuer-ops.md)、[X34](X34-agent-platform-security.md)、[X39](X39-privacy-protocol-ops.md) | 交互实验 `listing-scorecard`、`phishing-signature-lab` |

## 1. 一句话理解

这组 40 章回答的问题是：**一个 Web3 机构怎样把防御建成体系，并用工程门禁与恢复预案守住资金底线。** 它不重复"攻击怎样发生"（那是 01–33 章），而是按两条组织原则编写：**单点主讲（通用能力只在一个章节写透）** + **单章闭环（每个业务场景把设计、P0 验收门禁与恢复运营收拢在一章内）**。

## 2. 单章四层闭环

每个业务章（尤其是交易所 `X15–X25`）都按同一套四层闭环展开，不再拆成"设计 / 验收 / 恢复"三篇零散文档，方便研发、风控、安全与值班运营在同一章内对齐交付物：

| 层次 | 回答的问题 | 章节内的典型产出 |
|---|---|---|
| 业务需求层 | 要保护什么？资产和资金边界在哪里？ | 保护目标、信任边界图、核心资产与接口清单 |
| 架构逻辑层 | 授权、隔离和独立核验怎样划分？ | 参考架构、优先级控制清单、分级落地路径 |
| 工程验收层 | 协议和代码怎么落地？怎么证明控制没退化？ | 协议契约、配置示例、**P0 验收测试用例与上线门禁** |
| 运营恢复层 | 出事后怎样止血、对账、按证据恢复？ | **恢复状态机、暂停/放行决策矩阵、复盘回灌项** |

```mermaid
flowchart LR
    A["业务需求层<br/>保护目标与边界"] --> B["架构逻辑层<br/>授权与独立核验"]
    B --> C["工程验收层<br/>实现与 P0 门禁"]
    C --> D["运营恢复层<br/>止血·对账·恢复"]
    D -. 复盘回灌 .-> A
```

读图要点：
- 箭头表示单章内的推进顺序：从需求设计走到 P0 门禁和恢复状态机；虚线表示每次事故和演练的复盘必须回到保护目标与控制清单。
- 多数机构的短板在后两层：控制写在文档里却没有自动化门禁验收，出事时没有预先批准的暂停与放行路径。

## 3. 单点主讲索引（Single Source of Truth）

为了消除跨章重复，所有跨机构通用的基础设施与运营能力都在 **01 · 通用底座**（以及第三方机构视角 `X32`）设唯一主讲章；交易所、公链、DeFi 等业务章只写自身特异的接缝与状态机，涉及底层能力时直接引用下表：

| 通用能力 | 唯一主讲章 | 主讲范围（其他章不再重复展开） |
|---|---|---|
| 安全治理与控制矩阵 | [X01 安全治理与控制矩阵](X01-security-program-controls.md) | 资产分级、威胁—控制矩阵、六类控制与 90 天建体系 |
| 合规与标准映射 | [X02 标准与合规对照](X02-standards-compliance-map.md) | CCSS、ISO 27001、SOC 2、NIST CSF、MiCA/VASP 对照 |
| 云、网络与 K8s 生产底座 | [X03 生产基础设施安全](X03-production-infra-security.md) | VPC/零信任、K8s 加固、共同控制点与签名隔离网络 |
| 软件交付与供应链门禁 | [X04 软件交付与供应链安全](X04-delivery-supply-chain.md) | CI/CD 隔离、依赖混淆、SLSA v1.2、SCA+VEX、发布签名 |
| 研发终端与 AI 编程安全 | [X05 研发环境与 AI 编程安全](X05-dev-env-ai-coding-security.md) | 研发笔记本防投毒、假面试/IDE 恶意插件、AI Coding Agent/MCP/Rules 注入与防泄密 |
| 移动端与客户端 App 加固 | [X06 移动端与客户端 App 安全工程](X06-mobile-client-security.md) | iOS/Android 防逆向、证书绑定、交易展示防劫持、热更新签名 |
| SIEM / SOAR 与响应工程 | [X07 检测与响应工程](X07-detection-response-engineering.md) | 日志链路、链上+链下规则、SOAR 边界与 NIST 800-61r3 |
| 灾备演练与安全验证 | [X08 韧性与验证](X08-resilience-validation.md) | 红蓝对抗、桌面推演、BCP/DR 与安全度量月报 |
| 威胁情报与黑灰产追踪 | [X09 威胁情报与链上情报运营](X09-threat-intel-ops.md) | 情报采集研判、链上标签库、规则回灌 |
| 人员与内部威胁治理 | [X10 人员安全](X10-people-security.md) | 背景核查、防社工、特权账号与离职权限回收 |
| 底层硬件、TEE/HSM 与密钥仪式 | [X12 TEE、HSM 与密钥仪式](X12-tee-hsm-key-ceremony.md) | HSM/TEE 选型、FIPS 140-3、FROST Refresh 局限、气隙 QR 冷签与密钥仪式 |
| 漏洞披露、赏金与 SEAL 协作 | [X13 漏洞披露、赏金与安全社区协作](X13-disclosure-bounty-ops.md) | VDP、Immunefi 赏金条款、白帽谈判与 SEAL 战情室 |
| 第三方机构托管模型 | [X32 托管机构安全](X32-custodian-security.md) | 持牌托管商视角：客户资产隔离、审批策略、保险与外部审计 |

## 4. 四大模块 40 章总览

侧栏与本表统一采用「4 大组直接平铺章节」两级结构，方便按机构类型快速定位：

| 大组 | 章数 | 章节范围 | 覆盖内容 | 配套练习 |
|---|---|---|---|---|
| **01 · 通用底座** | 14 | [X00](X00-coverage-map.md)–[X13](X13-disclosure-bounty-ops.md) | 全景地图、控制矩阵、合规映射、生产基建、交付供应链、研发环境与 AI 编程、App 加固、检测响应、韧性验证、威胁情报、人员与团队、TEE/HSM 密钥仪式、披露与赏金 | B71、B73、B75、B76 |
| **02 · 交易所（CEX 与 DEX）** | 12 | [X14](X14-exchange-architecture-overview.md)–[X25](X25-dex-perp-clob-ops.md) | 交易所总览；CEX 账户访问、资产准入、撮合结算信用、链上钱包托管、财资法币支付、生产数据隔离、反欺诈与合规、资金交接对账、储备与偿付能力；DEX 现货/Intent 与永续/订单簿 | B72、B74、B79–B83 |
| **03 · 公链与项目方** | 5 | [X26](X26-chain-foundation-client-ops.md)–[X30](X30-staking-validator-ops.md) | 公链基金会与客户端、L2/跨链桥/预言机运营、DeFi 项目方安全运营、稳定币与 RWA 发行方、质押与验证者运营 | B75、B76 |
| **04 · 生态服务与垂直赛道** | 9 | [X31](X31-wallet-vendor-security.md)–[X39](X39-privacy-protocol-ops.md) | 钱包厂商、托管机构、做市与量化团队、AI Agent 平台、NFT/GameFi、预测市场、再质押/LST/AVS、DAO 治理、隐私协议与混币器 | B74、B77 |

## 5. 按角色的阅读顺序

| 你是 | 先读 | 再读 | 然后动手 |
|---|---|---|---|
| 刚入行的安全工程师 | X01 → X14 → X07 | 你所在业务线的对应章节 | B71 控制矩阵，B73 检测工程 |
| CEX 安全工程师 | X14 → X15–X21（各模块设计+验收+恢复闭环） | X22、X23 + 底座 X03–X05、X12 | B72、B74、B79–B83 |
| CEX 风控、账务、运营 | X17 → X22 → X23 | X15、X19、X21 | B79、B80、B82 |
| DEX / DeFi 安全负责人 | X24、X25 → X28 → X13 | X05、X27、X38、X36–X37 | B75、B76、`audit-amm`、`perp-lab` |
| 研发安全 / AppSec 工程师 | X04 → X05 → X06 | X03、X13、X20 | B75、`T04`、`T07` |
| 钱包或托管团队 | X31、X32 → X12 | X06、X18、X05 | B74、`signing-policy-lab` |
| 安全负责人（管理者） | X01 → X02 → X08 | X10、X11、X09、X13 | B77 毕业项目、`T08–T12` |

## 6. 有意没有展开的地方

下面这些主题在本组章节里只做了边界说明，没有单独成章。遇到时按"去哪里补"走：

| 主题 | 去哪里补 |
|---|---|
| 合约漏洞原理（重入、预言机、签名等） | 04–12 章与训练营阶段 0–7 |
| 具体链的差异（以太坊、BNB、TRON、Mantle、Solana、Move、TON、Bitcoin、Rollup） | 链专题 C00–C08 |
| 各辖区法律条文的细节 | 本书只写与安全直接相关的通用事实，条文以官方最新文本和法务意见为准 |
| 零知识证明系统的电路审计 | 14 章与 [B69 ZK 与跨链实现风险](../bootcamp/B69-zk-bridge-practice.md) |
| 非 Web3 传统金融机构（银行核心系统、保险精算） | X19（法币通道）与 X32（托管治理）可迁移，其余未单独成章 |

## 7. 怎样用这张地图自查

1. 复制第 3 节的**单点主讲索引**和第 4 节中与你机构相关的业务章清单，把"章节"列换成你机构里对应的**真实文档、门禁脚本或值班系统**。
2. 对每一章按第 2 节的四层打状态标签：有、部分、无。写不出对应系统或脚本的格子就是空白。
3. 优先补齐**工程验收层（P0 门禁）**与**运营恢复层（暂停/放行状态机）**的空白，再回头细化设计文档。
4. 每季度重新填一次，把结果写进 [X08](X08-resilience-validation.md) 的安全度量月报，并跟踪高危空白项的关闭周期。

## 8. 动手练习与思考题

### 动手练习

- 用第 2 节的四层模型和第 3 节的单点主讲索引，给你熟悉的一个机构（真实的或虚构的）打分，找出三个空白格，并按"影响 × 缺口"排序。
- 选一个空白格，写出补上它的第一周任务（责任人、要落地的门禁或脚本、验收标准）。

### 思考题

1. 为什么本篇把每个业务场景的"设计、P0 验收门禁与恢复运营"收拢在**同一章**内形成闭环，同时又把云底座、密钥仪式、研发环境等能力抽离到通用底座做**单点主讲**？
2. 如果只能先补一个空白格，你会先补"P0 工程验收门禁"还是"事故恢复路径"？各自的理由是什么？

> 🪞 **反思**：翻开你目前所在团队的安全文档库——同类规范（比如密钥管理、CI/CD 门禁、应急流程）是不是散落在三四个不同文档里且口径互相打架？如果明天发生线上事故，值班工程师能在 5 分钟内找到唯一可信的恢复手册吗？

建议配套：训练营链下 L3 的练习章见 [B70 链下 L3 导读](../bootcamp/B70-offchain-l3-guide.md)。
