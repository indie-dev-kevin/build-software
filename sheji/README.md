<p align="right"><strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a></p>

# sheji · design

A fixed design process for Claude Code, so AI-made pages stop looking like drafts. It works in five layers: a base spec with real numbers, a principle card per page type, CSS variables that pages must draw from, a script that checks the craft, and a process with three sign-offs (choose the layout, choose the style, approve the main page).

Part of [build-software](../): spec → **design** → build → acceptance.

## When to use it

- Starting a new product, website or app and there is no `doc/design/DESIGN.md` yet.
- Choosing a style, colours or fonts, or redesigning a page that "looks like a draft".
- Reviewing a page: run the check, take screenshots screen by screen, write up at most five problems.

Small, named tweaks ("make this button darker") are made directly, without the full process.

## What it looks like in use

```text
/sheji Design the landing page for a booking app for small
dental clinics. Show me two or three interactive layout prototypes first,
then high-fidelity style options before building the page.
```

The flow: a one-page brief → interactive layout prototypes → research comparable products and competitors → high-fidelity style options → the main page, checked and reviewed → `DESIGN.md` and `tokens.css` → the rest of the pages.

## What's in this folder

| Path | What it is |
|---|---|
| `SKILL.md` | The design process and quality checks (in Chinese) |
| `jobs/new.md` | Interactive layouts, style options and final approval for a new product |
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

**v2026.12.19.2** · 2026-12-19

- The style board now loads the included CSS and previews correctly when opened directly.

**v2026.12.19** · 2026-12-19

- New products now start with interactive layout prototypes, followed by a separate high-fidelity style choice and approval of the complete main page.
- Style design starts with recent peer products and competitors, with tailored reference targets and visual priorities for all five page types.
- Craft checks add locale and query options, greyscale, orphaned Chinese characters and stylesheet-load warnings, while accounting for brand text and UI demos; sequential screenshots wait for animations and detect the end of scrolling.
- **Pro** · Existing-product reviews distinguish defects, information and interaction issues, and visual gaps before choosing targeted changes or a redesign.
- **Pro** · The full independent review now uses four questions before final approval of new products or major redesigns, with a new calibration example.

**v2026.12.14** · 2026-12-14

- The craft check now catches display problems: low text contrast, a first screen stuck at transparent, mobile inputs under 16px, dialog buttons out of reach, and whole English sentences on Chinese pages.
- The skill now sorts the job first: small tweaks are made directly, review-only requests stop after the review, and new products go through the full process.
- **Pro** · The review manual adds two tests, a name swap and a template echo, and its verdict is now three parts: at most five problems, what could be better, and what to keep.

Full history: [CHANGELOG.md](../CHANGELOG.md)

## Read more

- The guide this comes from: [Build software with AI](https://ai.tianda.studio/guides/build-software/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=skill-sheji-guide) (in Chinese)
- How to adapt it to your own setup: [How to use this repo](../README.md#how-to-use-this-repo)
