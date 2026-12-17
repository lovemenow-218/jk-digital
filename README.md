# 财务系统数字大屏原型

财务部数字大屏的 HTML 原型，共三套版式，配套模拟数据、原型说明、工作记忆和对话记录。

## 在线预览

点下面的链接直接在浏览器里看三套原型（GitHub Pages 托管）：

- [方案一 经典三栏式](https://lovemenow-218.github.io/jk-digital/dashboard/plan1.html)
- [方案二 整页地图环抱式](https://lovemenow-218.github.io/jk-digital/dashboard/plan2.html)
- [方案五 总览矩阵组合式](https://lovemenow-218.github.io/jk-digital/dashboard/plan5.html)

## 目录

| 路径 | 内容 |
|---|---|
| dashboard/plan1.html | 方案一 经典三栏式：左侧 5 个业务区域卡，中间中国地图，右侧 3 张统计图 |
| dashboard/plan2.html | 方案二 整页地图环抱式：地图铺满整页，底部一排 5 张区域卡，左右两列各 2 张统计图 |
| dashboard/plan5.html | 方案五 总览矩阵组合式：顶部 5 张区域总览卡，中部地图，底部 5 列品牌矩阵 |
| dashboard/data.json | 三套原型共用的模拟数据（业务区域、品牌、门店三级，含门店营业额） |
| docs/原型说明.md | 三套方案的版式、数据口径、交互规则 |
| memory/ | 项目工作记忆（每日工作记录） |
| conversations/对话记录.md | 需求沟通全过程记录（用户与助手的往来消息，按时间排列） |
| conversations/原始会话记录.jsonl | 会话的原始记录文件（含工具调用与成员回报） |

## 预览方式

三份 HTML 都是单文件，数据内联在文件里，直接用浏览器打开即可。地图使用腾讯地图 GL JS，需要联网加载底图和瓦片；离线打开时地图底图不显示，卡片、图表、弹窗仍可正常查看。

## 数据说明

原型阶段的营业额均为模拟数据，按业务区域、品牌、门店三级组织。金额统一千分位、两位小数。门店营业额的拆分规则和各项指标的计算口径见 docs/原型说明.md。
