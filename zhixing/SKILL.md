---
name: zhixing
description: 软件项目执行（接活流程里需求拆解之后）。触发词——用户说"执行 / 代码任务执行 / 开始执行 / 跑任务 / 按 ticket 跑"，或输入 /zhixing（Codex 下 $zhixing）。消费 /xuqiu 产出的 ticket、任务计划和 workflow.json。新项目（release 2026-09-22）：调度者写验收测试，代码一张张派给执行者写，调度者验证，阶段末独立 QA，返工只补测。并行模式在 Pro 版。老项目按原状态继续，不迁移。
---

# 执行 /zhixing

> 免费版 v2026.12.14.4。写着「Pro 版」的部分要开通添达 Pro：https://ai.tianda.studio/me/

## 定位工作区

- `<ws>` 是 `tickets/`、`waves/` 和 `phase-plan.yaml` 所在的目录。
- 优先用显式 `--ws`，其次用 `$ZHIXING_WORKDIR`。自动探测先看 `cwd/doc`，再看当前目录，最后用 `doc/`。多阶段项目进入对应阶段目录或显式传 `--ws`。
- 默认状态文件是 `<ws>/waves/state.json`。脚本收到 `--state` 时按指定文件读状态。

## 版本路由

- 优先看已有 state。若 `workflow_version` 缺失或为 1，读 [v1 执行手册](reference/legacy-v1.md)，沿用原模板和脚本，保持项目在原版本。无 state、无 `workflow.json` 但已有票据和需求的项目也走这一路。
- state 声明 `workflow_version: 2`，或无 state 时 `workflow.json` 声明 `schema_version: 2`，且对应文件的 `release` 为 `2026-09-22`，读 [2026-09-22 执行手册](versions/2026-09-22/SKILL.md)。全新项目也用这个版本。在途项目以 `workflow.json` 的 `parallel` 段决定是否启用并行、红灯锁定和返工复测。
- 遇到未知版本或状态无法解析时，停下并报告具体错误。

老项目共用 `~/.claude/skills/zhixing/scripts/task_state.py` 等入口脚本。入口优先按 state 选择对应版本，无 state 时读取 `workflow.json`。
