<p align="right"><strong>English</strong> · <a href="./CHANGELOG.zh-CN.md">简体中文</a></p>

# Changelog

What changed in each release, newest first. Items marked **Pro** are only in the Pro edition ([Tianda Pro](https://ai.tianda.studio/me/?utm_source=github&utm_medium=readme&utm_campaign=build-software&utm_content=changelog-pro)); everything else is in this repo too.

## v2026.12.22.3 · 2026-12-22

Added notes in public READMEs explaining why Claude is not the default lead (account ban risk; any strong model that can dispatch works) and noting Windows users should use WSL2 or adapt symlinks/shims.

## v2026.12.22.2 · 2026-12-22

Nothing changed in this repo's skills.

## v2026.12.20 · 2026-12-20

Updated the Tianda Pro price in public repository READMEs to ¥99.

## v2026.12.19.2 · 2026-12-19

Fixed broken links in the public documentation and added checks for packaged links, anchors and HTML assets in both editions.

**`sheji` · design**

- The style board now loads the included CSS and previews correctly when opened directly.

**`xuqiu` · spec**

- Corrected references to historical materials and examples that are not included in the distribution.

**`zhixing` · build**

- Restored the legacy execution handbook, its V1 entry point and the isolation template references.

**`yanshou` · acceptance**

- Corrected the path to the rework task brief.

## v2026.12.19 · 2026-12-19

**`sheji` · design**

- New products now start with interactive layout prototypes, followed by a separate high-fidelity style choice and approval of the complete main page.
- Style design starts with recent peer products and competitors, with tailored reference targets and visual priorities for all five page types.
- Craft checks add locale and query options, greyscale, orphaned Chinese characters and stylesheet-load warnings, while accounting for brand text and UI demos; sequential screenshots wait for animations and detect the end of scrolling.
- **Pro** · Existing-product reviews distinguish defects, information and interaction issues, and visual gaps before choosing targeted changes or a redesign.
- **Pro** · The full independent review now uses four questions before final approval of new products or major redesigns, with a new calibration example.

## v2026.12.17 · 2026-12-17

Each skill now has its own overview and change history. Every skill folder on GitHub has an English and a Chinese README, each repo has a changelog, and every release gets a GitHub Release page. The ai.tianda.studio pack list and account page show what changed per skill.

**`xuqiu` · spec**

- Instructions tidied up. No change in behaviour.

**`zhixing` · build**

- Instructions tidied up. No change in behaviour.

**`yanshou` · acceptance**

- Instructions tidied up. No change in behaviour.

## v2026.12.16 · 2026-12-16

Public READMEs redone: English and Chinese versions, a hero image, example prompts and Pro pricing. The public repos are now tagged with each version. No change to the skills.

## v2026.12.14 · 2026-12-14

First release: Pro members download the full bundle or single skills from their account page on ai.tianda.studio; the free edition is split into two public repos, one per guide.

**`sheji` · design**

- The craft check now catches display problems: low text contrast, a first screen stuck at transparent, mobile inputs under 16px, dialog buttons out of reach, and whole English sentences on Chinese pages.
- The skill now sorts the job first: small tweaks are made directly, review-only requests stop after the review, and new products go through the full process.
- **Pro** · The review manual adds two tests, a name swap and a template echo, and its verdict is now three parts: at most five problems, what could be better, and what to keep.
