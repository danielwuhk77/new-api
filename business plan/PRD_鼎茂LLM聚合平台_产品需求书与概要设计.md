# 鼎茂香港 LLM 聚合平台 · 产品需求书与概要设计

> v1.0 · 2026-04 · 内部决策文件
> 受众：子函（技术）· 俣曦（产品）· 申丽萍（运营）
> 范围：完整 18 个月路线图 — MVP（W1）→ Layer 1 GCP 转售（M1-M6）→ Layer 2 跨境合规聚合（M4-M12）→ Layer 3 企业版 BYOK（M9-M18）

---


## 阅读指南

本文档按业务 → 产品 → 技术三个层次分九个章节推进。关键决策点用「@角色」标注主责人：

- @子函 = 技术决策与实施
- @俣曦 = 产品功能与体验
- @申丽萍 = 运营 SOP 与合规执行

每个章节末尾的「下一步」是该章节驱动出的具体可交付物。


---


## §1 · 业务背景与产品定位


### 1.1 一句话定位

鼎茂香港（Di-Matrix HK）以 GCP Vertex AI 二级代理为现金牛起步业务，18 个月内升级为「在港运营的合规中立 LLM 聚合层」，服务中国出海企业用海外模型、海外企业用中国模型的双向跨境刚需。


### 1.2 为什么是现在做

| 信号 | 数据 | 含义 |
| --- | --- | --- |
| OpenRouter 估值 / ARR | $13 亿 / $50M+ / 月 8 万亿 token | 全球聚合赛道有大生意可做，已被资本验证 |
| 中国训练模型在 OpenRouter token 占比 | 61%（2026.02） | 中国模型出海是真实增长引擎，不是地缘叙事 |
| 用开源模型的初创中跑中国模型比例 | 80%（a16z Casado 公开发言） | 海外用中国模型已从"实验"转为"主流" |
| 中国 PIP 出境认证 | 2026-01-01 生效，三选一路径 | 跨境合规从锦上添花变成准入门槛 |
| EU AI Act Article 12 | 2026-08-02 生效，罚款 €15M / 3% 营收 | 自动化日志成为客户合同强制条款 |
| Anthropic / Bedrock | 仍未直接服务香港和大陆 | 鼎茂作为合规中介有 12-18 个月窗口 |


### 1.3 三层产品组合（业务架构总览）

```
Layer 3 · 企业版 BYOK + SSO + DPA + 私有节点（护城河 · M12-M18 上线）
   ACV $80K-$200K / Y1 1-2 个客户 / Y2 拓展 $200K-$2M+
─────────────────────────────────────
Layer 2 · 跨境合规聚合（增长引擎 · M4-M12 上线）
   ACV $30K-$120K / Y1 5-8 个客户
─────────────────────────────────────
Layer 1 · GCP Token 转售（现金牛 · 已开张 · W1-M6 起量）
   ACV $20K-$80K / Y1 20-40 个客户

```


### 1.4 不做的事（边界守护）

- ❌ 个人开发者市场（Cursor/Cline 内置 + 国内 Coding Plan 价格战已绞杀）
- ❌ 中国大陆国内市场（阿里云百炼 / 火山方舟 / 百度千帆 + DMXAPI 第三梯队 + 监管风险）
- ❌ 自建模型推理（Together / Fireworks / SiliconFlow 已卷到极限）
- ❌ 公开发布企业版价格（OpenRouter / Portkey / Helicone 都不公开，留谈判空间）


### 下一步

- @林峰 ：接触访谈 2-3 个潜在客户，验证业务需求和销售卖点（真实付费动机）
- @子函 ：从 Layer 1 起步，技术架构按 18 个月演进路径预留接口


---


## §2 · 客户需求与决策图谱


### 2.1 三类目标客户画像

| 维度 | A · Indie / 小型 SaaS | B · 中型企业（核心目标） | C · Fortune 500 / 重合规 |
| --- | --- | --- | --- |
| 公司规模 | < 100 人 | 100–1,000 人 | 1,000+ 人 |
| 决策周期 | 2-6 周 | 3-6 个月 | 6-18 个月 |
| 决策人数 | 1-3 人（CTO + 财务） | 5-8 人（CTO/CISO/Legal/Procurement/Finance） | 8-12 人（加 DPO/Risk/Audit） |
| ACV | $3K-$30K | $30K-$200K | $200K-$2M+ |
| 鼎茂 Y1 是否聚焦 | 不主动 | ✅ 核心 | 不（消化不了） |
| 杀手级功能 | 缓存、failover、PII redact | SSO + RBAC + DPA + 私有部署 | 私有节点 + 行业认证 + 专属 CSM |


