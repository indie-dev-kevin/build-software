<p align="right"><a href="./README.md">English</a> · <strong>简体中文</strong></p>

# sheji · 设计

给 Claude Code 用的一套固定设计流程，让 AI 做的页面不再像草稿。分五层：写到数值的基础规范、每类页面一张原则卡、页面只能从中取值的 CSS 变量、检查做工的脚本，以及一套用户拍板三次（定信息摆法、挑样式、定主页面）的流程。

属于 [build-software](../README.zh-CN.md)：需求拆解 → **设计** → 代码执行 → 验收测试。

## 什么时候用

- 新产品、网站、App 开工，还没有 `doc/design/DESIGN.md`。
- 要定风格、配色、字体，或者某个页面“像草稿”要改版。
- 只要评审：跑检查、一屏一屏截图，写出最多 5 个问题。

点名了改哪儿的小改动（“这个按钮深一点”）直接改，不走整套流程。

## 用起来是什么样

```text
/sheji 给一个小牙科诊所的预约 App 设计官网首页，
先出两三个能点的原型，再出高保真样式给我挑，最后做完整页面。
```

流程：一页简报 → 能点的原型 → 看同类产品和竞品 → 高保真样式备选 → 主页面，过检查和复核 → 写 `DESIGN.md` 和 `tokens.css` → 铺开其他页面。

## 文件夹里有什么

| 路径 | 是什么 |
|---|---|
| `SKILL.md` | 设计流程和交稿检查 |
| `jobs/new.md` | 新产品从原型、样式到定稿的流程 |
| `spec.md` | 基础规范：间距、字号、颜色分工、圆角、阴影、动画、零件状态，写到数值。只管做工，不管风格 |
| `types/` | 五类页面各一张卡（展示页、阅读页、C 端产品、工具、管理后台）：人来干什么、用哪一档疏密、什么算过度 |
| `taste.md` | 作者自己的口味，拿来当起点，改成你自己的 |
| `states.md` | 业务页面最容易漏的空状态、加载、出错等情况 |
| `themes.md` | 管理后台和小程序的起步配色，对比度已算过 |
| `templates/` | 简报、`DESIGN.md`、`tokens.css`（变量和基础零件）、风格样张、调研和出图任务书 |
| `scripts/check.mjs` | 做工检查：字号、间距刻度、字重、居中、对比度、中英混杂。不合格退出码 1 |
| `scripts/shoot.mjs`、`screens.sh` | 电脑和手机截图，一屏一屏截再拼成总图 |
| `scripts/live.sh`、`references/live.md` | 在浏览器里点页面的某一块提意见，当场出三版挑 |
| `platforms/web-static-cn.md` | 中文静态网站的硬约束（微信内置浏览器等） |

脚本要 Node 22+ 和本机的 Chrome、Chromium 或 Edge。

## 免费版和 Pro

免费版能把一个新产品从零设计到底。Pro 加上：已有产品加功能和改版、成套的复核手册和校准图、小程序 / 若依后台 / iPhone（SwiftUI）专项。添达 Pro 一次 ¥9.9：[ai.tianda.studio/me](https://ai.tianda.studio/me/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-sheji-pro-zh)。

## 最近更新

**v2026.12.19** · 2026-12-19

- 新产品先出可交互的原型确定信息组织与交互，再独立选择高保真样式，最后确认完整主页面。
- 样式设计先看近期优秀同类产品和竞品，五类页面各有参考方向及样式要做足的内容。
- 检查新增双语参数、灰阶、段末孤字和样式文件未加载提示，品牌字和产品演示按实际用途检查；逐屏截图等待入场动画并自动判断到底。
- **Pro** · 已有产品按硬伤、信息组织与交互、样式差距分开诊断，再决定局部调整或整体改版。
- **Pro** · 独立复核收为四个问题，仅在新产品或整体改版定稿前进行，新增校准案例。

**v2026.12.14** · 2026-12-14

- 做工检查加上显示问题：文字对比度、首屏停在透明、手机输入框小于 16px、弹窗按钮够不着、中文页混英文整句。
- 开头先分活：小改动直接改，只评审的交完就停，新产品走完整流程。
- **Pro** · 复核手册加「换名」「模板复读」两个测试，结论改成最多 5 个问题、还能更好、保留三段。

完整记录：[CHANGELOG.zh-CN.md](../CHANGELOG.zh-CN.md)

## 延伸阅读

- 出自指南：[用 AI 从零开发可长期维护的软件](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-sheji-guide-zh)
- 怎么改成适合你自己的：[怎么用这个仓库](../README.zh-CN.md#怎么用这个仓库)
