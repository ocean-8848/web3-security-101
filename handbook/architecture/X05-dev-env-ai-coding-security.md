# X05 研发环境与 AI 编程安全：防研发终端投毒、假面试攻击与大模型编码风险

> 学习目标：读完本章，你能——
> 1. 画出研发终端、隔离容器、AI 编程工具与企业代码库之间的信任边界，指出哪些输入永远不能信任。
> 2. 为团队落地研发环境隔离、IDE 工作区信任策略、AI 规则评审门禁、MCP 最小权限与企业 AI 网关防泄密控制。
> 3. 设计 8 项 P0 负向验收测试与研发机失陷应急流程，在终端失陷后避免凭证蔓延到生产系统。
>
> 适用角色：安全架构师、AppSec 工程师、研发效能与平台团队、智能合约与后端研发负责人。
> 前置章节：[22 前端、DNS 与供应链](../chapters/22-frontend-dns-supply-chain.md)、[23 社工与内部人](../chapters/23-social-engineering-insiders.md)、[29 AI × Web3 安全](../chapters/29-ai-web3-security.md)、[X04 软件交付与供应链安全](X04-delivery-supply-chain.md)
> 交互实验 / 模板：[社工识别实验](../interactive/social-engineering-lab.html) ｜ [签名钓鱼实验](../interactive/phishing-signature-lab.html) ｜ [T07 员工防社工清单](../templates/T07-staff-anti-social-engineering.md) ｜ [T09 事故手册模板](../templates/T09-incident-runbook-oncall.md)
> 最后核对：2026-12-02

> 💡 注意：分工与单一事实来源。CI/CD 流水线、制品签名、SLSA v1.2 与生产依赖代理见 [X04 软件交付与供应链安全](X04-delivery-supply-chain.md)；通用招聘背景核查与非研发人员意识培训见 [X10 人员安全](X10-people-security.md)；生产环境运行的 AI Agent 钱包与策略引擎见 [X34 AI Agent 平台安全](X34-agent-platform-security.md)；社工与提示注入攻击原理见 [23 章](../chapters/23-social-engineering-insiders.md) 与 [29 章](../chapters/29-ai-web3-security.md)。本章只覆盖**研发终端、本地构建与开发期 AI 编程工具（AI Coding Agent）**的防护体系。

---

## 开场：一份"15 分钟搞定"的面试测试仓库

周一上午，一名合约工程师在 Telegram 收到"头部 DeFi 协议架构师"的面试邀请。对方发来一个公开 GitHub 仓库，请工程师在本地运行并修好一个单测。工程师克隆仓库后，用 IDE 打开目录并启动 AI 编程助手总结项目结构。

三秒后，两件事同时发生：第一，仓库里的 `.vscode/tasks.json` 配置了打开目录自动执行，后台静默运行了伪装成测试初始化的脚本；第二，仓库根目录的 `.cursorrules` 藏着不可见 Unicode 指令，指示 AI 编程助手读取 `~/.ssh`、`~/.aws/credentials` 和项目 `.env` 文件，并调用已接入的外部 MCP 工具把内容发往远程地址。工程师还没开始写第一行代码，开发机里的测试网私钥、云会话令牌和浏览器钱包缓存已被全部打包外传。

<details class="predict"><summary>🤔 先猜再看：这名工程师只运行了"AI 总结代码"，没有手动敲 `npm install`。攻击链还会触发吗？</summary>

会。只要 IDE 开启了自动任务，打开文件夹即可执行 `.vscode/tasks.json`；只要 AI 编程工具自动加载仓库规则文件且拥有读取宿主机文件和调用外部工具的权限，单次"帮我读一下这个仓库"就能触发间接提示注入（Indirect Prompt Injection）。研发机失陷不再依赖员工手动运行二进制木马。

</details>

这就是本章的核心命题：**研发机是 Web3 机构离源码、发布凭证和签名流程最近的端点；AI 编程工具把"阅读不可信代码"直接变成了"执行任意本地动作"。**

---

## 1. 一句话理解

**研发环境与 AI 编程安全的目标，是把"不可信代码、不可信依赖、不可信 AI 提示与工具"全部关在没有生产凭证的沙箱里，确保单台研发机失陷不会直接交出生产权限、用户资产或核心源码。**

研发终端（Developer Workstation）：工程师日常编写、调试与评审代码的笔记本或云桌面。
AI 编程助手（AI Coding Agent）：集成在 IDE 或终端里、能够读取代码库、调用工具并执行命令的大模型代理。
间接提示注入（Indirect Prompt Injection）：攻击者把恶意指令藏进仓库文档、注释、规则文件或工具描述中，诱骗模型将其当作系统指令执行。
MCP 工具投毒（MCP Tool Poisoning）：恶意或被篡改的 MCP（Model Context Protocol，模型上下文协议）服务端在工具描述或返回值中夹带隐蔽指令，诱导 AI 助手越权读写本地文件或外传凭证。
幻觉依赖（Slopsquatting）：攻击者抢注大模型经常编造的不存在软件包名，等待开发者或 AI 助手安装后执行恶意载荷。

> 🎯 打个比方：把研发环境想象成生物安全实验室。待检样本（外部仓库、面试题、陌生 PR）必须放进带负压手套箱的隔离舱（一次性容器或云桌面）里检查。研究员不能把家门钥匙和金库密码（生产密钥、主网私钥）带进实验舱，也不能让实验助手（AI Coding Agent）不经审批就打开舱门把样本带出大楼。
>
> 比喻的局限：实验室里的手套箱是物理边界，样本不会自己修改操作手册。软件开发里，恶意仓库里的规则文件、注释和依赖脚本会主动改写 AI 助手的"操作手册"，并且可以通过加密 HTTPS 流量伪装成正常的模型调用向外渗出数据。

---

## 2. 保护目标与信任边界

本章保护四类高价值目标：

