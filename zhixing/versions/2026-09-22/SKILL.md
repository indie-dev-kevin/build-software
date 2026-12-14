---
name: zhixing
description: 按 xuqiu 的需求、ticket 和任务计划执行软件开发：调度者（任何能跑命令的模型）写验收测试，代码派给执行者（默认 Codex）在独立 worktree 里并行写，调度者串行验证合并，阶段末独立 QA，返工只补测。只用于 workflow.json 声明 release 2026-09-22 的项目。
---

# 执行 zhixing（release 2026-09-22，2026-11-24 加入并行模式）

读者是执行这个 skill 的模型（Claude、Codex 或其他）。照返回的 `action` 找到下面对应的一节，按顺序执行。原因和历史在 `reference/`，执行时不用读。

## 1. 术语（全文只用这些词，意思固定）

| 键 | 定义 |
|---|---|
| `ws` | 工作区：`requirements.yaml`、`tickets/`、`phase-plan.yaml`、`workflow.json` 所在目录，通常是 `<项目>/doc` |
| `root` | 项目根（`workflow.json` 的 `project_root`）；也是 `integration` 的 git 检出目录 |
| `ticket` | 一个功能点，`<ws>/tickets/<id>/prompt.md`，front-matter 是调度器的全部输入 |
| `phase` | 一组 ticket（D1…Dn），按 `order` 排序；末尾一道阶段 QA |
| `integration` | `root` 当前检出的分支。只有验证通过的代码才合并进来 |
| `worktree` | 每张进行中的 ticket 一份独立代码副本：`<root>/.zhixing/wt/<id>`，分支 `t/<id>` |
| `executor` | 写代码的一方：`workflow.json` 的 `parallel.executor`，默认 `codex` |
| `impl_slot` | 同时写代码的名额，上限 `parallel.max_impl` |
| `verify_lock` | 共享测试环境的锁。`workflow.py run/accept/stamp` 自动持有；一次一个 |
| `acceptance_test` | 调度者写的可执行验收测试，放 `<root>/<tests.accept_root>/<id>/`，锁定后 executor 不许改 |
| `regression_test` | 修好 S0/S1 时加的测试，放 `<root>/<tests.regression_root>/` |
| `red_first` | 锁定前，验收测试在当前 integration 上必须全部失败 |
| `stage` | ticket 在并行流水线中的位置：空 → `tests_locked` → `impl_running` → `impl_ready` → `merged` |
| `depends_on` | ticket 级：列出的票都 `done`（已合并）才能开工 |
| `touches` | ticket 级：会改的文件 glob。有交集的票不同时写。合并前默认拒绝越界，符合条件的同模块越界可记因放行 |
| 模块 | glob 的第一个通配符之前，到最后一个 `/` 为止的固定目录前缀，至少两级目录，例如 `MyApp/Draft/`。文件路径以票面的任一模块前缀开头，就属同模块 |
| `exclusive` | ticket 级：独占资源标签（如 `db-migration`、`seed`、`menu`），同一标签同一时间只放一张 |
| `start_after` | phase 级：`qa_passed`（默认，上一阶段 QA 通过才开写）或 `merged`（上一阶段的票都合并就能开写，合并仍等 QA 通过） |
| `full` / `recheck` | 阶段 QA 的两种模式。full 跑完整 L0–L3，recheck 重放所需测试并复查改动波及范围 |
| `qa.recheck` | 串行项目设为 `true` 可用 recheck，默认关闭。并行项目已有 recheck |
| `kind: fix` / `fixes` | phase-plan 的修补阶段标记与票面的非空问题编号列表。编号取自 `state.open_issues[].id`，都是正整数 |
| `qa.replay_related` | 票验收须重放的相关旧票数量上限。省略或填 `0` 时关闭强制重放 |
| `qa.s2_triage` | 设为 `true` 时，阶段 QA 通过前须逐条分类 S2。默认关闭 |
| `S0`–`S3` | 严重度。S0 主流程不可用或数据/权限被破坏，S1 重要功能受影响，S2/S3 默认只记账 |

## 2. 命令

```bash
PY=/D0 固定的 Python 绝对路径（已装 PyYAML）
Z="$HOME/.claude/skills/zhixing/versions/2026-09-22/scripts"
"$PY" "$Z/workflow.py"   --ws <ws> <check|preflight|stamp|accept|lock-check|run|fingerprint> ...
"$PY" "$Z/task_state.py" --ws <ws> <init|next|set|tests lock|claim|impl-report|qa start|qa merge|qa abort|issue ...|widen|sync|report>
```

