<p align="right"><a href="./README.md">English</a> · <strong>简体中文</strong></p>

# yanshou · 验收测试

用一张在线表格走完甲方验收。甲方在表格（默认飞书电子表格）里提问题和调整，AI 拉取新行，看描述和截图用自己的话复述每个问题，分类，批量修复，每处修复派独立复核者检查，部署，再在表格里写三种结论之一：已处理、待您确认、未解决。

属于 [build-software](../README.zh-CN.md)：需求拆解 → 设计 → 代码执行 → **验收测试**。

## 什么时候用

- 项目交付验收，甲方在共享表格里提问题。
- 希望每个问题从“新提”跟到“甲方确认”，没真正查过的不回复。

## 用起来是什么样

```text
/yanshou 看看甲方表格里有没有新问题，能明确的就修，
把结果写回表格。
```

每一步由 `yanshou.py next` 给出：拉取、分类、修复、复核、部署、写回，或者等甲方。AI 只写表格里的一列；所有状态变化都记进台账（`qa/yanshou/ledger.jsonl`）。

## 文件夹里有什么

| 路径 | 是什么 |
|---|---|
| `SKILL.md` | 术语、命令、每个 action 怎么做 |
| `scripts/yanshou.py` | 状态机，也是改台账的唯一入口 |
| `scripts/ledger.py` | 台账：一个问题一条，用行内容的指纹做键 |
| `scripts/adapters/` | 表格平台：飞书电子表格、带图的 Excel，以及测试用的假平台 |
| `templates/` | 项目配置 `yanshou.json`、复述卡、独立复核任务书 |
| `scripts/test_yanshou.py` | 测试 |

要 Python 3.10+。飞书平台用飞书命令行 `lark-cli`；换别的表格平台就自己写一个适配器。

## 免费版和 Pro

免费版和 Pro 一样：离开在线表格就用不了，所以没拆。添达 Pro（一次 ¥9.9）包含它和其他全部 Skill：[ai.tianda.studio/me](https://ai.tianda.studio/me/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-yanshou-pro-zh)。

## 最近更新

**v2026.12.19.2** · 2026-12-19

- 修正返工任务书引用的文件位置。

**v2026.12.17** · 2026-12-17

- 说明文字整理，用法不变。

完整记录：[CHANGELOG.zh-CN.md](../CHANGELOG.zh-CN.md)

## 延伸阅读

- 出自指南：[用 AI 从零开发可长期维护的软件](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-yanshou-guide-zh)
- 怎么改成适合你自己的：[怎么用这个仓库](../README.zh-CN.md#怎么用这个仓库)