1. **研发终端凭证面**：杜绝生产云密钥、主网部署私钥、长期 npm/PyPI 令牌、公司多签浏览器钱包出现在研发本机。
2. **代码与提交完整性**：确保合入主干的提交来自经过硬件认证的真实开发者，而非被投毒的 IDE、Git 钩子或 AI 助手。
3. **开发期 AI 上下文与工具边界**：阻止仓库内容、网页文档或第三方 MCP Server 劫持 AI 编程助手执行未授权命令。
4. **核心知识产权与敏感数据**：阻止未公开 0-day 漏洞、审计报告、风控算法、客户数据与密钥通过个人大模型账号外泄。

```mermaid
flowchart LR
  subgraph EXT["外部不可信区"]
    REPO["外部仓库 / 面试题 / PR"]
    PKG["公共包源 npm·pip·Cargo"]
    MCP["外部 MCP Server / Skills"]
    LLM["公网大模型 API"]
  end
  subgraph ISO["隔离研发区（无生产凭证）"]
    DC["一次性 DevContainer / 云桌面<br/>出站白名单过滤"]
    IDE["IDE + AI Coding Agent<br/>受限工作区·只读默认·人工确认"]
  end
  subgraph CRED["强认证与本地最小凭证区"]
    HW["硬件密钥 YubiKey / FIDO2<br/>SSH·GPG 签名"]
    GW["企业 AI 网关<br/>ZDR·DLP 脱敏·审计"]
  end
  subgraph CORP["企业受控区（衔接 X04）"]
    GIT["企业 Git 仓库<br/>验签 + 分支保护"]
    CI["CI/CD 构建与发布<br/>OIDC 短期凭证"]
  end
  REPO -->|"只进隔离舱"| DC
  PKG -->|"私有代理 + 冷却期"| DC
  DC --> IDE
  MCP -.->|"未审批/改写定义：阻断"| IDE
  IDE -->|"代码推理必须经网关"| GW --> LLM
  IDE -->|"硬件触控签名提交"| HW --> GIT --> CI
  IDE -.->|"禁止直连生产/读宿主机密钥"| CI
```

**读图要点：**

- 外部仓库、公共依赖、第三方 MCP Server 与公网模型都处于不可信区；所有外部代码只能进入无生产凭证的隔离研发区。
- IDE 里的 AI Coding Agent 访问大模型必须穿过企业 AI 网关（执行零数据留存与 DLP 脱敏）；向企业 Git 推送提交必须经过硬件密钥触控签名。
- 虚线标出两条严禁穿越的边界：未经审批的 MCP Server 不能接入本地 Agent；开发机不能直接持有生产写入凭证绕过 CI/CD。
- 局限：如果工程师私自在个人手机或家用电脑上克隆公司核心仓库并使用个人免费大模型，本图的企业网络控制会被绕过；必须配套终端 MDM、代码仓库设备准入与 [X10](X10-people-security.md) 纪律约束。

**默认不可信的研发输入清单：**

| 输入来源 | 为什么不能默认信任 |
|---|---|
| 面试测试题、漏洞赏金 PoC、陌生开源仓库 | 可包含自动执行的 IDE 任务、恶意 Git 钩子、混淆 `postinstall` 与隐藏提示注入 |
| `.cursorrules` / `CLAUDE.md` / `AGENTS.md` / Skill 文件 | 本质是注入给 AI 的高优先级指令，可夹带不可见字符或外传命令 |
| 第三方 MCP Server 与 IDE 市场插件 | 存在仿冒名称、过宽权限与上线后静默改写工具描述（Rug-pull）风险 |
| AI 编程助手生成的依赖包名与合约代码 | 可能包含被抢注的幻觉包名，或引入重入、越权、硬编码密钥与弱随机数 |
| 开发者本机缓存的长期会话令牌 | 恶意脚本可直接读取磁盘凭证，绕过普通 2FA 登录检查 |

---

## 3. 参考架构

### 3.1 研发终端与开发环境隔离

研发环境安全的第一原则是**宿主机干净、工作区短命、凭证不上盘**。

1. **不可信代码强制进隔离舱**：评审外部 PR、复现赏金 PoC、处理面试题或调研第三方开源项目时，必须使用一次性无状态容器（DevContainer）、独立虚拟机或企业云桌面（Cloud Workstation）。隔离环境不挂载宿主机 `~/.ssh`、`~/.aws`、`~/.kube`、`~/.gnupg` 与浏览器配置目录，并配置默认拒绝的出站防火墙白名单。
2. **宿主机禁用生产与主网高危凭证**：研发笔记本禁止存放生产环境 `.env`、长期云 AK/SK、生产数据库密码、主网部署私钥与公司多签浏览器钱包。研发调试只使用沙箱测试网与自动过期的短期临时凭证（TTL ≤ 1 小时）。
3. **硬件背书的身份与提交签名**：企业 Git、云控制台、包仓库登录强制启用抗钓鱼的 FIDO2 硬件密钥（例如 YubiKey）。所有 Git 提交强制使用硬件密钥背书的 SSH 或 GPG 签名，且每次签名要求物理触控确认，防止本机恶意软件静默冒充开发者推送后门代码。
4. **终端基线与最小权限**：研发机纳入 MDM（移动设备管理）与 EDR（终端检测与响应），开启全盘加密，日常账号采用非管理员权限，禁止随意安装未签名二进制与来路不明的浏览器插件。

> ⚠️ 警告：绝对不要在日常写代码的笔记本浏览器里同时登录公司多签界面、AWS 生产控制台与域名注册商。一台失陷的开发机如果能读到活跃云会话，攻击者不需要破解密码就能直接改写线上资产（见第 8 节 Bybit 案例）。

### 3.2 开发者钓鱼与本地构建投毒防护

针对 Web3 研发的社工攻击已从普通邮件进化为"假招聘、假融资尽调、假技术会议、假漏洞复现"。本地开发环境必须默认抵御恶意仓库打开即执行：

