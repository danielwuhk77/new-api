# 鼎茂 GCP 平台 · 一周 MVP 开发需求说明书

> v1.0 · 2026.04 · 受众：子函（技术负责人）· 工期：5 个工作日 · 截止：第 7 日生产可用

---

## §00 · 核心原则

**不要把这周做成"产品"，做成"接单工具"。**

这一周的目标不是把后续蓝图里所有 Gateway / 运营后台 / 落地页一次到位。是让**第一个客户在第 8 天能给鼎茂打钱、并真实开始消耗 Token**。所以我们先做"骨架"，能开张就停手；其他模块按后续 6 周路线图迭代。

> **First Principle**：每一项功能的判断标准都是：**没有它，第一个付费客户能不能跑通？** 不能，做。能，砍掉，留到 Sprint-2。

### 这一周交付的"最小三件套"

1. **能用**：客户拿到 `dm-xxx` Key，按 OpenAI SDK 协议调用 Gemini，请求成功、计费正确
2. **能收**：客户能扫码（支付宝/微信）或 Stripe 充值，余额到账后立即能用
3. **能算**：运营人员能看到每个客户每天烧了多少美金、利润多少，能手工出对账表

明确"**不做**"清单：自建落地页 / Mintlify 文档站 / 合规白皮书 / Workshop 报名页 / 完整 CRM / 数据驾驶舱 / 智能路由 / 算力券自动分配。这些**全部留到第 2-6 周**。

### 关键调整：双轨供应链，不再等 GCP 账号

原方案要求 Day 1 就拿到 GCP 影子公司 SA 凭证。**实际上 GCP 一级/二级代理资质开通流程不可控（神码对接 + Dennis 审批可能拖 2-4 周）**，如果等账号到位再开张，业务会空转一个月。

调整为**双轨上游**：

- **过桥池（Bridge Pool）— 本周必须就位**：接入**轻网 + 3 个挑选过的中转站**作为初始供应商池。这些中转站协议兼容（OpenAI / Claude / Gemini），New API 配置 Channel 即可，零自研代码。客户从 Day 8 开始就能用真实 Token，业务现金流提前启动。
- **GCP 主线（Primary Lane）— 账号到位后切换**：当鼎茂香港 GCP 二级代理资质 + Vertex AI 凭证就位（预计第 2-4 周），新增一个 Channel Group 即可平滑接入；运营在后台拖动权重把流量切过去，**客户端零感知、零代码改动**。

> **额外好处**：过桥池**不会随 GCP 主线上线而消失**——它会作为永久 failover 兜底层保留。当 Vertex AI 抽风、影子公司被风控、SA 配额超限时，自动切到中转池，客户体验完全不中断。这是"先开张"和"后稳健"的双重收益。

### 过桥池中转站选择标准（建议）

- **轻网**：行业头部聚合商，OpenAI / Claude / Gemini 协议齐全，稳定性 Tier-1（已确定）
- **剩 3 家中转站，按以下原则挑**：
  1. 至少 2 家有真实缓存（V2EX 验证过）
  2. 模型组合互补（一家强 Claude、一家强 GPT、一家强 Gemini）
  3. 优先官转或 0.6-0.8 折，回避 0.4 折以下逆向
  4. 运营 ≥ 18 个月，避免短期跑路风险
- 子函的工作只是**在 New API 后台添加 4 个 Channel**，不需要写任何代码

---

## §01 · 技术栈与组件清单

**核心原则：能用现成的就不要自己写。** 这一周不写一行业务代码（除了 5 个胶水脚本），所有功能由 New API（QuantumNous fork）+ 开源组件直接组合而成。

