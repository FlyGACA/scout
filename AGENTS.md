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

## Git & GitHub workflow (all Wakers and agents)

Enforced by branch protection on main; a brief never overrides these rules.

1. **Branching:** never commit/push to `main`, never force-push. Every task: `git fetch origin` then branch from `origin/main` (not a local branch). Name: `<type>/<topic>-<YYYYMMDD>`, type in `fix|feat|docs|ci|eval|chore`. One task = one branch = one PR. Use `git worktree`; remove worktree and local branch after the PR is opened.

2. **Pull requests:** always Draft; only Adel marks ready and merges; agents never merge/approve/dismiss. Title `"<type>: <what changed>"`. Body sections in order: **What changed**; **Verified** (exact commands + results, no unverified claims); **Not verified / residual risk**; **Reviewer requested** (مدقق الأنظمة for any GACAR/SANS/AIP/regulatory wording, مختبر الجودة for UI/flow). Keep PRs small; split unrelated changes.

3. **Gates before PR:** `npm install` and `npm run check` (install/site build checks, ad-copy lint, repository gate and unit tests). *(Script names reflect this repo's `package.json`.)*

4. **Red lines:** no secrets/tokens/keys anywhere (code, briefs, PR text, logs, memory, knowledge); never add repo secrets — report missing and stop. No production changes (deploys, Vercel/Cloudflare/HF settings, DNS, billing); if a fix is config-only, write exact steps and stop. No external communication from a repo task. Regulatory text: no new numbers without a cited GACAR/AIP source; uncertain items marked «يحتاج تحقق» and routed to مدقق الأنظمة.

5. **Ownership:** one primary writer per repo — **مهندس البرمجيات (Software Engineer)** writes the code; **مهندس العمليات (Operations Engineer)** owns `.github/`, infrastructure and deploy configuration; **مطوّر الواجهات (Frontend Developer)** owns the UI layer of the flygaca websites; **دعم شرّفونا (Sharrafona support)** delivers drafts only, in the Sharrafona repository, and does not write to other repositories. Writers/advisors/analysts deliver drafts under `docs/audits/` or `docs/drafts/` on their own branch and do not edit `src/`, `evals/` or `landing/` unless a brief explicitly assigns the file set. Reviewers comment on PRs, never push to the author's branch. Scheduled automations are report-only: no branches, commits or PRs.

6. **Reporting:** only verified facts with command, commit SHA and PR URL. If a finding contradicts an earlier report (e.g. already fixed on main), say so and name the commit. Max 3–5 agent sessions per repo at once; if the daemon/runner is saturated, wait, don't loop.
