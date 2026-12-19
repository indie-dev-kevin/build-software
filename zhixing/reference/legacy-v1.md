# Zhixing v1 执行手册

用于已有 v1 项目。`waves/state.json` 的 `workflow_version` 缺失或为 `1` 时沿用 v1；已有 ticket 和需求、没有状态及 `workflow.json` 的老项目也走 v1。全新项目使用 [当前执行手册](../versions/2026-09-22/SKILL.md)。

## 继续已有工作区

`<ws>` 是包含 `tickets/`、`waves/` 和 `phase-plan.yaml` 的工作区，通常是项目的 `doc/` 目录。先读项目的说明、现有需求、任务计划及状态。项目有自己的测试和部署规则时，按项目的约定执行。

从 `<ws>` 运行（这里假设 Skill 安装在 Claude Code 的默认目录；其他 Agent 使用其实际安装位置）：

```bash
cd <ws>
Z="$HOME/.claude/skills/zhixing/scripts"
python3 "$Z/task_state.py" report
python3 "$Z/task_state.py" next
```

已有状态直接从 `next` 返回的 `action` 继续，不重新初始化或改写工作流版本。还没有状态的 v1 项目，先完成下面执行循环中的结构、覆盖、权威锚点及基线检查，再初始化。

## 执行循环

完整命令、各 `action` 的处理以及阶段 QA 的流程见 [v1 任务执行循环](../templates/task-loop.md)。

- 实现 ticket 使用 [实现任务书](../templates/impl-subagent-prompt.md)，先跑该票已有的验收断言，验证完成后记录状态。
- 阶段结束进行独立 QA，使用 [QA 任务书](../templates/qa-subagent-prompt.md)，按脚本返回的分片运行、合并结果并记录。遗留问题按 [问题台账](../templates/_open-issues.md) 处理。
- 需求或蓝图变更时回到已有的 xuqiu 文档确认口径，用 v1 的 `sync` 更新状态，保留原有进度。

沿用项目已经采用的并发和隔离方式。有多个运行轨时参考 [隔离手册](../templates/track-isolation.md)，无法完全隔离的验证环境串行使用。