| 层 | 选型 | 用途 | 本周交付状态 |
|---|---|---|---|
| Gateway 内核 | **New API**（QuantumNous，Go 单二进制）| API Key 管理、计费、协议翻译、Stripe/易支付、客户门户全部自带 | 不二开主线，仅改 Logo 和域名 |
| 上游 Provider（主线） | **GCP Vertex AI @ asia-southeast1** | Gemini 2.5 Pro / Flash / 2.0 Flash + Imagen | 账号开通后接入；**本周不依赖** |
| 上游 Provider（过桥池） | **轻网 + 3 个挑选过的中转站**（OpenAI / Claude / Gemini 协议兼容）| 在 GCP 账号开通前，先用第三方中转作为供应商池跑通业务；同时形成天然 failover 兜底 | **本周必须接**，是开张前提 |
| 接入层 | **Cloudflare**（免费档）| DNS、TLS、WAF、SSE 透传 | 直接配 `api.di-matrix.com` |
| 部署 | **Docker Compose** 单 VM | 云 HK `e2-standard-4`（4C8G）| 主备先不做，存档备份脚本即可 |
| 数据库 | **PostgreSQL 15**（托管，db-g1-small）| New API 业务数据 | HA 关掉省钱，每日 GCS 备份 |
| 缓存 | **Redis 7**（同 VM 内 docker）| 限流 + 计费预扣 | 1G 内存够用 |
| 支付 | **Stripe**（HK Account）+ **易支付**（备选）| 美元卡 + 支付宝 + 微信 | Stripe 优先，易支付 Sprint-2 |
| 运营看板 | **Metabase**（自托管，免费）| 对账、用量、利润 Dashboard | 3-4 个核心图表即可 |
| 客户引流 | 暂不做落地页 | 用 New API 自带的注册页 + 飞书群通知 | Sprint-2 再做正式 Landing |
| 告警 | **飞书机器人** Webhook | 新客户注册、充值、错误率 | 3 个 Webhook 写完即可 |

---

## §02 · 5 天工时分解

每一天结束都有可演示的产物。如果某天没达成，**立即砍范围**而非延期——一周 deadline 不能动，因为销售已经在拉客户。

### Day 1 · 基础设施

**目标**：把"机器和域名"准备好

- 注册或使用现有云账号，开 1 台 `e2-standard-4`（HK region）+ 1 个托管 PG 实例（db-g1-small，HA off）
  - *云厂商不限定 GCP；GCP 二级代理资质走另一条流程，不阻塞本周*
- 购买/解析域名 `di-matrix.com`，子域 `api.` / `console.` 解析到 Cloudflare
- 本机 docker-compose 跑通 New API + PG + Redis，确认能注册测试用户
- **并行启动**：联系轻网 + 3 家挑选过的中转站，索取 API Key + Endpoint + 计费规则文档，准备 Day 2 接入
- **并行启动**（不阻塞本周）：神码对接，启动 GCP 二级代理注册流程，等 SA 凭证就位后再切主线

> **Day-1 Done When**：本机 curl `http://localhost:3000` 看到 New API 登录页 · 云资源就位 · 域名 DNS 生效 · 4 家中转站的 API Key 已收到

### Day 2 · Gateway 上线（走过桥池）

**目标**：第一个 token 跑通

- 把 docker-compose 部署到云 VM，连托管 PG，挂 Cloudflare（关闭缓存、保 SSE）
- 在 New API 后台**添加 4 个 Channel**（每个中转站 1 个）：Provider 类型按各家协议（OpenAI 兼容 / Claude 兼容 / Gemini 兼容），填入 Day 1 拿到的 API Key + Endpoint
- 把 4 个 Channel 编入**同一个 Channel Group** `bridge-pool`，权重均分；启用 New API 自带的失败回退（一家挂自动切下一家）
- 在每个 Channel 配置可用模型：至少覆盖 `gpt-5.x`, `claude-4.6-sonnet`, `gemini-2.5-pro`, `gemini-2.5-flash` 四个明星模型；其它模型由各家中转站文档自行配齐
- 三层倍率配置：模型倍率（按各中转站进货价 × 利润系数）、补全倍率、分组倍率；**注意每家中转站进货价不同，需分别录入避免亏本**
- 用 Python OpenAI SDK 端到端测试

