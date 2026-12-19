<p align="right"><strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a></p>

# Build software with AI

[![Stars](https://img.shields.io/github/stars/indie-dev-kevin/build-software?style=flat-square&color=FF6B5B&labelColor=0D1030)](https://github.com/indie-dev-kevin/build-software/stargazers) [![Version](https://img.shields.io/github/v/tag/indie-dev-kevin/build-software?sort=date&style=flat-square&label=version&color=A5B4FC&labelColor=0D1030)](https://github.com/indie-dev-kevin/build-software/tags) [![License: MIT](https://img.shields.io/badge/license-MIT-8B8496?style=flat-square&labelColor=0D1030)](LICENSE) [![Guide](https://img.shields.io/badge/guide-ai.tianda.studio-5EEAD4?style=flat-square&labelColor=0D1030)](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=badge-guide)

The four Claude Code skills I use to take a software project from the first client conversation to signed-off delivery: **spec → design → build → acceptance**. They are shared for you to read and learn from, not as a package to install as-is. Take the parts that fit your own workflow.

**[Read the guide →](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=hero-cta-guide)** · **[The four skills](#the-four-skills)** · **[Example prompts](#what-it-looks-like-in-use)** · **[How to use this repo](#how-to-use-this-repo)** · **[Free and Pro](#free-and-pro)** · **[Changelog](CHANGELOG.md)**

<p align="center">
  <a href="https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=hero-image"><img src="./assets/readme/hero.en.webp" width="100%" alt="The four skills in order (xuqiu: spec, sheji: design, zhixing: build, yanshou: acceptance) next to three live sites made with them: job.tianda.studio, ai.tianda.studio and tianda.studio, each in a different visual style."></a>
</p>

---

## The four skills

| Skill | What it does |
|---|---|
| [`xuqiu`](xuqiu/) · spec | Breaks a project down once, before any code: contract feature list + proposal + meeting notes → numbered requirements → PRD, decision log and a structured blueprint (flows, states, fields, permissions, APIs, all with stable anchors) → tickets with assertions → task plan. Later changes edit the docs and the decision log instead of piling up patches. |
| [`sheji`](sheji/) · design | A design process: brief → interactive layout prototypes → research peers and competitors → high-fidelity style options → main page approved → design spec → the rest of the pages, with craft checks and visual review. Includes screenshot and side-by-side scripts. |
| [`zhixing`](zhixing/) · build | Runs the tickets and task plan from `xuqiu`. The lead writes acceptance tests first and locks them (they must fail first), a coding agent such as Codex writes the code, the lead verifies and merges, and each phase ends with independent QA. |
| [`yanshou`](yanshou/) · acceptance | The client logs issues in a shared online sheet (Feishu Sheets by default). AI pulls them, restates each one from its screenshot, triages, fixes in batches, gets an independent review, deploys, and writes one of "fixed / please confirm / not resolved" back to the sheet. |

Use any of them on its own, or chain them in order. The three sites in the image above went through this process; each got its own look from `sheji`.

Coding is dispatched to other models through [`tongchou`](https://github.com/indie-dev-kevin/ai-practice/tree/main/tongchou), the orchestrator skill in the companion repo [indie-dev-kevin/ai-practice](https://github.com/indie-dev-kevin/ai-practice). `zhixing` dispatches its coding tasks through it; the other skills work without it.

## What it looks like in use

Typed into Claude Code once a skill is in your skills folder. The skills' instructions are in Chinese, but you can talk to them in any language.

- **Spec:**
  ```text
  /xuqiu The contract feature list is in biz/contract/,
the meeting notes are in _input/. Break the project down;
ask me at most three questions first.
  ```
- **Design:**
  ```text
  /sheji Design the landing page for a booking app for small
dental clinics. Show me interactive layout prototypes first,
then high-fidelity style options before building the page.
  ```
- **Build:**
  ```text
  /zhixing Run the next ticket in the task plan. Write and lock
the acceptance tests first, then send the code to Codex.
  ```
- **Acceptance:**
  ```text
  /yanshou Check the client's sheet for new issues, fix what's
clear, and write the results back.
  ```

Each skill writes its outputs into the project's `doc/` folder (requirements, PRD, decision log, design spec, tickets), so the next skill, or the next session, picks up from files instead of chat history.

## How to use this repo

This repo is a reference, not an installer. The skills encode one person's way of working, with my folder layout, review rules and platforms; they work best once you have made them yours.

1. **Read the guide chapter** for the step you care about on [ai.tianda.studio](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=howto-guide). It explains why each step exists.
2. **Read the skill's `SKILL.md`.** It is in Chinese; ask Claude to walk you through it, or to translate it.
3. **Copy what you want** into your own skills folder (for Claude Code, `~/.claude/skills/<name>/`) and edit it: your doc layout, your review rules, your platforms. `zhixing` calls `xuqiu`'s check scripts from the sibling folder, so keep those two side by side.

### Compatibility and requirements

- Written for **Claude Code**. All four also run in **Codex** (call them as `$xuqiu`, `$sheji`, and so on).
- `xuqiu`, `zhixing`, `yanshou`: Python 3.10+ with `pyyaml` and `requests`.
- `yanshou`'s Feishu adapter: the Feishu CLI `lark-cli` (not needed with another sheet platform).
- `sheji`'s screenshot scripts: Node 22+ and a local Chrome, Chromium or Edge.
- `zhixing`: at least one coding agent set up in `tongchou`: [Codex CLI](https://github.com/openai/codex), Claude Code (`claude -p`) or Gemini via `agy`.

## Free and Pro

This repo is the free edition. Each free skill does one complete kind of job on its own; Pro adds the deeper work.

| Skill | Free | Pro adds |
|---|---|---|
| `sheji` · design | A new product from scratch: brief, interactive layout prototypes, high-fidelity style options, main page, design spec, the rest of the pages, craft checks and screenshot scripts, static websites | Redesigning or extending an existing product; the full review manual with calibration screenshots; WeChat mini program, RuoYi admin and iPhone (SwiftUI) guides |
| `xuqiu` · spec | One breakdown before coding for small projects (S tier): requirements, PRD, decision log, field SSOT, tickets with assertions, task plan | M and L tiers (flow, state, role, API and integration blueprints, domain ownership, design authority, snapshots, independent review before coding); change management after launch; tidying up an existing project's docs |
| `zhixing` · build | Tickets one at a time: acceptance tests first and locked, an agent writes the code, the lead verifies, independent QA at the end of each phase | Parallel mode: several tickets in separate git worktrees at once, verified and merged one by one |
| `yanshou` · acceptance | Everything | Same as free |

**Tianda Pro** is ¥9.9, paid once (WeChat Pay), and covers every skill in both repos, including future releases. Buy it and download the latest Pro edition from your account page at [ai.tianda.studio/me](https://ai.tianda.studio/me/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=pro-table).

## How this repo is made

This repo is generated, not edited by hand. On every release, a script in the private Pro repo builds the free edition from Pro: it leaves out Pro-only files, cuts or rewrites the Pro-only sections listed in a rules file, and fails the release if a free file still points to a Pro-only one or if anything looks like personal info or a secret. Each release is tagged with its version, listed in [CHANGELOG.md](CHANGELOG.md) skill by skill, and published as a [GitHub Release](https://github.com/indie-dev-kevin/build-software/releases); watch the repo for releases to get notified. Each skill folder has its own README with its recent changes. Issues and pull requests are welcome here; fixes are made upstream and arrive with the next release.

## Related

- [indie-dev-kevin/ai-practice](https://github.com/indie-dev-kevin/ai-practice): companion repo for the guide *AI best practices*, home of `tongchou`, the orchestrator `zhixing` dispatches through.
- [tianda.studio](https://tianda.studio/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=related): who made these, and how to reach me.

## License

[MIT](LICENSE)