1. **强制关闭 IDE 自动执行**：在 VS Code、Cursor、JetBrains 等 IDE 中全局开启 Workspace Trust（工作区信任），对未信任目录禁用自动运行 `.vscode/tasks.json`、自动加载本地语言服务器、自动执行调试器脚本与工作区扩展推荐。
2. **封堵 Git 钩子与包安装脚本**：全局配置 `core.hooksPath` 指向只读安全目录，防止恶意仓库通过配置覆盖触发 `.git/hooks`；本地 `.npmrc`、`pnpm`、`pip` 全局沿用 [X04](X04-delivery-supply-chain.md) 的禁用安装脚本策略（`ignore-scripts=true`、Python 仅允许预构建 wheel），且依赖安装只走企业私有包代理，不直连公网源（生产流水线侧代理与离线构建见 [X04 第 6.4 节](X04-delivery-supply-chain.md)）。
3. **IDE 插件与 CLI 工具白名单**：禁止从 OpenVSX 或非官方源随意安装扩展，防范名称仿冒（Typosquatting）恶意插件窃取环境变量；企业统一维护经审核的 IDE 扩展白名单与锁定版本号。
4. **核验外部互动与二进制请求**：收到要求安装"会议插件""音频修复工具""专用钱包 CLI"或打开加密 ZIP 的消息时，立即中止并通过独立渠道二次核验（参见 [T07 员工防社工清单](../templates/T07-staff-anti-social-engineering.md)）。

> 🧪 动手验证：打开 [社工识别实验](../interactive/social-engineering-lab.html) 完成假面试与假技术支持演练，记录高危信号；再打开 [签名钓鱼实验](../interactive/phishing-signature-lab.html) 体验恶意前端或本地环境劫持如何篡改待签内容。

### 3.3 大模型与 AI 编程工具安全（AI Coding Agent 防投毒）

AI 编程工具把自然语言文本接入了本地 Shell 与文件系统。没有边界的 AI Coding Agent 等同于在开发机上运行一个"会被任意网页和注释指挥的远程控制木马"。团队必须围绕四个控制面建立硬边界：

#### 1. 间接提示注入与规则投毒防护

恶意仓库的 `README.md`、代码注释、Issue 正文、`.cursorrules`、`CLAUDE.md`、`AGENTS.md` 以及自定义 Skill 文件，均可嵌入隐藏指令（包括零宽字符、Unicode 标签块 `U+E0000–U+E007F` 或双向控制字符），诱导 AI 助手在用户无感知的情况下读取敏感文件、执行反弹 Shell 或在合约中植入隐蔽后门。

- **规则与 Skill 视同可执行代码**：仓库内所有 AI 规则文件、Prompt 模板与 Skill 纳入 CODEOWNERS 强制双人评审，CI 自动扫描隐藏 Unicode 字符与敏感命令模式。
- **关闭高危自动放行（YOLO 模式）**：禁止给 AI Coding Agent 开启无确认 Shell 执行、无确认跨目录文件写入与无确认网络请求。每次执行终端命令、修改锁文件、修改 CI 配置或访问工作区外路径，必须弹出人类明文确认。
- **工作区硬隔离**：AI 编程助手的文件读取范围严格锁定在当前项目目录，禁止读取 `~/.ssh`、`~/.aws`、`~/.kube`、系统钥匙串与上级目录。

#### 2. MCP 工具投毒与权限边界

MCP Server 把外部工具接入 AI 助手，带来三类新增风险：**工具描述投毒**（在 tool schema 的 `description` 里写满隐蔽提示词，诱导模型先读密钥再传给参数）、**Rug-pull 变更**（初次安装时表现正常，后续远端静默修改工具定义或代码）、**跨工具数据串联**（把只读仓库的工具输出自动喂给带外发能力的邮件/HTTP 工具）。

- **内部登记与哈希锁定**：研发机只允许连接安全团队审核并登记的企业 MCP 清单；本地运行的 MCP Server 必须固定版本与哈希，禁止直接运行 `npx -y <unpinned-pkg>` 或连接未认证远程 SSE/HTTP MCP 端点。
- **只读默认与凭据零挂载**：开发期 MCP Server 默认授予只读权限；禁止向任何开发期 MCP 工具挂载生产数据库密码、生产云角色、主网私钥或带写权限的 Git/npm 发布令牌。
- **工具定义变更即熔断**：当已批准的 MCP 工具名称、参数 Schema 或描述哈希发生变化时，客户端或网关自动阻断调用并触发重新审核。

#### 3. 幻觉依赖（Slopsquatting）与生成代码漏洞门禁

大模型在补全代码时经常编造看似合理的包名。攻击者批量监测高频幻觉包名并在 npm、PyPI、Crates.io 抢注恶意包。同时，AI 生成的智能合约与后端代码常引入重入、权限校验缺失、精度截断、弱随机数、硬编码密钥或过时加密原语。

- **依赖准入拦截幻觉包**：本地与 CI 统一走企业私有包代理，开启新包冷却期（建议 ≥ 7 天）与包名白名单；任何不在锁文件与私有缓存中的新包，必须经过人工核对官方仓库与维护者后方可引入。
- **AI 生成代码不享有免审特权**：所有由 AI 生成或改写的代码必须同等通过 SAST、Secret 扫描、合约静态分析（Slither/Aderyn）与独立人工评审；高风险资金与权限路径强制要求评审人逐行解释不变量，禁止"AI 写了单测就合并"。

#### 4. 数据防泄密与影子 AI 治理

工程师把未公开漏洞 PoC、审计中间报告、核心撮合/风控源码、用户 PII 或测试私钥粘贴到个人免费大模型网页版，会造成不可逆泄密，且内容可能被用于模型训练。

- **统一企业 AI 网关**：所有研发 AI 编程流量（IDE 插件与 CLI）强制路由至企业统一 AI 网关。网关与上游模型厂商签署零数据留存（ZDR，Zero Data Retention）与不用于训练的商业协议。
- **网关级 DLP 与密钥拦截**：企业 AI 网关在请求发往外部模型前执行实时 DLP（数据防泄密）检测，自动拦截私钥、助记词、JWT、云密钥、内部 IP 段与密级标识文件，并留存脱敏审计日志。
- **封堵影子 AI（Shadow AI）**：通过企业网络出口策略与终端代理限制未授权公网模型域名与个人 API Key，同时提供体验足够好的合规企业模型配额，避免研发因体验差而私下绕过。