```python
# 端到端冒烟测试
from openai import OpenAI
client = OpenAI(
    api_key="dm-test-xxx",
    base_url="https://api.di-matrix.com/v1"
)
# 分别测试 4 个明星模型
for model in ["gpt-5", "claude-4.6-sonnet", "gemini-2.5-pro", "gemini-2.5-flash"]:
    r = client.chat.completions.create(
        model=model,
        messages=[{"role": "user", "content": "Hello"}]
    )
    # 必须看到：响应正常 + New API 后台扣费记录精确到 token
    # 必须看到：4 个 Channel 在 New API "渠道" 页都有调用记录（验证 LB 生效）
```

> **Day-2 Done When**：外网请求 `api.di-matrix.com/v1/chat/completions` 走通 · 4 个明星模型可用 · 流式 SSE 不卡顿 · 计费日志正确 · 失败回退实测有效（手动禁用一个 Channel 看是否自动切换）

### Day 3 · 支付与门户

**目标**：能让客户掏钱

- 在 Stripe 注册商户账号（用鼎茂香港主体），拿到 publishable + secret key
- New API 后台配置 Stripe 充值，预设档位 `$50 / $200 / $500 / $1000`
- 测试一笔 $1 真实充值（用自己的卡），确认到账、余额可用
- 定制 New API 前端：Logo、品牌色、首页文案、域名 footer，半天搞定
- 飞书机器人接入：① 新客户注册 ② 充值成功 ③ 5xx 错误率超阈值，三个 Webhook
- 关掉 New API 自动注册（开放注册 = 灰产温床），改邀请制：销售给链接 / 输入邀请码

> **Day-3 Done When**：自己用真实信用卡能完成"注册 → 创建 Key → 充值 → 调用扣费 → 看消费记录"全闭环 · 飞书群每一步都有通知

### Day 4 · 运营驾驶舱

**目标**：让运营能管账

- 同 VM 上跑 Metabase docker，连 New API 的 PG 数据库
- 搭 4 个 Dashboard：
  1. 今日：总收入、总成本、毛利、活跃客户数
  2. 客户榜：本月 Top 10 消耗
  3. 模型分布：每模型 token 占比
  4. 渠道健康：错误率、延迟 P95
- 写一个 `reconcile.py` 对账脚本：每天凌晨 2 点拉 GCP Billing API + New API 已扣额度，输出差额 CSV 邮件给运营
- NocoDB（也是 Docker 一行起）连 PG，给运营一个客户 CRM 编辑界面（公司、对接人、合同、备注）
- 编写 5 页运营 SOP（注册审核、充值核对、客户问题处理、月底对账、紧急响应）

> **Day-4 Done When**：运营登录 `console.di-matrix.com:3001`（Metabase）能看到 4 个图 · NocoDB 能录客户信息 · 对账脚本第一次跑通

### Day 5 · 压测与上线

**目标**：抗住第一波流量

- 用 `k6` 或 `vegeta` 跑 100 RPS 流式压测，30 分钟无丢包；不达标先调 Redis 连接池和 Nginx worker
- 2 个备份机制：① Cloud SQL 自动每日 snapshot ② 业务关键表 `cron pg_dump` 到 GCS
- 故障演练：手动 kill Gateway 进程，看自动重启；切断到 Vertex AI 的网络，看错误是否优雅返回客户
- 把 SA JSON、Stripe Secret、PG 密码全部转 Secret Manager，docker-compose 改用环境变量注入
- 给销售/运营各开 1 个 admin 子账号，演示从客户注册到月底对账的完整流程
- 邀请第 1-3 个种子客户进群，发邀请码、协助 onboarding

> **Day-5 Done When**：压测过 · 备份能恢复 · 销售拿到了演示账号 · 第 1 个种子客户已经发出邀请码