### 2.2 真实付费驱动（六大动机，按权重）

```
1. 合规可证明（Auditable Compliance）  ████████████ 28%
2. 成本优化与归因                      ██████████   23%
3. 多供应商失败回退                    █████████    20%
4. 跨境支付与发票                      ███████      16%
5. 模型多样性 / 厂商锁定恐惧            ██████       13%

```


### 2.3 跨境双向场景（鼎茂的核心战场）

中国 → 海外（中企业用 OpenAI/Claude/Gemini）：
- 算法备案路径不清晰
- 需要 6% 增值税专票 + 人民币结算
- IP 被风控的 fallback 需求

海外 → 中国（海外用 DeepSeek/Qwen/Kimi）：
- 数据驻留欧美的合规叙事
- DPA + SCC 模板（GDPR Article 28 + UK GDPR + CCPA）
- "中国权重在西方云"的中介角色（参考 Together AI / Fireworks 模式）


### 2.4 客户购买决策图谱


### 2.5 反直觉发现（隐性付费动机）

| 动机 | 表面理由 | 真实驱动 |
| --- | --- | --- |
| 「不想被锁死」恐惧 | 多模型路由 | 合同里的 export guarantee 与 zero-retention attestation |
| 时间价值 | 节省工程师集成时间 | 一次集成 5 个 provider = 25-50 人天 = $30K-$100K |
| 团队协作 | 多人共享 Key | 部门 / 项目级成本归因（finance accountability） |
| 合规可证明性 | 给监管看 | 给下游客户的销售加分项（"我们用的是 SOC 2 聚合服务"） |
| 老板友好 | 报销 / 发票 | 中国市场最被低估的硬需求 |


### 下一步

- @林峰 ：在客户访谈中验证「六大付费动机」的真实权重，反馈给俣曦做产品功能优先级
- @吴渊 ：与林峰一起跟进首批客户，亲自识别隐性付费动机（发票、报销、专票、fallback 等）


---


## §3 · 系统 Context（图表 2）


### 3.1 角色与边界

内部角色：
-客户应用（Customer App）：用 OpenAI SDK 调用api.di-matrix.com-客户管理员（Customer Admin）：登录console.di-matrix.com自助管理
-鼎茂运营（Di-Matrix Ops）：登录运营驾驶舱管账、开票、客户支持
-鼎茂技术（Di-Matrix Tech）：登录管理后台配置 Channel、模型倍率、监控告警
-销售 / SDR：从飞书 / LinkedIn / Workshop 把客户引流到 console

外部依赖：
-过桥池：轻网 + 3 家挑选过的中转站（OpenAI / Claude / Gemini 协议兼容）
-GCP 主线：Vertex AI @ asia-southeast1（Singapore），M2-M4 接入
-海外推理伙伴：Together AI / Fireworks / SiliconFlow（Layer 2 起步）
-支付通道：Stripe HK / 易支付（支付宝 + 微信）/ USDC（Layer 2）
-认证审计：Vanta / Drata / 持牌律所 / Big 4 CPA
-监管框架：CAC PIPL / EU AI Act / HK PCPD / SOC 2 / ISO 27001


---


## §4 · 业务架构（图表 1）

> 业务架构图见
> 图表 1
> （已在 §1.3 末尾呈现）


### 4.1 三层产品组合 × 客户 × 收入

```
┌─────────────────────────────────────────────────────────────┐
│ Layer 3 企业版 BYOK ──→ B 类深耕 / C 类前哨 ──→ ACV $80K-200K│
│ Layer 2 跨境聚合   ──→ B 类核心 ─────────────→ ACV $30K-120K│
│ Layer 1 GCP 转售   ──→ A/B 类轻量 ───────────→ ACV $20K-80K │
└─────────────────────────────────────────────────────────────┘
        │                              │
        │                              ▼
        │                  鼎茂大脑业务单元（不独立法人）
        ▼
   合规护城河（Y1 投入 $80K-120K）：
   SOC 2 Type II + ISO 27001 + DPA/SCC 双语模板 + EU AI Act Article 12 日志

```


### 4.2 收入模型

