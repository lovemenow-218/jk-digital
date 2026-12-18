# JK Digital ↔ 自研财务系统 Open API 集成规范（V1.0 草案）

> **由 ChatGPT 整理并上传**  
> 状态：设计基线，待财务系统开发团队与财务负责人评审。本文是双方接口契约草案，不代表接口已经实现；真实字段、枚举和会计口径须按现有 MySQL 数据字典确认。

## 1. 已确定的集成模式

**定时 API 拉取为主 + Webhook 变更通知加速 + 三年以上历史异步导出 + 夜间对账兜底。**

- 自研财务系统仍是业务交易和会计核算的权威数据源。
- 财务系统开放只读 Open API，不向 JK Digital 开放生产 MySQL 账号。
- JK Digital 通过 API 拉取数据，存入独立 PostgreSQL，完成标准化、汇总、报表、预警和 AI 分析。
- Webhook 只通知变更范围和最新游标，不作为唯一数据通道，不要求推送完整财务明细。
- JK Digital 不通过本接口修改源系统订单、凭证、资金、库存或会员卡数据。

V1 覆盖组织/门店、销售订单及明细、退款、支付、费用、科目、凭证及凭证明细、预算、库存、采购、会员、会员卡交易、银行流水、应收应付、门店工资汇总等资源。源系统暂不具备的资源应标记为不支持，不得伪造数据。

## 2. API 基础规范

- 测试环境：HTTPS://{test-host}/open-api/v1
- 生产环境：HTTPS://{prod-host}/open-api/v1
- TLS 1.2 或更高版本。
- 时间戳使用 ISO 8601，建议统一 UTC；营业日期使用 YYYY-MM-DD，二者不得混淆。
- 金额使用十进制字符串，例如 "1280.50"，不得使用浮点数。
- ID 使用字符串，避免前端 JavaScript 大整数精度丢失。
- 币种使用 ISO 4217，例如 CNY。
- 列表分页使用不透明 cursor；不得使用大 OFFSET 作为增量同步机制。
- 所有响应带 request_id；所有变更事件带唯一 event_id。

## 3. 认证与权限

首选 OAuth 2.0 Client Credentials。财务系统为 JK Digital 创建独立 client_id/client_secret，Token 建议 15–60 分钟过期，由 JK 后端自动续期。密钥只能保存在服务端密钥管理或环境变量中。

建议只读 scopes：
- org.read
- sales.read
- payments.read
- finance.read
- inventory.read
- members.read
- exports.read
- reconciliation.read

不得授予修改订单、退款、凭证、调账等权限。仅允许 JK Digital 固定出口 IP 或私网访问，使用 HTTPS；支持密钥轮换和吊销。日志禁止记录 Token、secret、会员手机号、银行卡号等敏感信息。

## 4. 通用实体数据契约

每个可同步实体尽量提供以下公共字段：

| 字段 | 类型 | 要求 |
|---|---|---|
| id | string | 源系统稳定主键，不可复用 |
| company_id | string | 公司主体 ID |
| store_id | string/null | 门店 ID；集团级资源可为空 |
| business_type_id | string/null | 业务类型 ID |
| brand_id | string/null | 品牌 ID |
| created_at | datetime | 源系统创建时间 |
| updated_at | datetime | 最后修改时间 |
| version | integer/string | 实体版本，建议单调递增 |
| status | string | 业务状态，须提供枚举字典 |
| is_deleted | boolean | 逻辑删除标记；硬删除须提供 tombstone |

门店级记录必须返回 store_id。不得用门店名称代替稳定 ID 关联。JK Digital 使用 source_system + resource + source_id 建立来源映射。

标准列表响应：

~~~json
{
  "data": [],
  "page": {
    "next_cursor": "opaque-cursor",
    "has_more": false,
    "limit": 500
  },
  "meta": {
    "request_id": "req_xxx",
    "server_time": "2026-12-18T08:30:00Z"
  }
}
~~~

缺失金额使用 null，不得用空字符串表达未知金额。

## 5. API 端点清单

### 5.1 组织和字典

| Method | Path | 内容 |
|---|---|---|
| GET | /meta/business-types | 五大业务类型 |
| GET | /meta/brands | 品牌列表 |
| GET | /meta/stores | 门店及组织归属 |
| GET | /meta/regions | 大区、省、市 |
| GET | /meta/finance-subjects | 会计科目 |
| GET | /meta/products | 商品/服务项目 |
| GET | /meta/payment-methods | 支付方式 |
| GET | /meta/member-card-types | 会员卡类型 |
| GET | /health | API 健康检查 |

