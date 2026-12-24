# Kit updates check

Tells Richard when the [Docs That Work kit](https://github.com/rrabil/docs-that-work-kit) or the [shared skills library](https://github.com/rrabil/skills) has changes that this report might need. Think of it as a recall notice for car parts: this report uses parts from two workshops, and this check asks both workshops once a week if a part has changed.

`.github/workflows/kit-updates.yml` runs it each Monday. If there is something to review, it opens (or updates) one GitHub issue with the label `kit-updates`. The issue closes itself after the changes are handled. If nothing is new, the check stays quiet. It never changes the report and never blocks a deploy.

## What it looks at

`sources.json` has one entry for each source repo:

| Field | What it means |
|---|---|
| `reviewed` | The last commit of the source repo that was reviewed for this report |
| `watch` | The folders where a change can matter here |
| `copies` | Files that this repo copied. Each copy must match its original. |

The kit entry tracks five copies: the four files of the "Use with AI" menu in `_extensions/use-with-ai/`, and the weekly release notes caller in `.github/workflows/release-notes.yml`. The kit's pull request template and `release.yml` are not listed as copies, but a change to the kit's `template/` folder is still reported.

## Handle an update

1. Read the changes in the issue. Decide which ones this report needs.
2. If a copied file is out of date, copy it again from the source repo. Do not edit the copy here.
3. Set `reviewed` to the commit that the issue names.
4. Open a pull request. The issue closes on the next run after the merge.

## Run it by hand

`node checks/kit-updates/check.mjs`

Exit code 0 means nothing is new, 1 means there is something to review, and 2 means the check could not run.

## The skills plugins

The skills are not copied into this repo, so they need no update here. `.claude/settings.json` has `"autoUpdate": true` for the library, so Claude Code on a computer gets new versions by itself. The check lists skill changes only so that Richard knows about them, and so that `AGENTS.md` can be corrected if a skill it names changes.