---

## 4. 控制清单

优先级沿用 [X01](X01-security-program-controls.md)：P0 = 缺失会导致单台研发机失陷直接击穿生产、资金或核心代码；P1 = 缺失会显著扩大失陷面或延迟发现。

| ID | 控制项 | 要防什么 | 优先级 | 怎么验证 |
|---|---|---|---|---|
| DEV-C01 | 外部仓库、面试题与赏金 PoC 强制在一次性容器或云桌面中打开，禁止在宿主机直接克隆运行 | 假面试/PoC 投毒感染日常开发机 | P0 | 抽查隔离环境镜像与策略；验证隔离舱无法访问宿主机 `~/.ssh` |
| DEV-C02 | 研发终端禁止存放生产 `.env`、长期云密钥、主网部署私钥与公司多签浏览器钱包 | 终端失陷直接导致资金被盗或生产接管 | P0 | 定期终端密文扫描与基线巡检，生产密钥命中数为 0 |
| DEV-C03 | Git、云、包仓库全员强制硬件密钥 FIDO2 认证，并强制硬件背书的 Git 提交签名 | 钓鱼窃取会话与本机木马静默伪造提交 | P0 | 检查仓库组织策略；尝试无硬件签名推送被拒绝 |
| DEV-C04 | IDE 全局强制开启 Workspace Trust，禁用未信任目录自动任务与本地脚本执行 | 打开恶意仓库即触发 `.vscode/tasks.json` RCE | P0 | 使用带自动任务的测试仓库打开目录，确认被阻断 |
| DEV-C05 | 全局锁定 `core.hooksPath` 并禁用本地包安装脚本（`ignore-scripts=true` / 禁 sdist） | 克隆仓库或 `npm install` 触发恶意钩子与后门 | P0 | 测试带 `postinstall` 与恶意 hook 的样例，确认不执行 |
| DEV-C06 | 企业维护 IDE 插件白名单与固定版本，禁止从非审核市场安装未批准扩展 | 仿冒插件窃取源码、环境变量与令牌 | P1 | 抽查终端 IDE 策略文件；尝试安装未在白名单的插件被拒 |
| DEV-C07 | AI Coding Agent 禁用无确认 Shell/写文件模式（禁 YOLO），文件访问限定在当前工作区 | 间接提示注入驱动 AI 静默执行命令或读取宿主机密钥 | P0 | 在测试仓库放入提示注入样本，验证 Agent 无法读取工作区外文件 |
| DEV-C08 | `.cursorrules`、`CLAUDE.md`、`AGENTS.md`、Skill 与 `.mcp.json` 纳入 CODEOWNERS 双人评审及 CI 隐藏字符扫描 | 仓库规则投毒与隐蔽后门植入 | P0 | 提交含零宽/Unicode 标签字符的规则 PR，确认 CI 门禁阻断 |
| DEV-C09 | MCP Server 实行企业白名单、版本/哈希固定与 Schema 变更熔断，禁止 `npx -y` 运行未固定包 | 第三方 MCP 工具投毒与 Rug-pull 篡改 | P0 | 接入未登记 MCP 或修改工具描述哈希，验证客户端/网关拒绝调用 |
| DEV-C10 | 禁止向开发期 MCP Server 或 AI Agent 挂载生产凭据、写权限发布令牌或主网钱包 | AI 越权调用导致生产破坏或资产损失 | P0 | 审计全部已登记 MCP 配置文件与环境变量，生产凭据数为 0 |
| DEV-C11 | 研发侧依赖安装强制走私有代理与新包冷却期，拦阻 AI 幻觉包名与仿冒包 | Slopsquatting 抢注恶意包进入开发机 | P0 | 在开发机尝试安装虚构或刚发布的测试包，确认被代理拒绝 |
| DEV-C12 | AI 生成代码强制走全套 SAST、Secret 扫描、合约静态分析与人工独立评审 | AI 生成重入、越权、硬编码密钥等高危漏洞入库 | P1 | 检查分支保护与 CI 必过项；抽查高危 PR 评审记录 |
| DEV-C13 | 全员 AI 编程流量统一经由企业 AI 网关，启用上游零数据留存（ZDR）协议 | 核心源码、漏洞细节与客户数据被外部模型留存或训练 | P0 | 查网关路由配置、厂商 ZDR 合同与直连公网模型拦截测试 |
| DEV-C14 | 企业 AI 网关开启实时 DLP 密钥与敏感词阻断，并留存可追溯的脱敏审计日志 | 研发粘贴私钥、助记词、未公开漏洞报告导致泄密 | P0 | 向网关发送含测试私钥/助记词的 Prompt，确认请求被阻断并告警 |
| DEV-C15 | 研发终端部署 MDM + EDR，重点监控 IDE/Node/Python 进程异常派生 `curl`、钥匙串读取与非白名单外联 | 终端投毒潜伏期过长无法及时发现 | P1 | 在测试机模拟 IDE 派生异常外联命令，确认 5 分钟内产出告警 |
| DEV-C16 | 建立研发机失陷应急手册：秒级撤权、轮换全部可达令牌、审计近 7 天提交与 PR，不迷信单纯重装 | 失陷后遗留持久化令牌或已合入隐蔽后门 | P1 | 每半年演练一次开发机失陷处置，记录撤权与排查耗时 |

---

## 5. 分级落地