| 层 | Y1 客户数 | Y1 ACV 中位 | Y1 收入贡献 |
| --- | --- | --- | --- |
| Layer 1 GCP 转售 | 20-40 | $40K | $0.8M-$1.6M（毛收入） / 毛利 25-35% = $0.2M-$0.5M |
| Layer 2 跨境聚合 | 5-8 | $60K | $0.3M-$0.5M |
| Layer 3 企业版 | 1-2 | $120K | $0.1M-$0.25M |
| 合计 ARR （聚合层，不含 GCP token passthrough） | 8-12 | ~$50K | $250K-$400K |


### 4.3 关键合作伙伴

- 神码 （GCP 大中华区一级代理）：林峰对接，Tier-2 → Tier-1 升级路径
- 孙彬（算力海洋） ：上下游算力联动
- 火山引擎海外 / 硅基流动 / 阿里云国际 （Layer 2 必须签 1-2 家）
- Vanta / Drata / Comp AI （合规自动化，Y1 必选 1 家）
- 持牌律所 + Big 4 CPA （DPA 模板 + SOC 2 / ISO 27001 审计）


### 下一步

- @林峰 ：跟进神码 Tier-2 资质，争取 6 折进货合同；与 Dennis 直接对接审批流程
- @吴渊 ：与林峰一起圈定 Y1 首批 8-12 个目标客户名单（基于真实可触达关系）
- @子函 ：技术架构按三层做模块化预留，避免 Layer 1 → Layer 2 → Layer 3 重写


---


## §5 · 业务组件架构（图表 3）


### 5.1 业务组件分组（七大业务能力）

| # | 业务能力 | 子组件 | 主责 |
| --- | --- | --- | --- |
| ① | 客户接入 | 落地页 / Onboarding / 邀请制注册 / Workshop 报名 | 俣曦 |
| ② | API 调用 | OpenAI SDK 兼容入口 / 协议翻译 / 多模型路由 / 缓存 | 子函 |
| ③ | 计费与对账 | 模型倍率 / 三层计费 / 对账脚本 / 利润追踪 | 申丽萍 |
| ④ | 支付与发票 | Stripe HK / 易支付 / USDC / 6% 专票 / 月度对账单 | 申丽萍 |
| ⑤ | 客户运营 | NocoDB CRM / 飞书群 / 客户健康度 / QBR | 申丽萍 |
| ⑥ | 合规与审计 | DPA/SCC 模板 / Trust Center / Article 12 日志 / 子处理方页 | 俣曦 + 子函 |
| ⑦ | 销售与营销 | 内容白皮书 / ROI 计算器 / Sales Playbook / 渠道伙伴 | 俣曦 |


### 5.2 18 个月业务能力演进路线

| 时间窗 | Layer | 新增业务能力 |
| --- | --- | --- |
| W1 （MVP） | Layer 1 | ①+②+③+④（基础版）+ 飞书告警 |
| W2-W6 | Layer 1 加固 | 落地页、Mintlify 文档、易支付、Metabase 看板、6% 专票、SOP 5 篇 |
| M2-M3 | Layer 1 → 2 桥接 | GCP 主线接入、灰度切流量；过桥池保留为 failover |
| M4-M6 | Layer 2 起步 | 跨境合规叙事（DPA/SCC 双语 + Trust Center + Subprocessor 页） |
| M5-M8 | Layer 2 加固 | 火山 / 硅基流动 MOU、海外推理伙伴接入、PIPL 出境路径 |
| M9 | 合规 | SOC 2 Type II 报告出具 |
| M10-M12 | Layer 3 起步 | 企业版 BYOK + SSO + KMS + 私有节点（专享 single-tenant） |
| M11 | 合规 | ISO 27001 完成 |
| M13-M16 | Layer 3 价值上移 | 语义路由 / Agent Gateway / MCP Client / OAuth 2LO/3LO / BYOC GA |
| M17-M18 | Layer 3 + 多模态 | 图像 / 视频聚合（FLUX/Veo/Sora/Kling）、TEE 后端可选 |


### 下一步

- @林峰 ：在客户访谈中验证七大业务能力的实际优先级，识别哪些是真"必须"哪些是想当然
- @吴渊 ：与林峰共同决定 W2-M3 阶段哪些能力先深做、哪些先停（基于客户反馈）
- @子函 ：把 7 大业务能力对应到具体技术组件（见 §6）


---


## §6 · 技术组件架构（图表 4）


### 6.1 技术栈选型（已锁定）

