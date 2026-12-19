<p align="right"><strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a></p>

# zhixing · build

Runs the tickets and task plan that `xuqiu` produced, with a clear split of roles. The lead (Claude) writes the acceptance tests first and locks them, a coding agent such as Codex writes the code, the lead verifies and merges, and every phase ends with an independent QA pass. A ticket only counts as done when its locked tests pass.

Part of [build-software](../): spec → design → **build** → acceptance.

## When to use it

- `xuqiu` has produced `doc/tickets/`, `doc/phase-plan.yaml` and `doc/workflow.json`.
- You want AI to write the code, but not to decide by itself when the code is finished.

## What it looks like in use

```text
/zhixing Run the next ticket in the task plan. Write and lock
the acceptance tests first, then send the code to Codex.
```

Each step comes from a state machine (`workflow.py next`), which tells the lead what to do: implement the next ticket, run the phase QA, rework failed items (only the failed items are retested), or stop and ask.

## What's in this folder

| Path | What it is |
|---|---|
| `SKILL.md` | Finds the workspace and picks the playbook version for the project |
| `versions/2026-09-22/SKILL.md` | The current playbook: terms, commands, what to do for each action (in Chinese) |
| `versions/2026-09-22/scripts/workflow.py` | The state machine: `next`, `accept`, `qa start`, `qa merge` and more |
| `versions/2026-09-22/scripts/task_state.py`, `dag_lint.py` | Ticket state and dependency checks |
| `versions/2026-09-22/templates/` | Acceptance test, coding task, QA and recheck briefs |
| `scripts/`, `templates/` | Entry scripts shared by older projects, which stay on the version they started with |

Needs Python 3.10+ with `pyyaml`, `xuqiu` in the sibling folder (its check scripts are called from here) and at least one coding agent set up in [`tongchou`](https://github.com/indie-dev-kevin/ai-practice/tree/main/tongchou).

## Free and Pro

The free edition runs tickets one at a time. Pro adds parallel mode: several tickets in separate git worktrees at once, verified and merged one by one. Tianda Pro is ¥9.9, paid once: [ai.tianda.studio/me](https://ai.tianda.studio/me/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-zhixing-pro).

## Recent changes

**v2026.12.19.2** · 2026-12-19

- Restored the legacy execution handbook, its V1 entry point and the isolation template references.

**v2026.12.17** · 2026-12-17

- Instructions tidied up. No change in behaviour.

Full history: [CHANGELOG.md](../CHANGELOG.md)

## Read more

- The guide this comes from: [Build software with AI](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-zhixing-guide) (in Chinese)
- How to adapt it to your own setup: [How to use this repo](../README.md#how-to-use-this-repo)
