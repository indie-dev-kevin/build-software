<p align="right"><strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a></p>

# xuqiu · spec

Breaks a software project down once, before any code is written, into files that the next steps (and the next session) can work from instead of chat history: numbered requirements, a PRD that always describes the current truth, a decision log, a structured blueprint and tickets with testable assertions.

Part of [build-software](../): **spec** → design → build → acceptance.

## When to use it

- A project has just been agreed and you have the contract feature list, a proposal and meeting notes.
- You want tickets that a coding agent can pick up one by one, each with assertions that say when it is done.

Later changes don't trigger a new breakdown: they edit the PRD and the decision log in place.

## What it looks like in use

```text
/xuqiu The contract feature list is in biz/contract/,
the meeting notes are in _input/. Break the project down;
ask me at most three questions first.
```

The flow: agree on a dozen-line "final idea" → size the project → requirements (`doc/requirements.yaml`) → blueprint (`doc/authority/`) → decision log (`doc/decisions.yaml`) → PRD (`doc/prd.md`) → tickets (`doc/tickets/`) → task plan (`doc/phase-plan.yaml`) → hand-off checks, then `zhixing` takes over.

Three rules run through it: only one description of the present (change the text, don't stack patches); only people make decisions that can't be rolled back; never write "support both" logic when two requirements conflict.

## What's in this folder

| Path | What it is |
|---|---|
| `SKILL.md` | The process and the hand-off checklist (in Chinese) |
| `templates/` | Requirements schema, PRD, decision log, field SSOT, ticket front matter, assertion forms, task plan, `workflow.json` for `zhixing` |
| `scripts/req_extract.py`, `contract_to_req.py` | Turn the contract list and notes into numbered requirements |
| `scripts/decisions.py`, `adr_check.py` | Record decisions and open questions, check they are consistent |
| `scripts/prd_build.py`, `ssot_gen.py` | Build the PRD and the field single source of truth from the blueprint |
| `scripts/coverage_lint.py`, `doc_lint.py`, `authority_lint.py` | Hand-off checks: every requirement covered by a ticket, docs follow the rules, blueprint anchors resolve |
| `tests/` | Tests for the scripts |

Needs Python 3.10+ with `pyyaml`.

## Free and Pro

The free edition does the one breakdown for small projects (S tier). Pro adds the M and L tiers (flow, state, role, API and integration blueprints, domain ownership, design authority, snapshots, independent review before coding), change management after launch, and tidying up an existing project's docs. Tianda Pro is ¥9.9, paid once: [ai.tianda.studio/me](https://ai.tianda.studio/me/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-xuqiu-pro).

## Recent changes

**v2026.12.19.2** · 2026-12-19

- Corrected references to historical materials and examples that are not included in the distribution.

**v2026.12.17** · 2026-12-17

- Instructions tidied up. No change in behaviour.

Full history: [CHANGELOG.md](../CHANGELOG.md)

## Read more

- The guide this comes from: [Build software with AI](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-xuqiu-guide) (in Chinese)
- How to adapt it to your own setup: [How to use this repo](../README.md#how-to-use-this-repo)
