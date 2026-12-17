<p align="right"><strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a></p>

# sheji · design

A fixed design process for Claude Code, so AI-made pages stop looking like drafts. It works in five layers: a base spec with real numbers, a principle card per page type, CSS variables that pages must draw from, a script that checks the craft, and a process with two sign-offs (pick a style, approve the main page).

Part of [build-software](../): spec → **design** → build → acceptance.

## When to use it

- Starting a new product, website or app and there is no `doc/design/DESIGN.md` yet.
- Choosing a style, colours or fonts, or redesigning a page that "looks like a draft".
- Reviewing a page: run the check, take screenshots screen by screen, write up at most five problems.

Small, named tweaks ("make this button darker") are made directly, without the full process.

## What it looks like in use

```text
/sheji Design the landing page for a booking app for small
dental clinics. Show me two directions side by side
before building the page.
```

The flow: a one-page brief → 5–8 real products as references → two style boards to choose from → the main page, checked and reviewed → `DESIGN.md` and `tokens.css` → the rest of the pages.

## What's in this folder

| Path | What it is |
|---|---|
| `SKILL.md` | The process, step by step (in Chinese) |
| `spec.md` | Base spec: spacing, type scale, colour roles, radius, shadow, motion and component states, with numbers. Craft only, no style |
| `types/` | One card per page type (showcase, reading, consumer product, tool, admin): what people come to do, which density, what counts as overdone |
| `taste.md` | The author's taste, as a starting point to rewrite with your own |
| `states.md` | Empty, loading, error and other states that business pages tend to miss |
| `themes.md` | Starter palettes for admin panels and mini programs, contrast already checked |
| `templates/` | Brief, `DESIGN.md`, `tokens.css` (variables and base components), style board, research and image task briefs |
| `scripts/check.mjs` | Craft check: type sizes, spacing scale, weights, centring, contrast, mixed-language text. Fails with exit code 1 |
| `scripts/shoot.mjs`, `screens.sh` | Screenshots on desktop and phone, screen by screen and stitched |
| `scripts/live.sh`, `references/live.md` | Click a part of the page in the browser to leave feedback and get three variants back |
| `platforms/web-static-cn.md` | Constraints for Chinese static websites (WeChat in-app browser and similar) |

Needs Node 22+ and a local Chrome, Chromium or Edge for the scripts.

## Free and Pro

The free edition designs a new product from scratch, end to end. Pro adds redesigning and extending existing products, the full review manual with calibration screenshots, and guides for WeChat mini programs, RuoYi admin panels and iPhone (SwiftUI). Tianda Pro is ¥9.9, paid once: [ai.tianda.studio/me](https://ai.tianda.studio/me/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-sheji-pro).

## Recent changes

**v2026.12.14** · 2026-12-14

- The craft check now catches display problems: low text contrast, a first screen stuck at transparent, mobile inputs under 16px, dialog buttons out of reach, and whole English sentences on Chinese pages.
- The skill now sorts the job first: small tweaks are made directly, review-only requests stop after the review, and new products go through the full process.
- **Pro** · The review manual adds two tests, a name swap and a template echo, and its verdict is now three parts: at most five problems, what could be better, and what to keep.

Full history: [CHANGELOG.md](../CHANGELOG.md)

## Read more

- The guide this comes from: [Build software with AI](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-sheji-guide) (in Chinese)
- How to adapt it to your own setup: [How to use this repo](../README.md#how-to-use-this-repo)
