# JK Digital 财务系统 Open API 开发任务清单（V1）

> **由 ChatGPT 整理并上传**  
> 面向：现有自研财务系统团队、JK Digital 团队、财务负责人、运维/安全人员。  
> 状态：实施任务草案，须经源 MySQL 数据字典与财务口径评审后排期。

## A. 现有财务系统开发团队

### A1. 数据与业务盘点
- [ ] 确认 MySQL 版本、部署拓扑、时区和字符集。
- [ ] 提供脱敏数据字典、完整建表 SQL、ER 图。
- [ ] 明确公司、门店、业务类型、品牌的主数据来源和稳定 ID。
- [ ] 盘点订单、订单明细、退款、支付、费用、凭证、科目、预算、库存、采购、银行流水、应收应付、会员、会员卡、工资汇总的数据表。
- [ ] 每类数据确认稳定主键、门店归属、业务日期、创建/更新时间、状态、作废/冲销/删除规则。
- [ ] 明确多币种、税额、折扣、舍入、会计期间和关账规则。
- [ ] 提供状态枚举及字段说明，确认会员/员工/银行字段白名单。

交付：源数据字典、字段映射表、关系图、业务状态和口径说明。

### A2. Open API 基础设施
- [ ] 建立独立只读 API 模块，统一路径 /open-api/v1。
- [ ] 实现 OAuth 2.0 Client Credentials 或双方确认的等效服务端认证。
- [ ] 提供只读 scopes，禁止使用业务管理员账号。
- [ ] HTTPS、固定 IP 白名单、限流、超时、request_id、审计日志。
- [ ] 统一时间、金额、ID、分页、错误响应和版本兼容规则。
- [ ] 建测试环境、测试 client、脱敏测试数据并发布 API 文档。

交付：测试环境、认证配置、OpenAPI 文档、错误码、限流说明。

### A3. 组织和字典接口
- [ ] GET /meta/business-types
- [ ] GET /meta/brands
- [ ] GET /meta/stores
- [ ] GET /meta/regions
- [ ] GET /meta/finance-subjects
- [ ] GET /meta/products
- [ ] GET /meta/payment-methods
- [ ] GET /meta/member-card-types

要求：返回稳定 ID、名称、状态、上下级关系、更新时间和版本；可以被增量同步。

### A4. 交易和财务资源接口
- [ ] GET /sales/orders
- [ ] GET /sales/order-items
- [ ] GET /sales/refunds
- [ ] GET /sales/payments
- [ ] GET /finance/expenses
- [ ] GET /finance/vouchers
- [ ] GET /finance/voucher-lines
- [ ] GET /finance/budgets
- [ ] GET /finance/ar-ap
- [ ] GET /finance/bank-transactions
- [ ] GET /inventory/products
- [ ] GET /inventory/movements
- [ ] GET /inventory/balances
- [ ] GET /members（脱敏字段）
- [ ] GET /member-cards/transactions
- [ ] GET /hr/payroll-summaries（门店/期间汇总）

每个接口须交付字段类型、必填性、示例、枚举、store_id 规则、时间/金额口径、稳定主键、分页过滤、最大 page size 和限流说明。

### A5. 全局 Change Feed（最高优先级）
- [ ] 建事务性 outbox/change_log，或实现等价的无遗漏变更日志。
- [ ] 业务数据变更和 outbox 事件在同一个数据库事务中提交。
- [ ] 实现 GET /changes?cursor=...&limit=...
- [ ] 事件包含 event_id、sequence/opaque cursor、transaction_id、resource、operation、entity_id、store_id、entity_version、occurred_at。
- [ ] upsert 事件返回完整同步白名单实体快照；delete 返回 tombstone。
- [ ] 覆盖新增、修改、作废、冲销、逻辑删除、硬删除。
- [ ] cursor 可稳定续传，明确过期规则及重新快照方式。
- [ ] 事件允许重复但不可遗漏，发布顺序稳定。
- [ ] outbox 保留策略不得提前删除消费者尚未读取的事件。

验收：创建、修改、退款、冲销、凭证调整、库存调整后，JK 都能从 cursor 获得变化；重复拉取不漏事件。

### A6. 三年以上历史异步导出
- [ ] POST /exports 创建导出任务。
- [ ] GET /exports/{export_id} 查询状态和进度。
- [ ] GET /exports/{export_id}/manifest 获取清单。
- [ ] GET /exports/{export_id}/parts 获取分片下载链接。
- [ ] 支持按资源、日期、门店分片；格式 JSONL/NDJSON 或 UTF-8 CSV。
- [ ] Manifest 提供 snapshot_cursor、schema_version、记录数、分片 SHA-256、大小和生成时间。
- [ ] 支持断点续传、重试、取消、过期重建。
- [ ] 明确跨资源一致快照；若各资源分别快照，需标注边界并说明。
- [ ] 下载链接短时有效，导出文件有保留期限和访问审计。

验收：历史导入后从 snapshot_cursor 开始增量拉取，不遗漏快照期间发生的变化。

### A7. Webhook 推送
- [ ] 配置 JK Digital 回调 URL。
- [ ] 业务事务提交后发布 finance.changes.available。
- [ ] Payload 包含 webhook_id、event_type、occurred_at、high_watermark、resources。
- [ ] 使用 HMAC-SHA256 签名并支持密钥轮换。
- [ ] 失败重试、指数退避、死信告警。
- [ ] 提供投递记录和测试通知。
- [ ] Webhook 只通知；JK 后续仍从 /changes 拉取完整事件。