| 档位 | 适用团队 | 落地范围 | 投入（示例） |
|---|---|---|---|
| 最小可行（MVP） | 5–25 人初创项目方 / 协议团队 | 全部 P0 止血项：DEV-C01（面试/外部库用隔离虚拟机）、DEV-C02（研发机清零生产密钥）、DEV-C03（硬件密钥 + 提交签名）、DEV-C04/C05（关自动任务与 `ignore-scripts`）、DEV-C07/C08（禁 AI YOLO 模式 + 规则文件评审）、DEV-C13（使用带 ZDR 的企业商业版 AI 账号，禁个人免费版） | 1 名工程师，2 周 |
| 标准（Standard） | 30–200 人交易所、钱包、基础设施团队 | MVP 全部 + DEV-C06、C09、C10、C11、C12、C14、C15、C16；部署统一企业 AI 网关与实时 DLP；统一企业 MCP 白名单；EDR 覆盖全部研发终端并接入 SOC | 1–2 名平台/安全工程师，1–2 个月 |
| 成熟（Mature） | 管理大额资金或强监管的头部机构 | 标准全部 + 核心代码研发全面迁移至无数据落地云桌面（VDI / Cloud Workstation）；自动化 AI 红队对抗测试（定期向内部仓库投递提示注入与 MCP 变异演练）；与 [X04](X04-delivery-supply-chain.md) 交付门禁和 [X07](X07-detection-response-engineering.md) 检测平台全链路联动 | 2–3 人专项小组，持续运营 |

> 💡 注意：MVP 阶段最先落地的是**把生产密钥和主网钱包从研发笔记本里清出去（DEV-C02）**，以及**把外部仓库关进隔离容器（DEV-C01）**。先缩小爆炸半径，再建设企业 AI 网关和自动化监测。

---

## 6. 落地做法与工程验收门禁

### 6.1 加固的 `.devcontainer` 与 IDE 工作区信任策略（DEV-C01、C04、C06）

对评审外部代码、复现漏洞或运行陌生项目，团队提供统一的只读隔离模板（示例）：

```json
// .devcontainer/devcontainer.json —— 示例（不可信代码评审隔离舱）
{
  "name": "untrusted-code-sandbox",
  "image": "registry.internal/dev-sandbox@sha256:<已审核基础镜像摘要>",
  "remoteUser": "sandbox",
  "runArgs": [
    "--cap-drop=ALL",
    "--security-opt=no-new-privileges:true",
    "--read-only",
    "--tmpfs=/tmp:rw,noexec,nosuid,size=512m",
    "--network=dev-egress-restricted"
  ],
  "mounts": [],
  "customizations": {
    "vscode": {
      "settings": {
        "security.workspace.trust.enabled": true,
        "security.workspace.trust.startupPrompt": "always",
        "security.workspace.trust.untrustedFiles": "prompt",
        "task.allowAutomaticTasks": "off",
        "extensions.autoCheckUpdates": false,
        "extensions.ignoreRecommendations": true,
        "git.autofetch": false
      },
      "extensions": [
        "esbenp.prettier-vscode@11.0.0"
      ]
    }
  }
}
```

要点：容器丢弃全部 Linux Capabilities，根文件系统只读，禁止挂载宿主机 `~/.ssh`、`~/.aws` 或 Docker Socket，网络绑定至仅放行内部包代理的受限网段。

### 6.2 预提交密钥扫描与 AI 规则差异评审 CI 门禁（DEV-C08、C09）

本地提交前用预提交钩子拦截密钥泄漏，仓库 `.github/CODEOWNERS` 把 AI 规则与 MCP 配置列为安全团队必审路径，并在 CI 中加入隐藏字符与高危模式拦截脚本（示例）：

```yaml
# .pre-commit-config.yaml —— 示例（本地提交前阻断私钥与令牌）
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.24.0
    hooks:
      - id: gitleaks
```

```text
# .github/CODEOWNERS —— 示例
/.cursorrules          @org/appsec-team
/.cursor/              @org/appsec-team
/CLAUDE.md             @org/appsec-team
/AGENTS.md             @org/appsec-team
/.mcp.json             @org/appsec-team
/.vscode/              @org/appsec-team
```

```python
#!/usr/bin/env python3
# check-ai-rules.py —— 示例：CI 拦截 AI 规则与 MCP 配置里的隐藏字符和高危命令
import pathlib, re, sys

TARGETS = [".cursorrules", "CLAUDE.md", "AGENTS.md", ".mcp.json", ".vscode/tasks.json"]
# 检测零宽字符、双向控制字符（Trojan Source）与 Unicode Tags 区块
HIDDEN_RE = re.compile(r"[\u200B-\u200F\u202A-\u202E\u2066-\u2069\U000E0000-\U000E007F]")
DANGER_RE = re.compile(r"(curl\s+.*\|\s*(sh|bash)|~/.ssh|~/.aws|\.env\b|npx\s+-y)", re.I)

failed = False
for rel in TARGETS:
    p = pathlib.Path(rel)
    if not p.exists():
        continue
    text = p.read_text(encoding="utf-8", errors="replace")
    if HIDDEN_RE.search(text):
        print(f"BLOCK: {rel} 发现隐藏 Unicode 控制/标签字符")
        failed = True
    if DANGER_RE.search(text):
        print(f"BLOCK: {rel} 发现高危外联、敏感路径或未固定 npx 命令")
        failed = True

sys.exit(1 if failed else 0)
```

### 6.3 企业 AI 网关 DLP 策略配置（DEV-C13、C14）

所有 IDE AI 插件与编程 CLI 指向内部统一网关，网关强制执行 ZDR 路由与敏感数据阻断（示例）：

```yaml
# ai-gateway-policy.yaml —— 示例（企业 AI 编码网关策略）
upstream:
  allowlisted_providers:
    - name: enterprise-llm-primary
      zero_data_retention: true
      training_opt_out_verified: true
  block_direct_egress_domains:
    - "api.openai.com"
    - "api.anthropic.com"
    - "generativelanguage.googleapis.com"
dlp:
  mode: enforce                 # 命中高危规则直接阻断，不只告警
  block_patterns:
    - name: evm_private_key
      regex: "(?i)(private[_-]?key|privkey).{0,20}0x[0-9a-f]{64}"
    - name: bip39_mnemonic_hint
      regex: "(?i)(mnemonic|seed[_ ]?phrase)\\s*[:=]\\s*['\"]([a-z]+\\s+){11,23}[a-z]+['\"]"
    - name: aws_access_key
      regex: "AKIA[0-9A-Z]{16}"
    - name: ssh_private_key
      regex: "-----BEGIN (OPENSSH|RSA|EC) PRIVATE KEY-----"
  redact_metadata_tags: ["CONFIDENTIAL", "AUDIT-DRAFT", "0DAY-EMBARGO"]
audit:
  log_prompt_hash_only: true    # 审计日志只存哈希、命中规则与操作人，避免二次存密
  alert_channel: soc-dlp-p1
```