| 层 | 选型 | 选择理由 | 替代方案与拒绝原因 |
| --- | --- | --- | --- |
| Gateway 内核 | New API（QuantumNous fork，AGPLv3） | OpenAI/Claude/Gemini 三协议互转、计费、Stripe、客户门户全自带；80 客户内零自研 | LiteLLM（运维负担大，需 5-10 人 LLMOps）；自研（耗时 6-9 月，赶不上窗口） |
| 接入层 | Cloudflare（免费档） | DNS + TLS + WAF + SSE 透传成熟稳定 | Vercel（绑定 Next.js 生态）；自建 Nginx（运维成本） |
| 部署 | Docker Compose 单 VM（HK） | 80 客户内不需要 K8s，过早引入复杂度 | K8s（运维成本）；Serverless（SSE 长连接不友好） |
| 数据库 | PostgreSQL 15 + Redis 7 | New API 标准依赖，Cloud SQL 托管省运维 | MySQL（New API 默认 Postgres 更优）；Aurora（成本高） |
| 上游推理（主线） | GCP Vertex AI @ asia-southeast1 | 走 CN2 GIA 链路，HK 仅作 ingress；神码 Tier-2 进货价 7 折以下 | Bedrock（HK 不可用 Claude）；Azure OpenAI（中国合规通道复杂） |
| 上游推理（过桥池） | 轻网 + 3 家挑选过的中转站 | GCP 账号未到位时的开张方案 + 永久 failover；零自研代码 | 等 GCP 账号（拖 2-4 周空转）；自建 OpenAI 直连（IP 风控） |
| 支付 | Stripe HK + 易支付 | 美元卡 + 支付宝 + 微信 + 增值税专票全覆盖 | 单一支付通道（覆盖客户群有限） |
| 运营看板 | Metabase + NocoDB | 自托管 Docker，免费，4 张图 + 客户 CRM 够用 | Tableau / Looker（成本高，过度复杂） |
| 告警 | 飞书机器人 Webhook | 团队已用飞书，零集成成本 | PagerDuty（外资工具，国内反应慢） |
| 合规自动化 | Vanta（Y1 内启动） | SOC 2 + ISO 27001 + GDPR 一站式，4-9 个月可完成 | Drata（同档）；自建（耗时 12-18 月） |


### 6.2 双轨供应链（关键技术决策）

问题：神码 + Dennis 的 GCP 二级代理资质审批流程不可控（2-4 周），等账号到位再开张，业务空转一个月。

决策推导：

| 选项 | 利 | 弊 | 评分 |
| --- | --- | --- | --- |
| A. 等 GCP 账号 | 单一供应链简单 | 业务空转 2-4 周；销售空跑 | ❌ |
| B. 自建 OpenAI 直连 | 控制权强 | IP 风控、合规风险、需信用卡 | ❌ |
| C. 过桥池 + GCP 主线双轨 | 本周开张 + 永久 failover | 多 Channel 计费需细致管理 | ✅ |

实施：
- 过桥池（本周必接）：轻网 + 3 家中转站编入 New APIbridge-poolChannel Group，权重均分 + 自动 failover
- GCP 主线（M2-M4 切流）：资质就位后新增 Channel Group，运营在后台拖动权重 10% → 50% → 100%
- 过桥池不下线，作为永久 failover 兜底


### 6.3 18 个月技术能力升级路径

| 月份 | 能力升级 | 当前差距 | 工作量 |
| --- | --- | --- | --- |
| M1 （W1） | 过桥池接入 + Stripe + Metabase | 已开始 | 5 人天（New API 配置） |
| M2-M4 | GCP Vertex AI 主线 + 灰度切流量 | 等资质 | 3 人天 |
| M3 | 缓存（Anthropic prompt cache 透传）+ PII redaction | 需自研 | 10 人天 |
| M6 | EU AI Act Article 12 兼容审计日志 schema | 需自研 | 15 人天 |
| M9 | SSO（Okta/Entra/Google + 钉钉/飞书/企业微信）+ RBAC + Workspace + KMS BYOK | 部分 New API 自带 | 30 人天 |
| M12 | MCP Client + OAuth 2LO/3LO 出站身份注入 | 完全新增 | 40 人天 |
| M15 | 语义路由（基于 vLLM Semantic Router） | 集成而非自研 | 15 人天 |
| M18 | MCP Server + Agent Gateway + tool-call RBAC | Y2 核心 | 60 人天 |
| M24 | TEE 后端可选（AWS Nitro / Azure Confidential VM）+ BYOC | Y2 H2 | 80 人天 |


