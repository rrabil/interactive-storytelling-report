# AGENTS.md

Standing context for AI agents that work in this repo.

## What this repo is

An Evaluation of Software Tools for Interactive Storytelling: a 2026 web edition of Richard Rabil's 2012 technical report. It compares four tools for writing branching game stories (articy:draft, Chat Mapper, the Dragon Age Toolset, and Excel). The site is one page, built with [Quarto](https://quarto.org/) (version 1.9 or later). The live site is https://storytelling.richardrabil.com/.

It uses two shared repos:

- The [Docs That Work Kit](https://github.com/rrabil/docs-that-work-kit) gives the site its "Use with AI" menu, its release notes and changelog job, and its weekly update check.
- The [skills library](https://github.com/rrabil/skills) gives AI agents the writing and review skills.

## Where things are

| Path | What it holds |
|---|---|
| `index.qmd` | The page. It includes one file per section from `sections/`. |
| `sections/` | The report text, one file per section. `splash.qmd`, `at-a-glance.qmd` and `making-of.qmd` are written for the 2026 edition. The other files came from the 2012 Word document. |
| `sections/revision-history.qmd` | The revision history, at the end of the page after About the Author. The weekly release notes job writes its entries. |
| `editorial.scss` | The site's look: colors, fonts, the navbar rules, and the styles for the splash and revision history. |
| `_quarto.yml` | Site settings, the navbar items, and the "Use with AI" menu settings. |
| `CHANGELOG.md` | The full record of changes, for builders. The weekly job writes it. |
| `release-notes.yml` | Settings for the weekly release notes job. |
| `_extensions/use-with-ai/` | A copy of the kit's "Use with AI" menu. |
| `media/` | Report images and promo images (`media/promo/`). |
| `_source/` | Scripts from the 2012 Word file. `convert.py` builds the sections from the Word file, which stays on Richard's computer. |
| `checks/kit-updates/` | The weekly check for changes in the kit and the skills library. See its `README.md`. |
| `.claude/settings.json` | Turns on the `docs` and `dev` plugins from the skills library, with `autoUpdate`. |
| `.github/` | Workflows, the pull request template, and `release.yml`. See [Workflows](#workflows). |
| `toc-menu-ids.html` | A small script that strips duplicate ids from the Contents drop-down, for accessibility. |
| `lychee.toml` | Settings for the link check. |

## Rules

- Do not change the report's findings. Do not reword the existing text unless Richard asks. The sections in `sections/` are the 2012 text, with the 2026 edits listed in "Changes in the 2026 edition" in `making-of.qmd`.
- Leave the new text in `sections/revision-history.qmd` in plain words. The weekly job adds entries above the existing ones.
- Do not edit the copied kit files in this repo. If one needs a change, change it in the kit, then copy it again. The copies are listed below.
- The shared build and check workflow is in `.github/workflows/site.yml`. It calls the kit's `build-and-check.yml`, which builds the site and runs the kit's checks. With `deploy: true`, each merge to `main` publishes the site. The GitHub Pages source must be GitHub Actions for that to work.
- Do not add lines to `CHANGELOG.md` in a pull request. The weekly job adds one line for each change after the merge.

## How the site is published

Merging a pull request to `main` publishes the site automatically. Opening or merging a pull request does not change the live site until it is merged to `main`.

1. Run `quarto render` to build the site into `_site/`. Check the page in a browser at a desktop width and a phone width.
2. Run `quarto publish gh-pages`. This renders the site and pushes it to the `gh-pages` branch. The file `CNAME` is in `_quarto.yml` so the custom domain is kept on every publish.
3. After each publish, run the accessibility check: `npx pa11y https://storytelling.richardrabil.com/`.

Richard publishes. An agent may run `quarto render` to check a change.

## "Use with AI" menu

- The menu files are in `_extensions/use-with-ai/`. They are copies of the kit's `generators/quarto/_extensions/use-with-ai/`. Do not edit them here.
- `_quarto.yml` turns the menu on: `filters: - use-with-ai` and `use-with-ai: true`. `website: llms-txt: true` makes Quarto write `index.llms.md` and `llms.txt`, which the menu links to.
- The menu sits in the splash, beside "See the results". `sections/splash.qmd` has the empty `<div data-use-with-ai></div>` that sets its place. `editorial.scss` gives it the site's colors.

## Revision history and release notes

- The revision history is `sections/revision-history.qmd`. It is linked from the navbar (`index.qmd#revision-history`) and from the Contents sidebar, which takes its entries from the page headings.
- The navbar hides items by position, using rules in `editorial.scss`. On desktop it hides positions 1, 3 and 5 to 11, and on phones it hides positions 2 and 4. `_quarto.yml` gives the order. If a navbar item is added or moved, check both widths: about 1000 pixels for desktop and 390 pixels for a phone.
- The weekly job (`.github/workflows/release-notes.yml`) runs on Mondays, and it writes an entry only when a reader would notice a change. Richard sets the cadence to monthly in `release-notes.yml`. The job uses the kit's `main` branch, because the kit has no version tags yet.
- The job opens one pull request, from the branch `release-notes/next`, for Richard to review and merge. It needs the repo secret `CLAUDE_CODE_OAUTH_TOKEN`, and the setting "Allow GitHub Actions to create and approve pull requests".
- Pull requests should have a `Release note:` line. The template in `.github/pull_request_template.md` has it. Use `Release note: none` for changes readers do not need to see.

## Changelog

`CHANGELOG.md` follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/), in the kit's format. It has one dated heading for each day with changes, and the groups Added, Changed, Deprecated, Removed, Fixed and Security. The first entries came from the git history, with one line for each direct commit to `main` and one for each pull request.

## Copies of kit files

Do not edit these files here. Change the original in the kit, then copy it again.

| Copy in this repo | Original in the kit |
|---|---|
| `_extensions/use-with-ai/_extension.yml` | `generators/quarto/_extensions/use-with-ai/_extension.yml` |
| `_extensions/use-with-ai/use-with-ai.css` | `generators/quarto/_extensions/use-with-ai/use-with-ai.css` |
| `_extensions/use-with-ai/use-with-ai.js` | `generators/quarto/_extensions/use-with-ai/use-with-ai.js` |
| `_extensions/use-with-ai/use-with-ai.lua` | `generators/quarto/_extensions/use-with-ai/use-with-ai.lua` |
| `.github/workflows/release-notes.yml` | `template/.github/workflows/release-notes.yml` |
| `scripts/agent-pointers.py` | `generators/quarto/agent-pointers.py` |

`checks/kit-updates/sources.json` lists these copies, and the check compares them each week. Two other files were copied from the kit's `template/.github/` folder, `pull_request_template.md` and `release.yml`. The check reports any change in the kit's `template/` folder, so a change to them shows up there.

## Workflows

| File | When it runs | What it does |
|---|---|---|
| `release-notes.yml` | Mondays, and by hand from the Actions tab | Calls the kit's weekly job. The job adds merged changes to `CHANGELOG.md`, writes a revision history entry when a reader would notice a change, and opens one pull request. |
| `kit-updates.yml` | Mondays, and by hand | Opens one issue, with the label `kit-updates`, when the kit or the skills library has changes, or when a copied file no longer matches its original. The issue closes itself after the changes are handled. |

Neither workflow changes the live site. Publishing stays manual.

## Skills

- The skills come from [rrabil/skills](https://github.com/rrabil/skills). `.claude/settings.json` turns on the `docs` and `dev` plugins, with `autoUpdate`. Other agents can use `npx skills add rrabil/skills`.
- Before a push, use the library's `precheck` skill, if it is available.
- To review pages, use `docs-review`. To check pages for AI readers, use `ai-readiness`. Report problems in the 2012 sections, but do not change their wording.

## Commands

- `quarto render` builds the site into `_site/`.
- `quarto preview` shows a live preview while you edit.
- Merging to `main` publishes the site through the shared workflow. `quarto publish gh-pages` is no longer used.
- `node checks/kit-updates/check.mjs` compares this repo with the kit and the skills library. Exit code 0 means nothing is new.

## Attribution

Do not add a "Generated with Claude Code" footer, a "Requested by" line, a `Co-Authored-By` line or a `Claude-Session` line to pull request descriptions or commit messages. `CLAUDE.md` says the same.