---

## §03 · 本周交付物清单（验收标准）

### ① 客户能用的资产

- [ ] `https://api.di-matrix.com/v1/chat/completions` 公网可用，OpenAI SDK 直接替换 base_url 即可调通 4 个明星模型
- [ ] `https://console.di-matrix.com` 客户自助门户：注册（邀请制）、API Key、充值、用量、消费明细
- [ ] 支持模型：`gpt-5` / `claude-4.6-sonnet` / `gemini-2.5-pro` / `gemini-2.5-flash` 等
- [ ] 支付通道：Stripe（信用卡 / Apple Pay）
- [ ] 计费精度：按 input/output token 分别计费，与各中转站官方计费偏差 < 1%

### ② 运营能用的资产

- [ ] Metabase 4 个 Dashboard：今日总览 / 客户消耗榜 / 模型分布 / 渠道健康
- [ ] NocoDB 客户 CRM：客户信息编辑、合同备注、状态标签
- [ ] 每日对账脚本 `reconcile.py`：自动跑、自动出 CSV、自动邮件给运营
- [ ] 运营 SOP 文档（5 页）：注册审核、充值核对、客户问题、月底对账、紧急响应

### ③ 团队/合规可用的资产

- [ ] 飞书机器人 3 个 Webhook：新客户、充值、错误率告警
- [ ] 密钥全部 Secret Manager 化（不在代码或 docker-compose 里）
- [ ] 每日数据库备份到 GCS（保留 30 天）
- [ ] 故障演练记录（kill 进程 / 断网 / DB 切换 至少一份）
- [ ] 简单的部署文档（README，让另一个人能在 1 小时内复现环境）

---

## §04 · 砍范围：本周明确不做的事

子函或团队任何成员被催"也加上这个吧"的时候，**请直接指向这一节拒绝**。这些事都重要，但属于第 2-6 周路线图，本周做了任何一项都会让交付延期。

| 不做 | 原因 | 什么时候做 |
|---|---|---|
| 正式落地页 | 种子客户来自销售直推，不需要 SEO 入口 | Sprint-2（W2-3）|
| Mintlify 文档站 | 客户用 OpenAI SDK，文档已经在 OpenAI 官网 | Sprint-2（W2-3）|
| GCP Vertex AI 主线接入 | 资质审批不阻塞本周；先用过桥池开张 | 账号到位后（预计 W2-W4）|
| 多影子公司路由 | 过桥池本身就是多渠道，已自带分散 | Sprint-3（W4，GCP 主线起量后）|
| 智能路由 / 自动 failover | New API 自带基础 failover，本周用默认 | Sprint-4（W5-6）|
| 易支付 / 支付宝 / 微信 | 种子客户多有美元卡，Stripe 先撑着 | Sprint-2（W2-3，对公汇款先人工对账）|
| SSO / SAML / DPA / SOC 2 | 本周拿不下来 enterprise 客户，留给企业版 | Q3-Q4（与 ISO 27001 + SOC 2 路线图同步）|
| Workshop 报名 / 合规白皮书 | 市场动作，不是技术工作 | Sprint-2-3（市场同事主导）|
| K8s / 多 region 容灾 | 80 客户内单 VM 够用，不要过度工程 | 客户数 > 50 时再讨论 |
| MCP Gateway / Agent 治理 | 当前客户 100% 是普通 LLM 调用 | Y2 H1（按 18 个月演进路线）|

---

## §05 · 风险与应急

