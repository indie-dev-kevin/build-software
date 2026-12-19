<p align="right"><a href="./README.md">English</a> · <strong>简体中文</strong></p>

# xuqiu · 需求拆解

软件项目开工前一次拆透，拆成后面几步（和下一次会话）都能直接接着用的文件，而不是靠聊天记录：逐条编号的需求、永远描述现状的 PRD、决策账、结构化蓝图，以及带可测断言的 ticket。

属于 [build-software](../README.zh-CN.md)：**需求拆解** → 设计 → 代码执行 → 验收测试。

## 什么时候用

- 项目刚谈定，手上有合同功能清单、方案和沟通记录。
- 想要编程 Agent 能一张张领走的 ticket，每张都用断言写清楚什么算做完。

之后的改动不重新拆，直接改 PRD 正文和决策账。

## 用起来是什么样

```text
/xuqiu 合同功能清单在 biz/contract/，沟通记录在 _input/。
帮我拆需求，开始前最多问我三个问题。
```

流程：先对齐十几行的「最终想法」→ 定规模 → 需求清单（`doc/requirements.yaml`）→ 蓝图（`doc/authority/`）→ 决策账（`doc/decisions.yaml`）→ PRD（`doc/prd.md`）→ ticket（`doc/tickets/`）→ 任务计划（`doc/phase-plan.yaml`）→ 交接检查，然后交给 `zhixing`。

贯穿全程的三条底线：现状只有一份（改了就改正文，不叠补丁）；回滚不了的决定只能由人拍板；两个口径矛盾时不准写“两边兼容”。

## 文件夹里有什么

| 路径 | 是什么 |
|---|---|
| `SKILL.md` | 流程和交接检查清单 |
| `templates/` | 需求清单格式、PRD、决策账、字段唯一来源、ticket 头信息、断言写法、任务计划、给 `zhixing` 用的 `workflow.json` |
| `scripts/req_extract.py`、`contract_to_req.py` | 把合同清单和沟通记录变成逐条编号的需求 |
| `scripts/decisions.py`、`adr_check.py` | 记决策和待拍板，检查前后一致 |
| `scripts/prd_build.py`、`ssot_gen.py` | 从蓝图生成 PRD 和字段唯一来源 |
| `scripts/coverage_lint.py`、`doc_lint.py`、`authority_lint.py` | 交接检查：每条需求都有 ticket 覆盖、文档守规矩、蓝图锚点都对得上 |
| `tests/` | 脚本的测试 |

要 Python 3.10+ 和 `pyyaml`。

## 免费版和 Pro

免费版做小项目（S 档）开工前的一次拆解。Pro 加上：M、L 档（流程 / 状态 / 角色 / 接口 / 集成蓝图、领域主权、设计权威、snapshot 基线、开工前独立复核）、上线后的变更管理、老项目整理。添达 Pro 一次 ¥9.9：[ai.tianda.studio/me](https://ai.tianda.studio/me/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-xuqiu-pro-zh)。

## 最近更新

**v2026.12.19.2** · 2026-12-19

- 修复说明和模板中指向未随发行包提供的历史材料及案例的引用。

**v2026.12.17** · 2026-12-17

- 说明文字整理，用法不变。

完整记录：[CHANGELOG.zh-CN.md](../CHANGELOG.zh-CN.md)

## 延伸阅读

- 出自指南：[用 AI 从零开发可长期维护的软件](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-xuqiu-guide-zh)
- 怎么改成适合你自己的：[怎么用这个仓库](../README.zh-CN.md#怎么用这个仓库)
