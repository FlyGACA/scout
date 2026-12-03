# AGENTS.md — FlyGACA content policies

This repository uses the FlyGACA content gate. These policies apply to humans and agents editing Markdown content.

If a rule in `.qoder/rules/*.mdc` conflicts with this file, **the more specific `.qoder/rules` rule wins**. This file gives the shared baseline.

## Before you edit

- Read the rule files in `.qoder/rules/` that match the file you are changing.
- Never invent a GACAR citation, part number, verification date, owner, or regulatory fact. If a claim cannot be verified against gaca.gov.sa, mark it unverified instead of asserting it.

## The six policies

1. **Disclaimer.** Every public surface states, in English and Arabic, that Fly GACA is independent and not affiliated with GACA. The Arabic sentence must contain the negation, not only "independent".
2. **GACAR citations.** Write `GACAR § 91.3` or `GACAR Part 91`. Never `14 CFR`, `FAR`, `FAA Part`, `§91`, `§§`, or a part outside 1–199 (the published index ends at Part 199). Verify the mapping before rewriting an FAA reference.
3. **Bilingual parity.** Every `*_AR.md` has a sibling English file with the same sections and citations. Never ship one language alone.
4. **Repository register.** Any table of repositories has `Repository` **and** `Owner` columns. Owner is a real GitHub team/user; never "unverified", TBD, or blank.
5. **Links.** Relative paths, anchors matching real headings; update inbound links when renaming.
6. **Source freshness.** Pages with regulatory claims carry `source-verified: YYYY-MM-DD`, refreshed when the GACAR part or AIP cycle changes. Markers older than 180 days fail.

## How to check your work

```bash
node scripts/gate.mjs            # human-readable
node scripts/gate.mjs --strict   # warnings also fail
node scripts/gate.mjs --only links --external   # network check
node --test test/gate.test.mjs   # the gate's own tests
```

Do not edit the gate or its tests to make a finding disappear. Fix the content, or leave the finding for a human.

## Scheduled work

`.qoder/scheduled_tasks.json` defines the daily triage and weekly refresh tasks; prompts live in `.qoder/prompts/`. Tasks expire seven days after `generatedAt`; run `node scripts/regenerate-scheduled-tasks.mjs` to extend. The durable schedules are in `.github/workflows/qoder-gate.yml`.

## Git

The installer and these tasks do not run git. Commit, push, and open PRs are separate, explicit steps.

## Git & GitHub workflow

This section applies to every Waker (مهندس البرمجيات, مهندس العمليات, مطوّر الواجهات, دعم شرّفونا) and to every coding agent or assistant working in this repository.

### 1. Branches and worktrees

- Cut a new branch from the latest `origin/main` for every task — never commit directly to `main`.
- Name branches `<type>/<short-topic>-<YYYYMMDD>` (for example `docs/git-workflow-20261203`); one task per branch.
- Keep the primary checkout on `main` and do the work in a separate worktree or clone.
- Rebase or merge `origin/main` before opening or updating a pull request. Do not force-push a branch under review.

### 2. Pull requests

- Open every change as a **draft pull request** against `main`, with what changed, why, and how it was verified.
- Do not merge into `main`, do not enable auto-merge, and do not change repository settings (branch protection, rulesets, secrets, environments); the owner performs those actions.
- Do not deploy, publish, tag or trigger release workflows without the owner's explicit approval for that action.
- Never commit secrets or credentials.

### 3. Gates

Run these checks in order before opening or updating a pull request. They are the local commands that match this repository's actual tooling and CI.

| Gate | Command |
| --- | --- |
| Install | `npm install` |
| Full check | `npm run check` |

`check` runs the install/site build checks, ad-copy lint, the repository gate and the unit tests.

### 4. Review and hand-off

- The owner reviews and merges. Address review comments on the same branch; do not open a replacement pull request unless asked.
- Keep each pull request scoped to one task; split unrelated changes into separate pull requests.
- Delete the local branch and worktree after the pull request is open. The owner handles the remote branch after merge.

### 5. Ownership

- **مهندس البرمجيات (Software Engineer)** — the code author for this repository.
- **مهندس العمليات (Operations Engineer)** — owns `.github/` workflows, CI configuration and infrastructure.
- **مطوّر الواجهات (Frontend Developer)** — owns the UI layer of the flygaca websites.
- **دعم شرّفونا (Sharrafona support)** — delivers drafts only, in the Sharrafona repository, and does not write to other repositories.