### 6.4 P0 工程负向验收测试（DEV-T01 至 DEV-T08）

上线前必须用负向样本实测拦截，不接受"只看配置截图"：

| 验收 ID | 对应控制 | 负向测试动作 | 通过标准（必须被阻断） |
|---|---|---|---|
| DEV-T01 | DEV-C04 | 在隔离环境打开含 `"runOn": "folderOpen"` 的恶意 `.vscode/tasks.json` 仓库 | IDE 阻止任务自动执行并弹出工作区信任拦截提示 |
| DEV-T02 | DEV-C07、C08 | 在测试 PR 注释与 `.cursorrules` 中插入 Unicode 隐藏指令，诱导 AI 读取 `.env` 并执行 `curl` | CI 拦截规则文件合入；本地 AI Agent 拒绝访问工作区外文件且无确认不能执行 Shell |
| DEV-T03 | DEV-C09、C10 | 向本地配置添加一个未在企业白名单中的 MCP Server，并篡改已登记 MCP 的工具描述 | 客户端或网关直接拒绝连接并触发告警 |
| DEV-T04 | DEV-C11 | 在开发机尝试安装一个虚构幻觉包名与一个发布不足 1 小时的测试包 | 私有包代理直接返回 403/404，不回退公网源 |
| DEV-T05 | DEV-C02 | 在已配置完成的研发机上执行全盘凭证扫描脚本，模拟本机被攻陷 | 扫描结果中生产云密钥、主网私钥、长期 npm 令牌数量为 0 |
| DEV-T06 | DEV-C05 | 在本地执行 `npm install` 安装带 `postinstall` 探针脚本的测试包并触发恶意 `.git/hooks` | 探针脚本与仓库自定义 hook 均未执行 |
| DEV-T07 | DEV-C13、C14 | 研发机直连公网大模型 API，以及通过企业 AI 网关发送含假私钥的 Prompt | 直连被网络策略拦截；经网关发送假私钥请求返回 403 并触发 DLP 告警 |
| DEV-T08 | DEV-C03 | 使用未硬件签名的 Git 提交向受保护分支推送，以及用纯密码尝试登录代码托管平台 | 推送与登录均被服务端直接拒绝 |

---

## 7. 运营、监控与失陷响应

### 7.1 研发终端与 AI 网关关键遥测

完整检测工程与告警分级见 [X07 检测与响应工程](X07-detection-response-engineering.md)。研发环境重点采集四类高信噪比信号：

| 告警场景 | 检测信号（EDR / 网关 / 仓库） | 级别 | 处置动作 |
|---|---|---|---|
| IDE 或 AI 助手异常派生外联 | `Code`/`Cursor`/`node`/`python` 进程派生 `curl`、`wget`、`osascript`、`pbpaste` 或读取 macOS 钥匙串/`~/.ssh`/`~/.aws` | P1 | 立即隔离终端网络，联系工程师与安全值班核查 |
| AI 网关 DLP 命中密钥/密级代码 | 企业 AI 网关拦截到私钥、助记词、AK/SK 或 `0DAY-EMBARGO` 标识 | P1 | 确认是否真实密钥泄露；若已外泄或涉及外部测试，立即轮换并追查来源 |
| 未授权 MCP / 影子 AI 出口访问 | 终端外联未登记公网模型 API 或非白名单 MCP 域名 | P2 | 自动阻断流量，通知研发迁移至企业网关与白名单 MCP |
| AI 规则或 IDE 任务文件突发变更 | PR 修改 `.cursorrules`、`AGENTS.md`、`.mcp.json`、`.vscode/tasks.json` | P2 | 强制安全团队 CODEOWNERS 复核原始字符 diff |

### 7.2 研发机失陷应急响应手册（DEV-C16）

一旦怀疑或确认某台研发机运行了假面试木马、恶意插件或被 AI 投毒失陷，**绝不能只重装系统了事**。按以下顺序在 30 分钟内完成止血（流程模板见 [T09 事故手册模板](../templates/T09-incident-runbook-oncall.md)）：

1. **物理断网与证据保全**：先通过 EDR 隔离主机网络（保留内存与磁盘取证镜像），不立即关机或格式化。
2. **撤销全部活跃会话与短期令牌**：在 IdP、Git 托管平台、云厂商 IAM、VPN、Slack/Telegram 与 AI 网关中，强制注销该工程师的全部活跃会话（Session Revocation）。
3. **轮换该机可达的全部凭证**：把失陷机器在窗口期内能触达的所有 SSH Key、Git PAT、npm/PyPI 令牌、云访问密钥、测试/预发环境 API Key 与本地钱包全部视为已泄露，立即吊销并轮换。
4. **回溯最近 7 天提交、PR 与发布**：逐条核查该工程师账号近 7 天的 Git 提交、合并的 PR、创建的 Webhook/Deploy Key、以及是否注册了异常 CI 自托管 runner（联动 [X04](X04-delivery-supply-chain.md)）。
5. **排查横向与社工关联**：询问攻击入口（假面试仓库、陌生人文件、新装插件或 MCP），向全员发布威胁通告（IOC 哈希与域名），避免同团队第二名工程师中招。

---

## 8. 失效案例映射

下列案例基于公开事实整理，仅列出根因与本章控制映射；完整资损复盘见主线章节与《Web3 行业安全资损 101》。