### 6.4 不可妥协的红线（架构层）

- 任何时候 New API 请求日志都不能存 prompt / completion 全文 （合规默认；客户可 opt-in）
- Stripe / GCP 凭据绝不进 git ，必须 Secret Manager
- BYOK Key 绝不落 Postgres ，必须 KMS / HSM（envelope encryption + 90 天轮换）
- 客户私有部署的 audit log 必须留在客户 VPC ，不出境（仅推送 metric 摘要）
- 永不做 Web2API / Sub2API 逆向 （短期暴利但不可持续，企业客户一旦发现立即流失）


### 下一步

- @子函 ：按 6.3 路线图分解 Y1 工程团队的 sprint backlog
- @子函 ：每个技术里程碑写一个简短的 release note，发给吴渊 + 林峰确认对外口径


---


## §7 · 关键功能详细设计


### 7.1 Layer 1 · GCP Token 转售 — 8 个一级功能

| # | 功能 | New API 原生 | 主责 | Y1 优先级 |
| --- | --- | --- | --- | --- |
| 1 | 总览仪表盘 | ✅ 完全 | 子函 | P0 |
| 2 | API Key 管理 | ✅ 完全 | 子函 | P0 |
| 3 | 可用模型列表 | ✅ 完全 | 子函 | P0 |
| 4 | 用量明细 | ✅ 完全 | 子函 | P0 |
| 5 | 充值续费（Stripe + 易支付） | ✅ 完全 | 子函 + 申丽萍 | P0 |
| 6 | 消费账单（月度 PDF/CSV） | ⚠️ 半覆盖 · 需自建脚本 | 子函 | P1 |
| 7 | 接入文档（Mintlify） | ❌ 完全自建 | 俣曦 | P1 |
| 8 | 账户设置（公司信息 + 通知偏好） | ⚠️ 半覆盖 · 需外挂 | 俣曦 | P1 |

结论：5 完全覆盖 + 2 半覆盖（脚本 1-2 天）+ 1 完全自建（Mintlify 2-3 天）=整层基本零自研代码可上线。


### 7.2 Layer 2 · 跨境合规聚合 — P0/P1 功能清单

P0 必备（M4-M6 上线）：
- BYOK 多 provider（OpenAI / Anthropic / Azure OpenAI / Bedrock / Vertex / Qwen / DeepSeek / 智谱 / Kimi 至少 50 个）
- 多区域路由（HK / SG / FRA 三节点起步）
- 6% 增值税专票自动生成
- 多币种结算（CNY / USD / HKD / USDC）
- DPA + SCC 双语模板（GDPR Article 28 + PIPL Article 38）
- Trust Center + Subprocessor 公开页面

P1 强需求（M7-M9 上线）：
- PII 检测 / Redaction
- Prompt 注入防御
- 缓存（含语义缓存）
- Region pinning（EU only / US only / APAC only）
- ROI 计算器（节省百分比 + 合规成本节省 + 工程时间节省）


### 7.3 Layer 3 · 企业版 BYOK — 关键功能

P0 必备（无之不签合同）：
- BYOK 多 provider + KMS / Vault 凭据管理
- SSO（Okta / Microsoft Entra ID / Google Workspace / SAML 2.0 / OIDC / SCIM 2.0；中国侧加钉钉 / 飞书 / 企业微信）
- 不可篡改审计日志（WORM 存储 + 可选 blockchain anchor）
- DPA + SCC 模板 + 客户定制 redline 谈判能力
- SOC 2 Type II
- 99.9% SLA + 服务信用赔付条款

P1 强需求：
- RBAC + 团队额度
- Cost attribution（按部门 / 项目 / Key）
- Webhook + Datadog / Splunk 集成
- 私有部署选项（专享 single-tenant + 客户 VPC BYOC）

P2 加分项：
- 自动模型评估
- Prompt 版本管理
- MCP Gateway
- Agent 治理（tool-call RBAC、credential injection）


### 下一步

- @林峰 ：在客户访谈中确认 P0 功能清单的真实付费意愿，反馈是否需要调整优先级
- @吴渊 ：与林峰一起判断 Layer 2/3 哪个功能可被首批客户提前预定（用以指导 §6.3 的工程优先级）
- @子函 ：先按 §7.1 把 Layer 1 的 8 个一级功能 ship 到位，Layer 2/3 等吴渊+林峰客户反馈再启动


---


## §8 · 运营 SOP 与合规执行（@申丽萍 主责）


