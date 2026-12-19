<p align="right"><a href="./README.md">English</a> · <strong>简体中文</strong></p>

# zhixing · 代码执行

按 `xuqiu` 产出的 ticket 和任务计划执行，分工写死：调度者（Claude）先写验收测试并锁定，编程 Agent（比如 Codex）写代码，调度者验证后合并，每个阶段结束做一次独立 QA。锁定的测试跑过了，这张票才算完成。

属于 [build-software](../README.zh-CN.md)：需求拆解 → 设计 → **代码执行** → 验收测试。

## 什么时候用

- `xuqiu` 已经产出 `doc/tickets/`、`doc/phase-plan.yaml` 和 `doc/workflow.json`。
- 想让 AI 写代码，但不让它自己说了算“写完了”。

## 用起来是什么样

```text
/zhixing 跑任务计划里的下一张票。先写好并锁定验收测试，
再把代码派给 Codex。
```

每一步由状态机（`workflow.py next`）告诉调度者该做什么：做下一张票、跑阶段 QA、返工没过的项（只重测没过的），或者停下来问人。

## 文件夹里有什么

| 路径 | 是什么 |
|---|---|
| `SKILL.md` | 找到工作区，按项目选执行手册的版本 |
| `versions/2026-09-22/SKILL.md` | 当前的执行手册：术语、命令、每个 action 怎么做 |
| `versions/2026-09-22/scripts/workflow.py` | 状态机：`next`、`accept`、`qa start`、`qa merge` 等 |
| `versions/2026-09-22/scripts/task_state.py`、`dag_lint.py` | ticket 状态和依赖检查 |
| `versions/2026-09-22/templates/` | 验收测试、编码任务、QA、复测的任务书 |
| `scripts/`、`templates/` | 老项目共用的入口脚本，老项目一直用开工时的版本 |

要 Python 3.10+ 和 `pyyaml`；`xuqiu` 放在旁边的文件夹（这里会调它的检查脚本）；至少在 [`tongchou`](https://github.com/indie-dev-kevin/ai-practice/tree/main/tongchou) 里配好一个编程 Agent。

## 免费版和 Pro

免费版一张一张做。Pro 加上并行模式：几张票在各自的 git worktree 里同时做，再逐个验证合并。添达 Pro 一次 ¥9.9：[ai.tianda.studio/me](https://ai.tianda.studio/me/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-zhixing-pro-zh)。

## 最近更新

**v2026.12.19.2** · 2026-12-19

- 补齐旧版执行手册，修复旧项目从 V1 入口跳转及隔离模板的引用。

**v2026.12.17** · 2026-12-17

- 说明文字整理，用法不变。

完整记录：[CHANGELOG.zh-CN.md](../CHANGELOG.zh-CN.md)

## 延伸阅读

- 出自指南：[用 AI 从零开发可长期维护的软件](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-zhixing-guide-zh)
- 怎么改成适合你自己的：[怎么用这个仓库](../README.zh-CN.md#怎么用这个仓库)
