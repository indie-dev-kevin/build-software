<p align="right"><a href="./README.md">English</a> · <strong>简体中文</strong></p>

# 用 AI 从零开发可长期维护的软件

[![Stars](https://img.shields.io/github/stars/indie-dev-kevin/build-software?style=flat-square&color=FF6B5B&labelColor=0D1030)](https://github.com/indie-dev-kevin/build-software/stargazers) [![Version](https://img.shields.io/github/v/tag/indie-dev-kevin/build-software?sort=date&style=flat-square&label=version&color=A5B4FC&labelColor=0D1030)](https://github.com/indie-dev-kevin/build-software/tags) [![License: MIT](https://img.shields.io/badge/license-MIT-8B8496?style=flat-square&labelColor=0D1030)](LICENSE) [![指南](https://img.shields.io/badge/%E6%8C%87%E5%8D%97-ai.tianda.studio-5EEAD4?style=flat-square&labelColor=0D1030)](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=badge-guide-zh)

我从第一次和甲方沟通到验收交付，一直在用的四个 Claude Code Skill：**需求拆解 → 设计 → 执行 → 验收**。放在这里给你参考和学习，不是装上就能直接用的工具包。挑适合你自己工作方式的部分拿走。

**[看指南 →](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=hero-cta-guide-zh)** · **[四个 Skill](#四个-skill)** · **[用起来是什么样](#用起来是什么样)** · **[怎么用这个仓库](#怎么用这个仓库)** · **[免费版和 Pro](#免费版和-pro)** · **[更新记录](CHANGELOG.zh-CN.md)**

<p align="center">
  <a href="https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=hero-image-zh"><img src="./assets/readme/hero.zh.webp" width="100%" alt="四个 Skill 的顺序（xuqiu 需求拆解、sheji 设计、zhixing 执行、yanshou 验收），旁边是用这套流程做的三个线上网站：job.tianda.studio、ai.tianda.studio、tianda.studio，风格各不相同。"></a>
</p>

---

## 四个 Skill

| Skill | 做什么 |
|---|---|
| [`xuqiu`](xuqiu/) · 需求拆解 | 写代码之前一次拆透：合同功能清单 + 方案 + 沟通记录 → 逐条编号的需求 → PRD、决策账、结构化蓝图（流程、状态、字段、权限、接口，全部带稳定锚点）→ 带断言的 ticket → 任务计划。之后的变化改文档、记决策账，不堆补丁。 |
| [`sheji`](sheji/) · 设计 | 设计流程：简报 → 能点的原型 → 看同类和竞品 → 高保真样式备选 → 主页面定稿 → 写设计规范 → 铺开其余页面，带做工检查和复核。带截图和并排对比脚本。 |
| [`zhixing`](zhixing/) · 执行 | 按 `xuqiu` 的 ticket 和任务计划干活。调度者先写验收测试并锁定（必须先失败），代码交给 Codex 这类执行者写，调度者验证、合并，每个阶段末尾做独立 QA。 |
| [`yanshou`](yanshou/) · 验收 | 甲方在在线表格（默认飞书电子表格）里提问题。AI 拉取、看截图复述、分类、批量修复、独立复核、部署，再在表格里写回「已处理 / 待您确认 / 未解决」之一。 |

可以单独用其中一个，也可以按顺序串起来。上图里的三个网站都是这么做出来的，各自的风格是 `sheji` 定的。

写代码的活通过统筹 Skill [`tongchou`](https://github.com/indie-dev-kevin/ai-practice/tree/main/tongchou) 派给别的模型，它在配套仓库 [indie-dev-kevin/ai-practice](https://github.com/indie-dev-kevin/ai-practice) 里。`zhixing` 靠它派活，其他三个不依赖它。

## 用起来是什么样

把 Skill 放进技能目录后，在 Claude Code 里这样说：

- **需求拆解：**
  ```text
  /xuqiu 合同功能清单在 biz/contract/，沟通记录在 _input/。
拆一下这个项目，先问我最多三个问题。
  ```
- **设计：**
  ```text
  /sheji 给一个小型牙科诊所的预约 App 做落地页。
先出能点的原型，再给我挑高保真样式，最后做页面。
  ```
- **执行：**
  ```text
  /zhixing 跑任务计划里的下一张 ticket。
先写好验收测试并锁定，再把代码派给 Codex。
  ```
- **验收：**
  ```text
  /yanshou 看看甲方表格里的新问题，明确的先修，结果写回表格。
  ```

每个 Skill 的产出都写进项目的 `doc/`（需求、PRD、决策账、设计规范、ticket），下一个 Skill 或下一次会话从文件接着做，不靠聊天记录。

## 怎么用这个仓库

这是一份参考，不是安装包。这些 Skill 是按我个人的工作方式写的，目录结构、复核规矩、用到的平台都是我的；改成你自己的才最好用。

1. **先看指南**里对应那一步的章节：[ai.tianda.studio](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=howto-guide-zh)。每一步为什么这么做，指南里讲清楚了。
2. **再读 Skill 的 `SKILL.md`**，弄清它让 AI 按什么步骤做。
3. **把要用的部分复制**到你自己的技能目录（Claude Code 是 `~/.claude/skills/<名字>/`），按你的情况改：文档放哪、怎么复核、做哪些端。`zhixing` 会调用同级目录里 `xuqiu` 的检查脚本，这两个要放在一起。

### 兼容性和依赖

- 为 **Claude Code** 写的。四个都能在 **Codex** 里用（用 `$xuqiu`、`$sheji` 这样调用）。
- `xuqiu`、`zhixing`、`yanshou`：Python 3.10+，装 `pyyaml` 和 `requests`。
- `yanshou` 的飞书适配：飞书命令行 `lark-cli`（换别的表格平台就不需要）。
- `sheji` 的截图脚本：Node 22+ 和本机的 Chrome、Chromium 或 Edge。
- `zhixing`：`tongchou` 里至少配好一个写代码的执行者：[Codex CLI](https://github.com/openai/codex)、Claude Code（`claude -p`）或通过 `agy` 调用的 Gemini。

## 免费版和 Pro

这个仓库是免费版。每个免费 Skill 都能独立把一类活从头做完，Pro 管更深的活。

| Skill | 免费版 | Pro 多了什么 |
|---|---|---|
| `sheji` · 设计 | 新产品从零做设计：简报、可交互原型、高保真样式备选、主页面、设计规范、其余页面、做工检查和截图脚本，覆盖静态网站 | 已有产品的改版和加功能；完整的复核手册和校准截图；微信小程序、若依后台、iPhone（SwiftUI）专项 |
| `xuqiu` · 需求拆解 | 小项目（S 档）开工前拆一次：需求、PRD、决策账、字段 SSOT、带断言的 ticket、任务计划 | M、L 档（流程、状态、角色、接口、集成蓝图，领域主权，设计权威，快照，开工前独立复核）；上线后的变更管理；整理已有项目的文档 |
| `zhixing` · 执行 | 一张张做 ticket：先写验收测试并锁定，执行者写代码，调度者验证，阶段末独立 QA | 并行模式：多张 ticket 在各自的 git worktree 里同时做，逐个验证合并 |
| `yanshou` · 验收 | 全部 | 和免费版一样 |

**添达 Pro**：¥9.9，一次付清（微信支付），两个仓库的全部 Skill 都包含，以后的新版本也包含。在 [ai.tianda.studio/me](https://ai.tianda.studio/me/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=pro-table-zh) 开通，开通后在同一页下载最新的 Pro 版。

## 这个仓库是怎么来的

这个仓库是生成的，不手工修改。每次发版时，私有 Pro 仓库里的脚本从 Pro 版生成免费版：去掉 Pro 专属的文件，按规则文件裁掉或改写 Pro 专属的段落；如果免费版里还有指向 Pro 专属文件的地方，或出现像个人信息、密钥的内容，发版直接失败。每次发版都打上版本标签，按 Skill 写进 [CHANGELOG.zh-CN.md](CHANGELOG.zh-CN.md)，并发布成 [GitHub Release](https://github.com/indie-dev-kevin/build-software/releases)；在仓库右上角 Watch 里勾上 Releases 就能收到通知。每个 Skill 文件夹里有自己的说明和最近更新。欢迎在这里提 Issue 和 PR，修改在上游做，随下一次发版同步过来。

## 相关

- [indie-dev-kevin/ai-practice](https://github.com/indie-dev-kevin/ai-practice)：《AI 最佳使用实践》的配套仓库，`zhixing` 派活用的统筹 Skill `tongchou` 在这里。
- [tianda.studio](https://tianda.studio/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=related-zh)：作者是谁、怎么联系。

## 许可

[MIT](LICENSE)