### 8.1 必须建立的 5 个 SOP

| # | SOP | 触发条件 | 关键步骤 |
| --- | --- | --- | --- |
| 1 | 注册审核 | 客户填写邀请码注册 | 飞书通知 → 验证企业资质 → 1 工作日内开通 |
| 2 | 充值核对 | Stripe / 易支付到账 | 飞书通知 → 24h 内核对到账 → 异常 escalate |
| 3 | 客户问题处理 | 客户在飞书群提问 | 30 分钟首响 → 4h 内方案 → 3 个工作日闭环 |
| 4 | 月底对账 | 每月 1 日 | 拉 Channel 账单 + New API 计费数据 → 偏差 > 0.5% 触发飞书告警 → 出对账表 |
| 5 | 紧急响应 | 5xx 错误率 > 5% / 单家中转跑路 | P0 群响铃 → 切 Channel → 客户公告 |


### 下一步

- @申丽萍 ：W1 内完成 5 个 SOP 初稿，发飞书群 review


---


## §9 · MVP 一周交付（@子函 主责）


### 9.1 核心原则

不要把这周做成"产品"，做成"接单工具"。

每一项功能的判断标准：没有它，第一个付费客户能不能跑通？不能，做。能，砍掉，留到 Sprint-2。


### 9.2 本周交付清单（验收标准）

① 客户能用的资产：
- ✅https://api.di-matrix.com/v1/chat/completions公网可用
- ✅https://console.di-matrix.com客户自助门户
- ✅ 4 个明星模型：gpt-5/claude-4.6-sonnet/gemini-2.5-pro/gemini-2.5-flash- ✅ Stripe 充值（信用卡 + Apple Pay）
- ✅ 计费偏差 < 1%

② 运营能用的资产：
- ✅ Metabase 4 图（今日总览 / 客户榜 / 模型分布 / 渠道健康）
- ✅ NocoDB 客户 CRM
- ✅reconcile.py每日对账脚本
- ✅ 5 篇运营 SOP

③ 团队 / 合规可用的资产：
- ✅ 飞书机器人 3 个 Webhook
- ✅ 密钥全部 Secret Manager 化
- ✅ 每日数据库备份到 GCS
- ✅ 故障演练记录
- ✅ 部署文档（README）


### 9.3 砍范围（W1 不做）

| 不做 | 原因 | 何时做 |
| --- | --- | --- |
| 正式落地页 | 种子客户来自销售直推 | W2-W3 |
| Mintlify 文档站 | 客户用 OpenAI SDK | W2-W3 |
| GCP Vertex AI 主线接入 | 资质审批不阻塞本周 | M2-M4 |
| 智能路由 | New API 自带基础 failover | W5-W6 |
| 易支付 | Stripe 先撑着 | W2-W3 |
| SSO / DPA / SOC 2 | 留给企业版 | M9-M18 |
| K8s / 多 region | 80 客户内单 VM 够用 | 客户数 > 50 |
| MCP Gateway | 当前 100% 普通 LLM 调用 | M12 |


### 下一步

- @子函 ：第 7 日晚上开复盘会，议题：① 第一个客户从哪里失败 / 满意 ② 5 天少做了什么必须立即补 ③ Sprint-2 优先级
- @林峰 ：Day 8 启动神码 GCP 资质对接 + 易支付申请
- @吴渊 ：Day 8 与林峰一起把第 1-3 个种子客户从访谈推进到付费充值


---


## 附录 · 关键人员与对接

| 角色 | 人员 | 对接事项 |
| --- | --- | --- |
| 创始人 / 战略 | Daniel | 全局决策 |
| 技术负责人 | 子函 | New API 二开、Gateway 工程、MVP 交付 |
| 产品 | 俣曦 | PRD、user story、release plan |
| 运营 | 申丽萍 | SOP、合规推进、客户管理 |
| 神码 / GCP 对接 | 林峰 | GCP 资质升级、Tier-2/Tier-1 审批 |
| 算力海洋 | 孙彬 | 上下游算力联动 |
| 业务单元 | 鼎茂大脑（不独立法人） | 集团内部资源 |


---

本文档与《01 Executive Summary》《02 完整商业规划》《03 MVP 一周开发需求说明书》共同构成鼎茂香港 LLM 聚合平台的完整决策包。所有定价、估值、市场份额数据基于截至 2026 年 4 月的公开资料整合，建议作为方向参考而非精确依据。