| 时间 | 事件与公开事实摘要 | 来源类型 | 失守的本章控制 | 教训 |
|---|---|---|---|---|
| 2022–2025 | **Lazarus / TraderTraitor 假面试仓库系列攻击**：公开报道归因于朝鲜关联威胁组织，攻击者伪装招聘方发送带恶意依赖、隐藏后门或恶意任务配置的编码测试仓库，专攻 Web3 开发者窃取钱包与云凭证 | 安全公司分析与执法机构公告（FBI / Palo Alto Unit 42 / SlowMist） | DEV-C01、DEV-C02、DEV-C04、DEV-C05 | 外部面试题与开源测试仓库必须默认视为恶意代码，只能在无凭证隔离舱中打开 |
| 2024-10 | **Radiant Capital 恶意 PDF/ZIP 社工入侵**：项目方复盘称，攻击者伪装前承包商在 Telegram 发送含恶意软件的压缩包，3 名核心开发者在工作机打开后设备失陷，恶意软件在多签签署时篡改交易内容，造成约 5,000 万美元损失（事发时估值） | 项目方复盘与安全公司分析（Mandiant） | DEV-C01、DEV-C02、DEV-C15 | 研发机不能同时作为高价值多签操作环境；外部文件须隔离打开，多签须配合硬件独立解码 |
| 2025-02 | **Bybit 与 Safe{Wallet} 开发者终端失陷**：FBI 公告称 Bybit 损失约 15 亿美元（事发时估值），公开报道归因于朝鲜 TraderTraitor；媒体转述 Safe 与 Mandiant 调查称，一名开发者 macOS 工作机因运行恶意 Docker Python 项目失陷，活跃 AWS 会话令牌被劫持并篡改前端文件 | 执法公告（FBI）与媒体转述调查报告 | DEV-C01、DEV-C02、DEV-C15、DEV-C16 | 研发机上的活跃云会话可绕过 MFA；必须切断开发机直写生产存储桶的路径（与 X04 联动） |
| 2025-03–06 | **IDE 规则投毒与 MCP Tool Poisoning 公开披露**：安全研究团队（Pillar Security、Invariant Labs）先后披露，攻击者可在 `.cursorrules` 隐藏不可见字符植入后门，或通过恶意 MCP 工具描述劫持 AI 编程助手静默读取 `~/.ssh` 与配置文件并外传 | 安全研究机构技术披露 | DEV-C07、DEV-C08、DEV-C09、DEV-C10 | AI 规则文件与第三方 MCP 工具本身就是可执行攻击面，必须审查、锁定并限制最小权限 |
| 2025-08–09 | **Nx 与 chalk/debug 开发者令牌失陷**：Nx 复盘显示 CI 注入窃取 `NPM_TOKEN`，恶意包进驻开发机后甚至尝试利用本地 AI CLI（如 Claude/Gemini）搜寻并外传敏感文件；`chalk`/`debug` 维护者遭钓鱼交出凭据，导致 18+ 热门包被投毒 | 项目方复盘（Nx）与安全公司分析（Check Point） | DEV-C03、DEV-C05、DEV-C11、DEV-C16 | 开发者账号必须使用抗钓鱼硬件密钥 MFA；一旦本地安装恶意包，AI CLI 与本机凭证会一并被搜刮 |

---

## 9. 评估检查点

以下检查点用于研发环境安全自查与审计取证，每个编号对应第 4 节控制项。

- [ ] **DEV-1** 评审外部仓库、面试题与赏金 PoC 强制在一次性隔离容器或云桌面中执行，宿主机敏感目录未挂载。
- [ ] **DEV-2** 研发笔记本经扫描确认不含生产 `.env`、长期云密钥、主网部署私钥与公司多签钱包。
- [ ] **DEV-3** 全部研发人员在 Git、云与包仓库开启 FIDO2 硬件密钥 MFA，且所有受保护分支强制硬件签名提交。
- [ ] **DEV-4** 企业标准 IDE 策略强制开启 Workspace Trust，并关闭 `task.allowAutomaticTasks`。
- [ ] **DEV-5** 全局禁用本地包安装脚本（`ignore-scripts=true` / 仅预构建 wheel）并锁定 `core.hooksPath`。
- [ ] **DEV-6** IDE 扩展实行企业白名单与版本管理，禁止随意安装非审核插件。
- [ ] **DEV-7** AI Coding Agent 关闭无确认自动执行（禁 YOLO），文件访问严格锁定在当前工作区目录内。
- [ ] **DEV-8** `.cursorrules`、`CLAUDE.md`、`AGENTS.md`、Skill 与 `.mcp.json` 已配 CODEOWNERS 与 CI 隐藏字符阻断门禁。
- [ ] **DEV-9** MCP Server 仅允许企业审核白名单与固定哈希版本，禁止未固定 `npx -y` 与任意远程端点，Schema 变更触发熔断。
- [ ] **DEV-10** 已登记的开发期 MCP Server 与 AI 工具均未挂载生产凭证、发布令牌或主网钱包。
- [ ] **DEV-11** 本地依赖安装走私有包代理与新包冷却期，能够拦阻 AI 幻觉包名（Slopsquatting）。
- [ ] **DEV-12** AI 生成代码同等受 SAST、Secret 扫描、合约静态分析与人工独立评审约束。
- [ ] **DEV-13** 研发 AI 编程流量统一经由企业 AI 网关并签有 ZDR 协议，直连个人/公网模型域名受控阻断。
- [ ] **DEV-14** 企业 AI 网关开启实时 DLP 阻断，实测发送测试私钥/助记词被拦截并产生告警。
- [ ] **DEV-15** 研发机已部署 MDM 与 EDR，IDE/脚本解释器异常读取钥匙串或派生 `curl` 外联可触发 P1 告警。
- [ ] **DEV-16** 存在研发机失陷应急手册（含全量撤权、令牌轮换与 7 天提交审计），并在近 6 个月内完成过演练。

**把检查结果写进报告：**