字典数据必须进入变更流，或支持 updated_since。

### 5.2 业务资源

| Method | Path | 内容 |
|---|---|---|
| GET | /sales/orders | 销售订单 |
| GET | /sales/order-items | 订单明细 |
| GET | /sales/refunds | 退款、退货、冲正 |
| GET | /sales/payments | 收款和支付流水 |
| GET | /finance/expenses | 费用单据/明细 |
| GET | /finance/vouchers | 会计凭证 |
| GET | /finance/voucher-lines | 凭证明细 |
| GET | /finance/budgets | 预算 |
| GET | /finance/ar-ap | 应收应付和账龄所需信息 |
| GET | /finance/bank-transactions | 银行流水和对账状态 |
| GET | /inventory/products | 商品资料 |
| GET | /inventory/movements | 入库、出库、调拨、盘点、报损 |
| GET | /inventory/balances | 指定时点库存余额 |
| GET | /members | 会员分析所需脱敏资料 |
| GET | /member-cards/transactions | 充值、消费、退款、余额调整 |
| GET | /hr/payroll-summaries | 门店/期间工资汇总 |

集合接口用于历史补数、抽查和对账，建议支持 store_id、日期范围、cursor、limit。日常增量的权威方式是下文的全局 changes 游标。

### 5.3 统一变更流（核心）

**GET /changes?cursor={cursor}&limit=500**

可选参数 resources，用于限定资源类型。建议默认 limit=500、最大 2000。

响应示例：

~~~json
{
  "data": [{
    "event_id": "evt_01J...",
    "sequence": "982001",
    "transaction_id": "txn_8891",
    "resource": "sales.orders",
    "operation": "upsert",
    "entity_id": "10086",
    "store_id": "STORE001",
    "entity_version": 4,
    "occurred_at": "2026-12-18T08:29:59Z",
    "data": {
      "id": "10086",
      "store_id": "STORE001",
      "business_date": "2026-12-18",
      "gross_amount": "1280.00",
      "refund_amount": "0.00",
      "status": "completed",
      "currency": "CNY",
      "updated_at": "2026-12-18T08:29:59Z",
      "version": 4
    }
  }],
  "page": {
    "next_cursor": "opaque-next-cursor",
    "has_more": true,
    "limit": 500
  },
  "meta": {
    "high_watermark": "opaque-high-watermark",
    "request_id": "req_xxx",
    "server_time": "2026-12-18T08:30:00Z"
  }
}
~~~

operation 约定：
- upsert：新增或修改，data 返回完整的同步白名单实体快照。
- delete：删除 tombstone，至少返回 resource、entity_id、store_id、entity_version、occurred_at；消费者不得再依赖查询已删除实体。

游标规则（必须满足）：
1. cursor 是服务端签发的不透明字符串，客户端不得解析或自行生成。
2. 服务端提供无遗漏、稳定排序的变更序列；优先采用事务性 outbox/change_log。
3. 事件只有在源业务事务提交后才可见。
4. 允许同一事件重复返回（at-least-once），但 event_id 必须唯一。
5. next_cursor 是本页完整边界；JK Digital 必须在本页所有事件可靠写入 PostgreSQL 后才提交该游标。
6. 支持从游标续传，并明确 cursor 过期（建议返回 410 CURSOR_EXPIRED）后的重建流程。
7. 事件包含 transaction_id 和 entity_version，帮助识别同一事务及实体版本。
8. 退款、冲销、凭证调整、库存成本调整、会员卡余额调整等影响分析结果的变更必须进入变更流。

建议财务系统在业务事务内写 transactional outbox/change_log，再由发布器提供 /changes。仅靠 updated_at 时间戳不足以保证不漏历史修改和硬删除。

## 6. 三年以上历史异步导出

### 6.1 端点

- POST /exports：创建导出任务。
- GET /exports/{export_id}：查询状态和进度。
- GET /exports/{export_id}/manifest：获取分片、校验和、记录数和快照游标。
- GET /exports/{export_id}/parts：获取分片下载链接。

创建请求示例：

~~~json
{
  "resources": [
    "org.stores",
    "sales.orders",
    "sales.order_items",
    "sales.refunds",
    "sales.payments",
    "finance.expenses",
    "finance.vouchers",
    "finance.voucher_lines",
    "inventory.movements",
    "member_cards.transactions"
  ],
  "filters": {
    "business_date_from": "2023-01-01",
    "business_date_to": "2026-12-18",
    "store_ids": []
  },
  "format": "jsonl",
  "include_manifest": true
}
~~~