所有命令输出 JSON。判断只看 JSON 字段，不解析中文提示。退出码：0 成功，1 被拒绝（读 stderr 的 `[error]`），3 需要处理的停止点（看 `action`）。

## 3. 启动（每个项目一次）

1. `workflow.py check` 必须通过（四项 lint；exit 2 是 warning）。
2. 按 `templates/preflight.md` 填好 `workflow.json` 的 `preflight`，跑 `workflow.py preflight --stage tools`。
3. `task_state.py init`。已有 state 不重复 init。
4. 确认 `root` 是 git 仓库，`.gitignore` 含 `.zhixing/` 和 `doc/waves/`。
5. 循环：`task_state.py next` → 处理返回的 `action` → 再 `next`。不要停下来问用户是否继续，直到 `all_done` 或第 5 节列出的停止点。

## 4. 每个 action 怎么做

### `parallel`

并行模式（多张票各开一个 worktree 同时派给执行者，调度者串行验证合并）在 Pro 版。免费版的 `workflow.json` 不写 `parallel` 段，按下面的单票模式一次做一张。

### `impl`（没有 `parallel` 段：单票模式）

一次一张。按 `templates/impl-subagent-prompt.md` 派执行者（开一个全新上下文的子 agent，或用 tongchou 的 `dispatch.py review`）。执行者负责构建、stamp、accept，你用它的 accept_json 执行 `set --status done`。

串行和并行的票验收都可加 `--replay-related [N]`。本票验收后，重放与本票 touches 有交集的已完成票，优先同阶段，再按完成时间从近到远。相同命令只执行一次，须校验该命令对应的全部 E2E 结果及证据。省略 N 用 `qa.replay_related` 的值，未配置时用 5。启用强制重放时带无数字的选项即可，`set done` 会按当前 state 和配置核对选票及全绿证据。该选项与 `--expect-red` 互斥。

相关重放红灯默认按本票引入的旧功能回归处理，把失败输出交回执行者修。只有确认旧票 accept 因已确认的规格变更过期，才走 `blueprint_changed` 更新规格和验收。禁止跳过失败的重放。

### `qa_gate`

1. 本阶段票全部合并后，在 `root` 打标签 `qa/<phase>-r<轮次>`。
2. `task_state.py qa start --phase <P> --environment <env> --artifact-manifest <m>` 默认跑 `full`。若 `kind: fix` 且 `next` 给出 `recheck_allowed: true`，首轮可加 `--mode recheck`，按 [复测模板](templates/recheck.md) 运行。
3. 按返回的 `shards` 派独立复核（开一个全新上下文的子 agent，或用 tongchou 的 `dispatch.py review`），每片一个，模板 `templates/qa-subagent-prompt.md`。共享测试环境下各片串行跑。
   - 每轮 `full` 在各片之间分配合计 2–3 条不同的高风险 `accept`，若 `counterfeit_min` 更高则按该下限分配。优先持久化、重复提交 / 幂等、权限和状态机非法转移。在临时 worktree 或产物副本里按各条 `counterfeit` 改坏实现，运行对应测试，确认它因该错误变红。仍绿时记 S1（`type: test`），通过 `issues.checks` 引用 `counterfeit:<ticket>:<accept>`。将变更、测试与日志证据记入分片的 `counterfeit_runs`，然后清理临时副本。
4. `qa merge --phase <P>` → `verdict` 为 PASS 就 `set --phase <P> --status qa_passed`，FAIL 就 `set --phase <P> --status qa_failed`，ERROR 修好环境后续跑同一 run（看 `qa_resume`）。
   - QA 通过时，本阶段 done 票的 `fixes` 可关闭本轮未再报同根因的 open S2/S3。问题须在票进入 done 之前已入账。设了 `qa.s2_triage: true` 时，本阶段 S2 须挂修复票、记名接受或写理由暂缓。接受和暂缓后可重试同一轮。分类拦截后若要改票面挂票，先 `qa abort --phase <P> --reason <理由>`，再按规格同步流程更新票面并重跑 QA。
5. 返回里有 `lookahead`：下一阶段可以提前写，按 `parallel` 一节的第 1、2 步处理里面的 `dispatch` 和 `write_tests`。这些票在本阶段 QA 通过前不进验证。

### `qa_rework`