| 等级 | 风险 | 应对 |
|---|---|---|
| 🔴 高 | 过桥池中转站跑路 / 突然停服 | 4 家中转站组成池子，已自带 failover；运营每天看 4 家健康度（错误率、延迟）；任一家持续 24h 异常即下线 Channel；每家初始充值额度上限 ≤ $1000，限风险敞口 |
| 🔴 高 | 过桥池中转站"假缓存""偷模型"导致鼎茂亏本 | 每周抽查 5% 调用记录人工核对；维护"中转站每模型实际进货价"表，倍率配置以最坏情况为准（保留 3-5% 安全垫）；签合同前明确缓存计费规则 |
| 🟠 中 | Stripe HK 商户账号审批拖延 | 同步申请易支付（备选）；前 7 天若 Stripe 未到账，暂用人工对公汇款（销售加微信跟单）|
| 🟠 中 | 计费偏差超 1%（缓存命中 / 中途切换 channel 导致）| 对账脚本每日跑、偏差 > 0.5% 触发飞书告警；首周客户少时人工核对每一笔 |
| 🟠 中 | 客户报"延迟突然变慢" | Cloudflare 关闭压缩 + 关闭缓存（SSE 必须）；保留 GCP HK→Singapore 的 traceroute 监控 |
| 🟡 低 | New API 升级破坏向后兼容 | 本周 fork 锁定到一个稳定 release tag，2-3 周内不主动升级 |
| 🟡 低 | Logo / UI 不够好看 | 不重要，能用就行；正式 brand 设计 Sprint-2 由市场同事推进 |

### 不可妥协的红线

1. 任何时候 New API 的请求日志都不能存 prompt / completion 全文（合规默认）
2. Stripe / 中转站凭据绝不进 git
3. 第一笔真实充值必须自己测（不能让客户先吃螃蟹）
4. 如果 Day 5 任何一项核心交付未完成，**砍 SOP 文档和 NocoDB**，保 Gateway 上线和支付通路

---

## §06 · 第 2-6 周路线图衔接

这一周交付的是骨架。Day 8 起的第 2-6 周按以下节奏迭代，与 18 个月战略路线图对齐：

| 周次 | 主线 | 交付物 |
|---|---|---|
| W2 | 引流与文档 | Next.js 落地页（含 Workshop 报名）+ Mintlify 文档站；接入易支付（支付宝/微信）；过桥池稳定性周报 |
| W3 | 转化工具 | 路径 A 客户工具：批量"7 折邀请码"群发 + Onboarding 对接；销售 SDR Playbook 文档化 |
| W4 | **GCP 主线接入** | 鼎茂香港 GCP 二级代理资质就位 → 接入 Vertex AI Channel Group → 灰度切流量（先 10% 后 50% 后 100%）；过桥池保留为永久 failover 兜底 |
| W5 | 智能路由 + 行为分析 | 启用基于成本-性能权衡的 channel routing；ClickHouse 接入；调用模型/时段/异常检测 Dashboard；客户健康度评分 |
| W6 | 合规护城河启动 | SOC 2 准备启动（Vanta/Drata 试用）；DPA + SCC 中英双语模板；Trust Center 雏形；算力券剩余天数预测脚本（GCP 主线已就位后）|

---

## 总结

一周后，鼎茂香港的 GCP 代理业务从"概念"变成"已开张"。

这一周不是为了证明技术能做多复杂——是为了让**销售可以拿着真实链接见客户、运营可以看着真实账单收钱、创始人可以告诉合作方"我们已经在跑"**。所有的"高级架构"——智能路由、合规可证明、Agent Gateway、私有节点——都建立在"我们已经活下来"这个前提上。

**复盘会在 Day 7 晚上开**。议题只有三个：
1. 第一个客户的真实调用从哪里失败 / 从哪里满意
2. 5 天里我们少做了什么是必须立即补的
3. 这周经验如何编码进 Sprint-2 的 backlog 优先级

技术的最大杠杆，不是写得多漂亮，而是**让生意先转起来**。剩下的事，让营收来支付。

---

*本 MVP 需求说明书与《01 Executive Summary》《02 完整商业规划》共同构成鼎茂香港 LLM 聚合平台的完整决策包。HTML 渲染版本见 `MVP_一周开发需求说明书.html`。*
