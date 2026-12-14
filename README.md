# Software development skills for Claude Code

> **This public version is a December 2026 snapshot and is no longer updated.** The continuously updated version is in a private repo for Tianda Pro members ([join here](https://ai.tianda.studio/me/)).

Four Claude Code skills that take a software project from the first conversation with a client to signed-off delivery, with AI agents doing most of the work. I use them for my own products and for client projects.

The skills' instructions (`SKILL.md`) and templates are in Chinese. Claude reads them fine whatever language you chat in.

| Skill | What it does |
|---|---|
| [`xuqiu`](xuqiu/) · spec | Breaks a project down once, before any code: contract feature list + proposal + meeting notes → numbered requirements → PRD, decision log and a structured blueprint (flows, states, fields, permissions, APIs, all with stable anchors) → tickets with assertions → task plan. Later changes edit the docs and the decision log instead of piling up patches. |
| [`sheji`](sheji/) · design | A fixed 6-step design process: brief → live research → 2–3 high-fidelity directions to choose from → design spec → key pages → self-check and an independent visual review. Includes screenshot and side-by-side scripts. Covers WeChat mini programs, admin dashboards, iPhone apps and static websites. |
| [`zhixing`](zhixing/) · build | Runs the tickets and task plan from `xuqiu`. The lead writes acceptance tests first and locks them (they must fail first), coding agents such as Codex work in parallel git worktrees, the lead verifies and merges one at a time, and each phase ends with independent QA. |
| [`yanshou`](yanshou/) · acceptance | The client logs issues in a shared online sheet (Feishu Sheets by default). AI pulls them, restates each one from its screenshot, triages, fixes in batches, gets an independent review, deploys, and writes one of "fixed / please confirm / not resolved" back to the sheet. |

Use any of them on its own, or chain them: **spec → design → build → acceptance**.

Coding, research and visual checks are dispatched to other models through [`tongchou`](https://github.com/indie-dev-kevin/tongchou), the orchestrator skill, which now lives in its own repo. `zhixing`'s parallel mode dispatches its coding tasks through it; the other skills work without it.

## Install

```bash
git clone https://github.com/indie-dev-kevin/skills.git
git clone https://github.com/indie-dev-kevin/tongchou.git ~/.claude/skills/tongchou   # for zhixing's parallel mode
mkdir -p ~/.claude/skills
for s in sheji xuqiu zhixing yanshou; do ln -s "$PWD/skills/$s" ~/.claude/skills/$s; done
```

Symlinks let `git pull` bring in updates. To install only some skills, drop names from the loop. `zhixing` calls `xuqiu`'s check scripts from the sibling folder, so install those two together. Start with each skill's `SKILL.md`.

## Requirements

- `xuqiu`, `zhixing`, `yanshou`: Python 3.10+ and `pip install pyyaml requests`
- `yanshou`'s Feishu adapter: the Feishu CLI `lark-cli` (not needed if you use another sheet platform)
- `sheji`'s screenshot scripts: Node 22+ and a local Chrome, Chromium or Edge
- `zhixing` in parallel mode: at least one coding agent set up in `tongchou`: [Codex CLI](https://github.com/openai/codex), Claude Code (`claude -p`) or Gemini via `agy`

## How this public version is made

I use these skills every day on my own machine; this repo is a scrubbed copy.

- `publish.yaml` lists which skills are published and which files are left out (old archives, real project examples, project details in changelogs).
- `scripts/sync.py` exported from my local copies, rewrote local names and paths, and three-way merged with this repo. The repo is now frozen, so it no longer runs.
- `scripts/check-private.py` runs before each commit (`.githooks/pre-commit`) and in CI to catch local paths, emails, IPs, keys and custom private words. CI also scans the full history with gitleaks.

## License

MIT