验收：重复、乱序、延迟通知不重复计金额；通知丢失时定时拉取仍能补齐。

### A8. 财务对账
- [ ] GET /reconciliation/summary，按门店、期间、资源返回记录数与汇总。
- [ ] 明确订单、退款、收款、凭证、库存的核对公式。
- [ ] 提供源端核对样例报表。
- [ ] 配合连续至少 3 个月、多门店抽样核对。
- [ ] 解释跨期、退款、冲销、未结算、库存成本重算等差异。

## B. JK Digital 开发团队

### B1. 数据同步服务
- [ ] Finance API Client：Token、超时、限流、重试、request_id。
- [ ] 安全保存凭证，建立数据源配置。
- [ ] 历史导出任务、分片下载、SHA-256 校验、断点续传。
- [ ] Change Feed Worker：保存最后成功 cursor。
- [ ] 仅在 PostgreSQL 事务成功后推进 cursor。
- [ ] Webhook Receiver：HMAC 校验、去重、可靠入队。
- [ ] 重试队列、死信队列、隔离记录、人工补数。
- [ ] 夜间对账和差异处理。

### B2. PostgreSQL 分层
- [ ] ODS：原始 API 事件、导出 manifest、同步元数据。
- [ ] DIM：公司、业务类型、品牌、门店、区域、科目、商品、支付方式。
- [ ] DWD：订单、明细、退款、支付、费用、凭证、库存、会员卡交易。
- [ ] DWS：门店/品牌/业务类型日汇总和月汇总。
- [ ] ADS：驾驶舱、排行、财务中心、预警模型。
- [ ] AI：分析报告、数据依据、查询审计。
- [ ] integration：cursor、inbox、webhook log、export job、sync log、reconciliation。
- [ ] 实体与事件唯一键、幂等 upsert、版本比较和 tombstone。

### B3. 财务口径和数据质量
- [ ] 财务负责人确认营业额、净收入、退款、折扣、成本、费用、利润口径。
- [ ] 分开经营收入、会计收入和实际收款。
- [ ] 会员储值充值与会员消费确认收入分开。
- [ ] 费用单据与凭证去重，避免双重扣减。
- [ ] 统一币种、税额、精度、时区和会计期间。
- [ ] 按门店/日期对记录数和金额对账。
- [ ] 报表标明数据截至时间和完整状态。

### B4. 应用和 AI
- [ ] 大屏只通过 JK 后端 API 读取分析库。
- [ ] 集团/业务/品牌/门店权限由后端强制校验。
- [ ] AI 通过受控查询工具读取数据，不直连源 MySQL、不执行任意 SQL。
- [ ] AI 报告带指标口径、日期范围和数据依据。
- [ ] 源 API 故障时展示最近成功数据及更新时间。
- [ ] Demo 模拟数据与生产数据分离。

## C. 联合实施顺序

| 阶段 | 工作 | 负责人 | 完成标志 |
|---|---|---|---|
| 0 | 数据字典、源表与口径盘点 | 双方+财务 | 字段映射评审通过 |
| 1 | API 认证、字典和资源接口 | 财务系统团队 | 测试环境可调用 |
| 2 | Change Feed/outbox | 财务系统团队 | 更新/作废/冲销可续传 |
| 3 | 历史导出和 manifest | 财务系统团队 | 3 年以上数据可分片导出 |
| 4 | JK 同步、ODS、幂等入库 | JK 团队 | 1–2 家试点门店通过 |
| 5 | Webhook 与对账 | 双方 | 重复/丢失通知测试通过 |
| 6 | 财务标准化、DWS/ADS | JK+财务 | 多月对账通过 |
| 7 | 大屏真实数据和 AI | JK 团队 | 报表有数据依据 |
| 8 | 安全、压测、全门店上线 | 双方 | 验收清单通过 |

## D. 联合验收用例

- [ ] 新增订单只统计一次。
- [ ] 修改订单更新原记录，不新增重复订单。
- [ ] 退款与原订单关联正确，跨日/月退款按确认口径归属。
- [ ] 订单作废、凭证冲销保留历史和审计。
- [ ] 同一事件重复投递可幂等去重。
- [ ] Webhook 乱序不影响 cursor 顺序。
- [ ] Webhook 全部丢失，定时拉取仍补齐。
- [ ] JK 服务重启后从最后成功 cursor 恢复。
- [ ] 历史分片下载中断可校验和续传。
- [ ] 快照期间发生的源数据修改可在增量阶段补齐。
- [ ] 门店品牌/业务归属变更同步正确。
- [ ] 会员卡充值、退款、消费与收入/储值口径不混淆。
- [ ] 关账后的凭证调整按财务规则反映。
- [ ] API 429/5xx 遵循退避策略，旧数据仍可查看。
- [ ] 越权门店查询被后端拒绝。
- [ ] 连续 3 个月、多门店对账差异有解释和处理记录。

## E. 待评审冻结参数

MySQL/财务系统版本；Open API 域名和认证；QPS、超时、限流和最大分页；cursor 保留期限；历史导出格式、分片大小、文件保留期；字段与枚举；会员/员工/银行字段白名单；Webhook 回调地址、签名轮换和重试；门店营业时区、会计期间、关账规则；财务指标和对账公式。

---
实际开发以前，应以源数据字典、财务负责人确认的会计口径及双方评审通过的 OpenAPI 契约为准。
