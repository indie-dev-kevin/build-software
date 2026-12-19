<p align="right"><strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a></p>

# yanshou · acceptance

Handles client acceptance through one shared online sheet. The client logs issues and change requests in the sheet (Feishu Sheets by default). AI pulls the new rows, restates each issue in its own words from the description and screenshot, sorts it, fixes in batches, has each fix checked by an independent reviewer, deploys, and writes one of three verdicts back to the sheet: fixed, please confirm, or not resolved.

Part of [build-software](../): spec → design → build → **acceptance**.

## When to use it

- The project is delivered for acceptance and the client reports issues in a shared sheet.
- You want every issue tracked from "new" to "confirmed", with nothing answered before it was actually checked.

## What it looks like in use

```text
/yanshou Check the client's sheet for new issues, fix what's
clear, and write the results back.
```

Each step comes from `yanshou.py next`: pull, triage, fix, audit, deploy, write back, or wait for the client. AI writes to one column only; every state change goes through a ledger (`qa/yanshou/ledger.jsonl`).

## What's in this folder

| Path | What it is |
|---|---|
| `SKILL.md` | Terms, commands and what to do for each action (in Chinese) |
| `scripts/yanshou.py` | The state machine and the only way to change the ledger |
| `scripts/ledger.py` | The ledger: one entry per issue, keyed by a fingerprint of the row |
| `scripts/adapters/` | Sheet platforms: Feishu Sheets, Excel with images, and a fake one for tests |
| `templates/` | Project config `yanshou.json`, the restatement card, the independent review brief |
| `scripts/test_yanshou.py` | Tests |

Needs Python 3.10+. The Feishu adapter uses the Feishu CLI `lark-cli`; with another sheet platform, write an adapter.

## Free and Pro

The free edition is the same as Pro: the skill can't be split without losing the online sheet it depends on. Tianda Pro (¥9.9, paid once) covers it along with every other skill: [ai.tianda.studio/me](https://ai.tianda.studio/me/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-yanshou-pro).

## Recent changes

**v2026.12.19.2** · 2026-12-19

- Corrected the path to the rework task brief.

**v2026.12.17** · 2026-12-17

- Instructions tidied up. No change in behaviour.

Full history: [CHANGELOG.md](../CHANGELOG.md)

## Read more

- The guide this comes from: [Build software with AI](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-yanshou-guide) (in Chinese)
- How to adapt it to your own setup: [How to use this repo](../README.md#how-to-use-this-repo)
