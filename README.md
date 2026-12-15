# Build software with AI

Companion repo for the guide **[用 AI 从零开发一个可长期维护的软件项目](https://ai.tianda.studio/guides/build-software/)** (Building maintainable software with AI, from scratch) at ai.tianda.studio. The guide explains each step; this repo holds the Claude Code skills it uses.

> **This is the free edition.** It is generated automatically from the Pro edition on every release, so it stays current. Parts marked 「Pro 版」 in each `SKILL.md` need [Tianda Pro](https://ai.tianda.studio/me/).

Four Claude Code skills that take a software project from the first conversation with a client to signed-off delivery, with AI agents doing most of the work. I use them for my own products and for client projects.

The skills' instructions (`SKILL.md`) and templates are in Chinese. Claude reads them fine whatever language you chat in.

| Skill | What it does |
|---|---|
| [`xuqiu`](xuqiu/) · spec | Breaks a project down once, before any code: contract feature list + proposal + meeting notes → numbered requirements → PRD, decision log and a structured blueprint (flows, states, fields, permissions, APIs, all with stable anchors) → tickets with assertions → task plan. Later changes edit the docs and the decision log instead of piling up patches. |
| [`sheji`](sheji/) · design | A fixed 6-step design process: brief → live research → 2–3 high-fidelity directions to choose from → design spec → key pages → self-check and an independent visual review. Includes screenshot and side-by-side scripts. Covers static websites; WeChat mini program, admin dashboard and iPhone guides are in Pro. |
| [`zhixing`](zhixing/) · build | Runs the tickets and task plan from `xuqiu`. The lead writes acceptance tests first and locks them (they must fail first), a coding agent such as Codex writes the code (several tickets in parallel git worktrees in Pro), the lead verifies and merges, and each phase ends with independent QA. |
| [`yanshou`](yanshou/) · acceptance | The client logs issues in a shared online sheet (Feishu Sheets by default). AI pulls them, restates each one from its screenshot, triages, fixes in batches, gets an independent review, deploys, and writes one of "fixed / please confirm / not resolved" back to the sheet. |

Use any of them on its own, or chain them: **spec → design → build → acceptance**.

Coding is dispatched to other models through [`tongchou`](https://github.com/indie-dev-kevin/ai-practice/tree/main/tongchou), the orchestrator skill. It belongs to the general guide [AI 最佳使用实践](https://ai.tianda.studio/guides/ai-practice/), so it lives in the companion repo [indie-dev-kevin/ai-practice](https://github.com/indie-dev-kevin/ai-practice). `zhixing` dispatches its coding tasks through it; the other skills work without it.

## Free and Pro

Each free skill does one complete kind of job on its own. Pro adds the deeper work.

| Skill | Free | Pro adds |
|---|---|---|
| `sheji` · design | A new product from scratch: brief, two directions to choose from, main page, design spec, the rest of the pages, craft checks and screenshot scripts, static websites | Redesigning or extending an existing product; the full review manual with calibration screenshots; WeChat mini program, RuoYi admin and iPhone (SwiftUI) guides |
| `xuqiu` · spec | One breakdown before coding for small projects (S tier): requirements, PRD, decision log, field SSOT, tickets with assertions, task plan | M and L tiers (flow, state, role, API and integration blueprints, domain ownership, design authority, snapshots, independent review before coding); change management after launch; tidying up an existing project's docs |
| `zhixing` · build | Tickets one at a time: acceptance tests first and locked, an agent writes the code, the lead verifies, independent QA at the end of each phase | Parallel mode: several tickets in separate git worktrees at once, verified and merged one by one |
| `yanshou` · acceptance | Everything | Same as free |

Pro is downloaded from your account page at [ai.tianda.studio/me](https://ai.tianda.studio/me/). Unzip it over the same folders to upgrade.

## Install

```bash
git clone https://github.com/indie-dev-kevin/build-software.git
git clone https://github.com/indie-dev-kevin/ai-practice.git   # tongchou: zhixing dispatches coding through it
mkdir -p ~/.claude/skills
for s in sheji xuqiu zhixing yanshou; do ln -s "$PWD/build-software/$s" ~/.claude/skills/$s; done
ln -s "$PWD/ai-practice/tongchou" ~/.claude/skills/tongchou
```

Symlinks let `git pull` bring in updates; a new free release lands here every time Pro is updated. To install only some skills, drop names from the loop. `zhixing` calls `xuqiu`'s check scripts from the sibling folder, so install those two together. Start with each skill's `SKILL.md`.

## Requirements

- `xuqiu`, `zhixing`, `yanshou`: Python 3.10+ and `pip install pyyaml requests`
- `yanshou`'s Feishu adapter: the Feishu CLI `lark-cli` (not needed if you use another sheet platform)
- `sheji`'s screenshot scripts: Node 22+ and a local Chrome, Chromium or Edge
- `zhixing`: at least one coding agent set up in `tongchou`: [Codex CLI](https://github.com/openai/codex), Claude Code (`claude -p`) or Gemini via `agy`

## How this repo is made

This repo is generated, not edited by hand. On every release, a script in the private Pro repo builds the free edition from Pro: it leaves out Pro-only files, cuts or rewrites the Pro-only sections listed in a rules file, and fails the release if a free file still points to a Pro-only one or if anything looks like personal info or a secret. Issues and pull requests are welcome here; fixes are made upstream and arrive with the next release.

## License

MIT
