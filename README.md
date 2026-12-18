# 财务系统数字大屏原型

财务部数字大屏的 HTML 原型，共五套版式，配套模拟数据、原型说明、工作记忆和对话记录。

## 在线预览

点下面的链接直接在浏览器里看五套原型（GitHub Pages 托管）：

- [方案一 经典三栏式](https://lovemenow-218.github.io/jk-digital/dashboard/plan1.html)
- [方案二 整页地图环抱式](https://lovemenow-218.github.io/jk-digital/dashboard/plan2.html)
- [方案五 总览矩阵组合式](https://lovemenow-218.github.io/jk-digital/dashboard/plan5.html)
- [方案六 区域卡置顶 + 自绘地图](https://lovemenow-218.github.io/jk-digital/dashboard/plan6.html)
- [方案七 集团经营驾驶舱](https://lovemenow-218.github.io/jk-digital/dashboard/plan7.html)

## 目录

| 路径 | 内容 |
|---|---|
| dashboard/plan1.html | 方案一 经典三栏式：左侧 5 个业务区域卡，中间中国地图，右侧 3 张统计图 |
| dashboard/plan2.html | 方案二 整页地图环抱式：地图铺满整页，底部一排 5 张区域卡，左右两列各 2 张统计图 |
| dashboard/plan5.html | 方案五 总览矩阵组合式：顶部 5 张区域总览卡，中部自绘立体省份地图，底部 5 列品牌矩阵 |
| dashboard/plan6.html | 方案六 方案二与方案五结合：5 张区域卡移到顶部，中间为自绘立体省份地图，左右各 2 张统计图 |
| dashboard/plan7.html | 方案七 集团经营驾驶舱：顶栏 + 左五大业务经营矩阵 / 中集团 KPI 与立体门店地图 / 右经营风险中心三栏，业务卡与预警可点开详情 |
| dashboard/data.json | 五套原型共用的模拟数据（业务区域、品牌、门店三级，含门店营业额） |
| docs/原型说明.md | 六套方案的版式、数据口径、交互规则 |
| docs/方案七页面原型规范.md | 方案七六个页面的布局、指标公式与口径、数据库字段 |
| docs/九按钮模块规划分析.md | 顶部九个入口的定位、业务模块设计、集团职能设计、优先级、口径及待确认事项（规划建议，未实施） |
| memory/ | 项目工作记忆（每日工作记录） |
| conversations/对话记录.md | 需求沟通全过程记录（用户与助手的往来消息，按时间排列） |
| conversations/原始会话记录.jsonl | 会话的原始记录文件（含工具调用与成员回报） |

## 预览方式

五份 HTML 都是单文件，数据内联在文件里，直接用浏览器打开即可。方案一、方案二使用腾讯地图 GL JS，需要联网并通过代理服务加载底图和瓦片，脱离代理的静态托管页面上底图不显示，卡片、图表、弹窗仍可正常查看；方案五、方案六、方案七使用内联省界数据自绘地图，不依赖外部服务，任何环境都能完整显示。截至提交 `e342fa9`，顶部九个入口按钮均为纯展示，不响应点击跳转；[九按钮模块规划分析](docs/九按钮模块规划分析.md) 仅作后续设计参考。

## 数据说明

原型阶段的营业额均为模拟数据，按业务区域、品牌、门店三级组织。金额统一千分位、两位小数。门店营业额的拆分规则和各项指标的计算口径见 docs/原型说明.md。