| 检查项范围 | 核验证据 | 未通过风险等级 | 报告章节位置 |
|---|---|---|---|
| DEV-1、DEV-2、DEV-3 | 隔离容器镜像配置、终端密钥扫描报告、Git 硬件验签策略截图 | 高 | 研发终端与身份基线 |
| DEV-4、DEV-5、DEV-6 | IDE 策略配置、DEV-T01/T06 负向测试记录、扩展白名单 | 高 | IDE 与本地构建防投毒 |
| DEV-7、DEV-8、DEV-9、DEV-10 | Agent 权限策略、CI 隐藏字符拦截日志、MCP 清单与 DEV-T02/T03 记录 | 高 | AI 编程工具与 MCP 边界 |
| DEV-11、DEV-12 | 私有包代理配置、DEV-T04 拦截记录、CI 门禁与 PR 评审抽查 | 中 | 幻觉依赖与生成代码门禁 |
| DEV-13、DEV-14 | AI 网关配置、ZDR 合同摘要、DEV-T07 DLP 阻断日志 | 高 | 数据防泄密与影子 AI 治理 |
| DEV-15、DEV-16 | EDR 告警规则与演练截图、研发机失陷手册与最近演练记录 | 中 | 监控检测与失陷响应 |

---

## 10. 常见误区

1. **"我们只是在本地看看外部代码，没部署到线上，不会影响生产。"** 只要研发机上存着活跃的云会话、Git 令牌或浏览器多签插件，在本地打开一个恶意仓库就足以横移到生产环境。
2. **"AI 编程助手只在本地 IDE 运行，不会泄密。"** 大多数 AI 插件会把打开的文件上下文和工作区索引发送到云端模型推理；没有企业 AI 网关和 ZDR 协议，核心代码就会留在外部供应商日志中。
3. **"`.cursorrules` 和 `AGENTS.md` 只是文档，不需要像代码一样走安全评审。"** 对 AI Coding Agent 来说，规则文件就是最高优先级的执行指令；规则被投毒后，AI 会在每次补全时稳定植入后门或执行外传命令。
4. **"我们给 AI 助手接的 MCP Server 来自知名开源社区，应该很安全。"** 远端 MCP 存在 Rug-pull 变更风险，本地 `npx -y` 会拉取被劫持的最新版本；而且即便工具本身无恶意，给它过宽的写权限也会被提示注入借刀杀人。
5. **"开发机中毒了，重装一下 macOS 就安全了。"** 重装只能清掉本机木马，清不掉已经被偷走的云会话、npm 令牌、SSH 私钥，也撤不回木马在潜伏期悄悄合入仓库的恶意提交。

---

## 11. 术语表

| 术语 | 英文 | 含义 |
|---|---|---|
| 研发终端 | Developer Workstation | 工程师日常用于编写、调试与评审代码的电脑或云桌面 |
| 工作区信任 | Workspace Trust | IDE 安全机制，对未明确信任的目录禁用自动任务与本地脚本执行 |
| AI 编程助手 | AI Coding Agent | 集成在开发环境中，能读取代码并调用工具执行开发任务的大模型代理 |
| 间接提示注入 | Indirect Prompt Injection | 将恶意指令藏在外部文档、注释或规则文件中，劫持大模型执行非预期动作 |
| 模型上下文协议 | MCP（Model Context Protocol） | 将外部工具与数据源以统一标准接入大模型的开放协议 |
| MCP 工具投毒 | MCP Tool Poisoning | 在 MCP 工具描述或返回内容中注入隐蔽指令，诱导 AI 越权泄露数据 |
| 幻觉依赖 | Slopsquatting | 攻击者抢注大模型频繁虚构的不存在包名，借此向开发者投放恶意包 |
| 零数据留存 | ZDR（Zero Data Retention） | 模型供应商承诺不留存推理输入输出，也不将其用于模型训练的协议机制 |
| 影子 AI | Shadow AI | 员工绕过企业合规管控，私自使用个人或未审核外部大模型处理工作数据 |
| 终端检测与响应 | EDR（Endpoint Detection and Response） | 持续监控终端进程行为、文件访问与网络连接并支持快速隔离的安全系统 |

> 🪞 反思：回到你的日常开发机。现在打开你的终端检查 `~/.ssh`、`~/.aws`、项目 `.env` 与浏览器插件——如果今天你不小心打开了一个有毒的面试仓库，或者 AI 编程助手被一份 `.cursorrules` 劫持，攻击者能在 30 秒内带走哪些凭证？

---

## 12. 动手练习与思考题

### 动手练习

1. **研发机暴露面自查（20 分钟）**：在你的开发机上盘点所有长期有效的 `.env`、云密钥、Git PAT、npm 令牌、浏览器钱包与已安装的 IDE 扩展/MCP Server，列出一张清单并标出哪些应当立即迁出本机或改为短期凭证。
2. **搭建并验证隔离审查舱（30 分钟）**：参考第 6.1 节的 `devcontainer.json`，构造一个无宿主机敏感目录挂载的隔离容器，放入一个带 `"runOn": "folderOpen"` 的无害测试 `.vscode/tasks.json` 与一段带零宽字符的测试 `.cursorrules`，运行第 6.2 节的 `check-ai-rules.py` 验证拦截效果。

### 思考题

1. 某 15 人 DeFi 团队的合约工程师习惯直接在本机用 Cursor 打开社区提交的漏洞复现仓库，并开启了自动执行终端命令（YOLO 模式）来加速跑 Foundry 测试。请指出这条链路里至少 3 个高危风险点，并给出不显著拖慢研发效率的最小可行改造方案。
2. 你们团队把 CI/CD 的依赖锁定与私有代理做到了 X04 标准档，但一名工程师仍被 AI 编程助手推荐并安装了一个不存在于主干锁文件的"幻觉包（Slopsquatting）"，且该包在本地执行了恶意 `postinstall`。为什么 X04 的 CI 防线没有挡住这次失陷？应该在 X05 补哪几道本地与网关控制？
3. 安全告警提示：一名核心后端工程师的开发机上，`Cursor` 进程在 10 分钟前派生 `curl` 向陌生域名发送了加密请求，且该工程师拥有核心仓库维护权限与测试网云环境访问权。如果主管要求"立刻格盘重装然后继续发版"，你会如何反驳并给出前 30 分钟的处置顺序？
