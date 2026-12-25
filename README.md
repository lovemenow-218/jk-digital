# 财务系统数字大屏原型

财务部数字大屏的 HTML 原型，共五套版式，配套模拟数据、原型说明、工作记忆和对话记录。

## 在线预览

点下面的链接直接在浏览器里看五套原型（GitHub Pages 托管）：

- [方案一 经典三栏式](https://lovemenow-218.github.io/jk-digital/dashboard/plan1.html)
- [方案二 整页地图环抱式](https://lovemenow-218.github.io/jk-digital/dashboard/plan2.html)
- [方案五 总览矩阵组合式](https://lovemenow-218.github.io/jk-digital/dashboard/plan5.html)
- [方案六 区域卡置顶 + 自绘地图](https://lovemenow-218.github.io/jk-digital/dashboard/plan6.html)
- [方案七 集团经营驾驶舱](https://lovemenow-218.github.io/jk-digital/dashboard/金阔财务系统数字大脑.html)
- [金阔数字大屏管理后台](https://lovemenow-218.github.io/jk-digital/dashboard/金阔集团管理后台.html)

## 目录

| 路径 | 内容 |
|---|---|
| dashboard/plan1.html | 方案一 经典三栏式：左侧 5 个业务区域卡，中间中国地图，右侧 3 张统计图 |
| dashboard/plan2.html | 方案二 整页地图环抱式：地图铺满整页，底部一排 5 张区域卡，左右两列各 2 张统计图 |
| dashboard/plan5.html | 方案五 总览矩阵组合式：顶部 5 张区域总览卡，中部自绘立体省份地图，底部 5 列品牌矩阵 |
| dashboard/plan6.html | 方案六 方案二与方案五结合：5 张区域卡移到顶部，中间为自绘立体省份地图，左右各 2 张统计图 |
| dashboard/金阔财务系统数字大脑.html | 方案七 集团经营驾驶舱：顶栏九入口（5 业务 + 4 集团）整页切换，业务页与四个集团工作台按九按钮模块规划分析逐页实现，返回集团总览 |
| dashboard/金阔集团管理后台.html | 金阔数字大屏管理后台：左侧九个核心入口与大屏顶部标签同名同序，另设平台管理；四类业态共用八大经营页面，超市独立零售模型 |
| dashboard/data.json | 五套原型共用的模拟数据（业务区域、品牌、门店三级，含门店营业额） |
| docs/原型说明.md | 六套方案的版式、数据口径、交互规则 |
| docs/方案七页面原型规范.md | 方案七六个页面的布局、指标公式与口径、数据库字段 |
| docs/九按钮模块规划分析.md | 顶部九个入口的定位、业务模块设计、集团职能设计、优先级、口径及待确认事项（规划建议，未实施） |
| docs/餐酒吧数据大屏驾驶舱体系文档.docx | 老板发来的原始体系文档（夜场业态的驾驶舱规格书，原件归档） |
| docs/餐酒吧数据大屏驾驶舱体系文档.pdf | 原件的 PDF 版（29 页，保留原版式，GitHub 可直接在线预览） |
| docs/餐酒吧数据大屏驾驶舱体系文档.md | 原件的 Markdown 版（612 行，1 个标题、13 章、25 节、28 张表；内嵌结构图在 docs/assets/） |
| docs/驾驶舱体系文档原文精读分析.md | 家里的 DeepSeek 对老板原件的独立精读：13 章结构、主屏/三视图/8 专项/筹建资金/人力/28 指标/16 数据源/红橙黄预警/实施路线（独立记忆，与九按钮规划分开看） |
| docs/方案七与驾驶舱体系文档对照表.md | 方案七（dashboard/金阔财务系统数字大脑.html）与老板原件逐项对照：已实现 / 部分 / 未实现 / 不适用，含指标、预警、时段等差距 |
| docs/后台管理菜单总表.md | 后台九个核心入口与平台管理的一级/二级菜单基线 |
| docs/后台原型阶段与分期实施原则.md | 当前原型阶段、九标签导航、菜单完整性、代码审查与分期实施原则 |
| docs/PROJECT_MEMORY.md | ChatGPT 整理并上传的 JK Digital 项目记忆、已确认决策和待办 |
| docs/API_INTEGRATION_SPEC.md | ChatGPT 整理并上传的自研财务系统 Open API 集成规范 V1.0 草案 |
| docs/财务系统API开发任务清单.md | ChatGPT 整理并上传的财务系统与 JK Digital 双方开发任务及验收清单 |
| api/openapi-v1.yaml | ChatGPT 整理并上传的 OpenAPI 3.1 接口契约初稿（代表性接口，待补齐） |
| memory/ | 项目工作记忆（每日工作记录） |
| conversations/对话记录.md | 需求沟通全过程记录（用户与助手的往来消息，按时间排列） |
| conversations/原始会话记录.jsonl | WorkBuddy 会话的原始记录文件（含工具调用与成员回报） |
| conversations/旧会话-餐酒吧大屏文档分析与开发完善.md | 旧工作区会话 18 轮完整整理（迁移时归档） |
| conversations/旧会话-原始日志.jsonl | 旧工作区会话的原始事件日志（15.9MB） |
| conversations/dsh-sessions/ | DSH 各会话的原始事件日志 .jsonl（cfebfb57 当前会话、cac3a0e6、e7bdea18、f84a1ab7、ee55caad、68e1eb66、417e2596）与 index.json |
| docs/迁移接续说明.md | 旧会话迁移到本工作区的接续说明（中断原因、停在哪、待办） |
| docs/附件-用户屏幕截图-2560x1392.jpg | 旧会话最后一轮用户发的屏幕截图（2560×1392） |

## Word 文档归档

Word 原件继续保留在 `docs/`，同名转存一份 PDF 供 GitHub 在线预览，再同名转存一份 Markdown 供在线阅读、全文检索和后续编辑；文档里的图片放到 `docs/assets/` 并在 Markdown 中相对引用。以后遇到新的 Word 文档入库，都按这个方式一起保存。

## 预览方式

五份 HTML 都是单文件，数据内联在文件里，直接用浏览器打开即可。方案一、方案二使用腾讯地图 GL JS，需要联网并通过代理服务加载底图和瓦片，脱离代理的静态托管页面上底图不显示，卡片、图表、弹窗仍可正常查看；方案五、方案六、方案七使用内联省界数据自绘地图，不依赖外部服务，任何环境都能完整显示。方案七顶部九个入口按钮为整页切换详情页（2026-12-18 起）；方案一/二/五/六的按钮仍为纯展示。[九按钮模块规划分析](docs/九按钮模块规划分析.md) 为方案七页面内容的规划依据。

## 数据说明

原型阶段的营业额均为模拟数据，按业务区域、品牌、门店三级组织。金额统一千分位、两位小数。门店营业额的拆分规则和各项指标的计算口径见 docs/原型说明.md。

## 管理后台原型规划

- docs/后台原型阶段与分期实施原则.md：当前原型阶段、菜单完整性、代码审查发现及分期实施原则。