创建响应必须返回 export_id、status、created_at 和 snapshot_cursor。Manifest 至少包含 export_id、snapshot_cursor、schema_version、generated_at，以及每个 part 的 part_id、resource、record_count、size_bytes、sha256 和 download_url。

### 6.2 导出要求

- 异步任务，不能让 HTTP 请求等待整个大文件生成。
- 按资源、日期、门店分片；支持断点续传、失败重试、取消和过期重建。
- 建议 JSONL/NDJSON 或 UTF-8 CSV；金额使用十进制字符串。
- 分片提供记录数、文件大小和 SHA-256。
- 下载链接短时有效；导出文件设置保留周期和访问审计。
- **Manifest 的 snapshot_cursor 必须与导出快照边界一致。** 导入完成后 JK Digital 从该游标开始消费 /changes，才能避免导出期间新增/修改的数据漏同步。
- 若无法提供跨资源一致快照，必须明确每个资源的快照边界；JK 侧在关联核验和财务对账通过前不得把该批数据标记为正式可用。

## 7. Webhook 协议

Webhook 是通知，不是第二套权威数据通道。JK Digital 回调接收地址建议：

POST /api/integrations/finance/webhooks/events

通知示例：

~~~json
{
  "webhook_id": "wh_01J...",
  "event_type": "finance.changes.available",
  "source_system": "jk-finance",
  "occurred_at": "2026-12-18T08:30:00Z",
  "high_watermark": "opaque-high-watermark",
  "resources": ["sales.orders", "sales.refunds"],
  "event_count": 18
}
~~~

请求头：
- X-JK-Webhook-Id
- X-JK-Webhook-Timestamp
- X-JK-Webhook-Signature: v1=<hex_hmac_sha256>

签名建议为 HMAC-SHA256(timestamp + "." + raw_request_body)。接收端必须校验签名和时间窗口（建议 5 分钟）、按 webhook_id 去重、先可靠入队再返回 2xx，然后异步从 /changes 拉取到通知中的 high_watermark。不得直接按 event_count 或通知金额修改大屏数据。

建议失败指数退避并进入死信队列；即使 Webhook 丢失，定时 /changes 仍必须补齐所有变更。

## 8. JK Digital 同步服务设计

建议独立部署 jk-sync-service，模块如下：

- FinanceApiClient：认证、HTTP 超时、限流、重试、request_id。
- BootstrapExportWorker：历史导出任务、分片下载、校验、断点续传。
- ChangeFeedWorker：按 cursor 拉增量。
- WebhookReceiver：签名校验、去重、可靠入队。
- Normalizer：字段、状态、时区和金额标准化。
- UpsertWriter：幂等写 PostgreSQL。
- ReconciliationWorker：源端/目标端按门店、日期、资源对账。
- Retry/DLQ：重试、死信、隔离和人工补数。
- SyncAdminApi：同步状态、日志、重跑、补同步和暂停。

### 8.1 初始同步频率建议

| 数据类型 | Webhook | 定时拉取 |
|---|---|---|
| 订单/明细、退款、支付 | 变更通知 | 每 5 分钟 |
| 会员卡交易 | 变更通知 | 每 5 分钟 |
| 费用、凭证 | 变更通知 | 每 10–15 分钟 |
| 库存变动 | 变更通知 | 每 10–15 分钟 |
| 商品、会员、门店字典 | 可选 | 每小时或每日 |
| 预算、工资汇总 | 变更通知 | 每日及变更后 |
| 银行流水、应收应付 | 变更通知 | 每 15–60 分钟，按源系统更新频率 |

Webhook 正常时尽快触发拉取；无论 Webhook 是否成功，定时 cursor 拉取始终运行。夜间执行资源级对账和必要补扫。上述频率需经 API 限流和数据延迟压测确认。

### 8.2 单页增量处理

1. 读取数据源最后成功提交的 cursor。
2. 调用 /changes。
3. 校验 event_id、resource、operation、store_id、schema_version。
4. 按 event_id 写入 inbox/event ledger 去重。
5. 在同一个 PostgreSQL 事务中保存原始事件、更新标准层实体/tombstone、标记事件处理状态。
6. 事务成功后才持久化 next_cursor。
7. has_more=true 则继续下一页。
8. 429 遵循 Retry-After；5xx 指数退避；401 刷新 Token 后重试一次；403 告警。
9. 脏数据进入隔离队列，必须保证已持久化且可重放后才允许推进页游标。