1. 只修 open S0/S1。每个问题派 executor 在新的 worktree 里修（分支 `fix/<phase>-<issue>`）。并行项目合并前用 `git diff --name-only <integration>...<分支>` 核对 `accept_root` 下的锁定测试，再合并、构建、stamp，在锁内跑相关验收测试做局部复验。
2. 并行项目为每个 S0/S1 写一条回归测试放进 `regression_root`，先确认修复前是红的。串行项目可配置 `tests.regression_root`，纳入复测时的机器重放。
3. `task_state.py issue repair --id <N> --note <修了什么> --evidence <局部复验日志> --regression <回归测试路径>`。
4. 返回里 `recheck_allowed: true` 时，用 `qa start --phase <P> ... --mode recheck`。按 [复测模板](templates/recheck.md) 执行一个分片的 `REPLAY` 和 `IMPACT`，逐条复验台账里的未决 S0/S1。源码改动超出所有票的 touches 时，改用 `full`。
5. 之后同 `qa_gate` 的第 4 步。

### `qa_resume`

续跑当前 run 里还没完成的分片，然后 `qa merge`。不要另起一轮。

### `preflight_required`

补齐 `hint` 说的缺项。底座票完成后跑 `workflow.py preflight --stage integration`，再 `next`。

### `blueprint_changed`

如果只是 touches 写窄了，在改票面前用 `task_state.py widen --ticket <id> --add <glob> --reason <至少 10 字理由>`，多条 glob 各带一个 `--add`。适用于 `pending`、`failed`、`stale`，以及并行模式 `tests_locked`、`impl_running`、`impl_ready` 中尚未 done 或 escalated 的票。新增 glob 须在同模块内、与未完成票无冲突，且当前无正在运行的 QA 或未同步的规格变更。更新须通过票面契约和 `workflow.py check`，否则恢复票面。done 或 escalated 的票按下方 `sync` 流程更新。

规格在执行期变了。先 `authority_lint.py diff/impact`，向用户确认后更新 accept、测试和 qa_scope，再 `task_state.py sync --reason <原因> --impact-json <清单>`。受影响的票变成 `stale`，测试要重写、重新锁定。

### `blocked` / `phase_partial_done`

照 `hint` 处理。并行模式下的 `blocked` 通常是 touches 或 exclusive 写得过宽，或者依赖指向了后面的阶段：回 xuqiu 改票。

### `exception`

停下来，向用户一次说清：根因、已经试过的修复、需要他决定什么。会触发的情况：同根问题修复两次后仍失败；累计 4 轮产品 QA；执行器连续两次跑不完必需检查。

### `all_done`

按顺序做：核对未决和已接受风险（启用 S2 分类时也核对 `untriaged_s2`）→ 在授权范围内合流推送 → 部署 smoke → 在测试环境跑 `final_rehearsal`（派独立复核，完整独立）→ 把估时和实际时长汇总回项目 `biz/`。

## 5. 规则

- 调度者不写业务代码；executor 不改 `acceptance_test`、`regression_test`、state，也不合并、不 push。
- 一张票的完成只认这几样：`lock-check` 通过、已合并进 integration、`accept` 在当前产物上全绿。executor 写的"已完成"不算。
- 共享测试环境上的命令一律通过 `workflow.py run/stamp/accept` 执行；不在锁外 reseed、重启服务。
- counterfeit 验证只在独立副本及其隔离的运行环境中执行，严禁改 integration 或污染正式 QA 的产物和证据。`phase-plan.yaml` 可为单个阶段填正整数 `counterfeit_min`，启用 `qa merge` 对 full 分片合计的数量、证据和 green 问题关联的校验。省略时使用原有合并规则。`recheck` 无需运行 counterfeit。
- 第一轮 QA 默认跑 `full`。并行项目或设了 `qa.recheck: true` 的串行项目，可以在已有本阶段 full 基线后用 `recheck`。若阶段标为 `kind: fix`、每张票都用非空 `fixes` 指向台账问题，且此前有阶段记录已完成 full QA 的 `full_git_head`，首轮也可从最近的该记录开始复测。
- 人可以记名接受 FAIL 残留：`set --phase <P> --status risk_accepted --by <授权人> --note <≥30 字>`。没有明确授权不得调用。
- 停止点只有：`exception`、`blueprint_changed` 需要确认口径、需要甲方材料、不可逆操作超出授权。其余情况自己处理完继续 `next`。

## 6. 测试和改进

- 自测：`"$PY" "$Z/test_workflow.py" -q && "$PY" "$Z/test_parallel.py" -q`（只用临时目录）。
- 时间记录在 `<ws>/waves/events.jsonl`。项目结束后统计墙钟、关键路径、首轮 QA 通过率、返工轮数，结论写进 `reference/` 和 `CHANGELOG.md`。
- 设计说明：`freelance/doc/2026-11-24-执行改版-设计.md`。