幂等键建议：
- 事件：source_system + event_id。
- 实体：source_system + resource + source_id。
- 较旧 entity_version 不得覆盖新版本。
- delete 保留 tombstone；退款、冲销、会员卡调整、凭证作废应保留业务事件，不能简单物理删除。

### 8.3 PostgreSQL Schema 建议

- ods：原始 API 数据、事件、导出 manifest、同步元数据。
- dim：company、business_type、brand、store、region、subject、product。
- dwd：订单、明细、退款、支付、费用、凭证、库存、会员卡交易。
- dws：门店/品牌/业务类型日汇总、月汇总。
- ads：驾驶舱、排行、财务报表和预警查询模型。
- ai：AI 报告、分析依据、查询审计。
- integration：cursor、inbox、webhook log、export job、sync log、reconciliation。

## 9. 财务口径和安全要求

必须区分：
- 订单经营额、退款、折扣、净销售额。
- 实际收款与会计确认收入。
- 会员卡充值、消费、退款和未消费储值。
- 商品成本与采购入库成本。
- 费用单据与对应会计凭证。
- 经营利润、会计利润和现金流。

会员卡充值不应直接等同当期营业收入。费用明细和会计凭证可能是同一笔支出，必须避免重复扣减。AI 只访问 JK 后端经过权限校验的查询工具，不直连源 MySQL、不执行任意 SQL。

会员、员工工资和银行资料采用字段白名单与最小必要原则。源 API 故障时，JK 大屏继续显示上次成功数据并标记更新时间，不得伪装实时。

## 10. 错误处理

统一错误对象包含 code、message、retryable、request_id、details。

| HTTP | 场景 | 处理 |
|---|---|---|
| 400 | 参数错误 | 不重试 |
| 401 | Token 无效/过期 | 刷新 Token 后重试一次 |
| 403 | scope 不足 | 告警并修正授权 |
| 409 | 版本/状态冲突 | 重新读取或人工处理 |
| 410 | cursor/导出文件过期 | 重新导出或重建快照 |
| 422 | 业务校验失败 | 隔离并告警 |
| 429 | 超限 | 遵循 Retry-After |
| 500/502/503/504 | 暂时故障 | 指数退避 |

## 11. 运行监控和验收

管理端至少显示：最后成功 cursor、各资源最后拉取时间、处理数量/失败数、Webhook 接收和验签状态、导出任务进度与 checksum、同步延迟、死信数量、最近对账结果、源 API 健康和限流状态。

初始目标：常规业务数据延迟目标 10 分钟以内；Webhook 正常时数分钟以内（均为建议 SLA，最终需压测确认）。服务重启后从最后成功 cursor 恢复；源系统不可用时保留最后成功数据并标明数据时间。

验收：
- [ ] 独立只读认证和 scopes。
- [ ] 三年以上异步导出可分片、校验和断点续传。
- [ ] snapshot_cursor 可衔接增量，不漏导出期间变化。
- [ ] /changes 游标稳定可续传，更新、作废、冲销、删除有明确语义。
- [ ] Webhook 验签、去重、重试；丢通知不丢数据。
- [ ] 同一事件重复到达不产生重复金额。
- [ ] cursor 只在目标库事务提交后推进。
- [ ] 订单、退款、支付、凭证、库存、会员卡按确认口径完成抽样对账。
- [ ] 会员充值与收入分离；经营利润、会计利润、现金流分别核对。
- [ ] 总部/业务/品牌/门店权限由后端强制执行。

## 12. 双方评审后冻结的参数

MySQL/财务系统版本；真实字段、ID、枚举和状态；业务/品牌/门店关系；outbox/change_log 实现；snapshot_cursor 语义；API 域名、QPS、超时、分页；cursor 保留期限；导出分片和保留周期；Webhook 回调、签名轮换和重试；会员/工资/银行数据白名单；营业时区、会计期间和结账规则；财务指标和对账公式。

---

**V1 定案方向：定时 API 拉取为主 + Webhook 触发加速 + 三年以上异步历史导出 + 对账任务兜底。Webhook 不替代 cursor 增量接口；PostgreSQL 是 JK Digital 独立分析数据库；源 MySQL 不对大屏和 AI 直接开放。**
